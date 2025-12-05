import { Injectable, Logger } from '@nestjs/common';

interface CreateUserDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  username?: string;
}



@Injectable()
export class KeycloakService {
  private readonly logger = new Logger(KeycloakService.name);
  private readonly keycloakUrl = process.env.KEYCLOAK_URL || 'http://localhost:8080';
  private readonly realm = process.env.KEYCLOAK_REALM || 'auth-app';
  private readonly adminUsername = process.env.KEYCLOAK_ADMIN_USER || 'admin';
  private readonly adminPassword = process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin';

  /**
   * Obtém token de acesso do admin
   */
  private async getAdminToken(): Promise<string> {
    const tokenUrl = `${this.keycloakUrl}/realms/master/protocol/openid-connect/token`;

    const params = new URLSearchParams({
      client_id: 'admin-cli',
      username: this.adminUsername,
      password: this.adminPassword,
      grant_type: 'password',
    });

    try {
      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      if (!response.ok) {
        throw new Error(`Failed to get admin token: ${response.statusText}`);
      }

      const data = await response.json();
      return data.access_token;
    } catch (error) {
      this.logger.error('Error getting admin token:', error);
      throw error;
    }
  }

  /**
   * Cria um novo usuário no Keycloak
   */
  async createUser(userData: CreateUserDto): Promise<string> {
    const token = await this.getAdminToken();
    const createUserUrl = `${this.keycloakUrl}/admin/realms/${this.realm}/users`;

    // Separar nome completo em firstName e lastName
    const nameParts = userData.firstName?.split(' ') || [];
    const firstName = nameParts[0] || userData.email.split('@')[0];
    const lastName = nameParts.slice(1).join(' ') || '';

    const keycloakUser = {
      username: userData.username || userData.email,
      email: userData.email,
      firstName,
      lastName,
      enabled: true,
      emailVerified: true,
      credentials: [
        {
          type: 'password',
          value: userData.password,
          temporary: false,
        },
      ],
    };

    try {
      const response = await fetch(createUserUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(keycloakUser),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Failed to create user in Keycloak: ${response.status} - ${errorText}`);

        if (response.status === 409) {
          throw new Error('User already exists in Keycloak');
        }

        throw new Error(`Failed to create user: ${response.statusText}`);
      }

      // Keycloak retorna o ID do usuário no header Location
      const location = response.headers.get('Location');
      const userId = location?.split('/').pop() || '';

      this.logger.log(`User created successfully in Keycloak: ${userId}`);
      return userId;
    } catch (error) {
      this.logger.error('Error creating user in Keycloak:', error);
      throw error;
    }
  }

  /**
   * Busca usuário por email
   */
  async getUserByEmail(email: string): Promise<any> {
    const token = await this.getAdminToken();
    const searchUrl = `${this.keycloakUrl}/admin/realms/${this.realm}/users?email=${encodeURIComponent(email)}&exact=true`;

    try {
      const response = await fetch(searchUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to search user: ${response.statusText}`);
      }

      const users = await response.json();
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      this.logger.error('Error searching user in Keycloak:', error);
      throw error;
    }
  }

  /**
   * Atualiza senha do usuário
   */
  async updateUserPassword(userId: string, newPassword: string): Promise<void> {
    const token = await this.getAdminToken();
    const resetPasswordUrl = `${this.keycloakUrl}/admin/realms/${this.realm}/users/${userId}/reset-password`;

    const credentials = {
      type: 'password',
      value: newPassword,
      temporary: false,
    };

    try {
      const response = await fetch(resetPasswordUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        throw new Error(`Failed to update password: ${response.statusText}`);
      }

      this.logger.log(`Password updated successfully for user: ${userId}`);
    } catch (error) {
      this.logger.error('Error updating user password:', error);
      throw error;
    }
  }

  /**
   * Deleta usuário
   */
  async deleteUser(userId: string): Promise<void> {
    const token = await this.getAdminToken();
    const deleteUserUrl = `${this.keycloakUrl}/admin/realms/${this.realm}/users/${userId}`;

    try {
      const response = await fetch(deleteUserUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to delete user: ${response.statusText}`);
      }

      this.logger.log(`User deleted successfully: ${userId}`);
    } catch (error) {
      this.logger.error('Error deleting user from Keycloak:', error);
      throw error;
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const logoutUrl = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/logout`;

    const params = new URLSearchParams({
      refresh_token: refreshToken,
      client_id: process.env.KEYCLOAK_CLIENT_ID || '',
    });

    try {
      const response = await fetch(logoutUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Failed to logout from Keycloak: ${response.status} - ${errorText}`);
        throw new Error(`Failed to logout: ${response.statusText}`);
      }

      this.logger.log('Successfully invalidated Keycloak session');
    } catch (error) {
      this.logger.error('Error during Keycloak logout:', error);
      throw error;
    }
  }
}
