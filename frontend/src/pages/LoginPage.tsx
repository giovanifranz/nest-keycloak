import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSession, authClient } from '@/lib/auth-client';

export default function LoginPage() {
  const { data: session, isPending } = useSession();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (session) {
      navigate('/dashboard');
    }
  }, [session, navigate]);

  const handleKeycloakLogin = async () => {
    try {
      setError(null);
      setIsLoading(true);
      await authClient.signIn.social({
        provider: 'keycloak',
        callbackURL: 'http://localhost:5173/dashboard',
      });
    } catch (err) {
      console.error('Erro no login:', err);
      setError('Erro ao fazer login com Keycloak. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <Card className="w-[400px]">
        <CardHeader className="text-center">
          <CardTitle>Bem-vindo</CardTitle>
          <CardDescription>
            Faça login para acessar sua conta
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={handleKeycloakLogin}
            className="w-full"
            size="lg"
            disabled={isLoading}
          >
            {isLoading ? 'Redirecionando...' : 'Login com Keycloak'}
          </Button>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
