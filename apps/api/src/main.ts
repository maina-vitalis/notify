import 'dotenv/config'; // <-- First line! Loads .env into process.env before any other file is imported
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import morgan from 'morgan';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  app.use(morgan('dev'));

  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:8081',
      'http://localhost:19006',
      /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:(3000|8081|19006)$/,
      /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:(3000|8081|19006)$/,
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'Cookie',
      'Set-Cookie',
    ],
  });

  const port = Number(process.env.PORT) || 5000;
  await app.listen(port, '0.0.0.0', () => {
    console.log(`Server is running on port ${port}`);
  });
}

await bootstrap();
