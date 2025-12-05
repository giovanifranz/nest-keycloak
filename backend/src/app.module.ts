import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BetterAuthModule } from './better-auth/better-auth.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    BetterAuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
