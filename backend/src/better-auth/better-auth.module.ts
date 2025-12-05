import { Module } from '@nestjs/common';
import { BetterAuthController } from './better-auth.controller';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './auth';
import { KeycloakService } from '../keycloak/keycloak.service';

@Module({
  imports: [AuthModule.forRoot({ auth })],
  controllers: [BetterAuthController],
  providers: [ KeycloakService],
})
export class BetterAuthModule { }
