import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
//For api versioning
import { VersioningType } from '@nestjs/common';
//For swagger
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
//For nestjs validation
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { createDocument } from './config/swagger/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS: allow frontend (Vite dev server)
  app.enableCors({
  origin: (origin, callback) => {
    const allowedOrigins = ['http://localhost:5173'];
    if (process.env.CORS_ORIGIN) {
      allowedOrigins.push(process.env.CORS_ORIGIN);
    }
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
});

  //enable shutdown hooks
  app.enableShutdownHooks();


  //setup global pipes for class-validator
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strips away fields that aren't in the DTO
    transform: true, // Automatically transforms payloads to DTO instances
    transformOptions: {
      enableImplicitConversion: true
    },
    forbidNonWhitelisted: true
  }))

  //apply error filter globally
  app.useGlobalFilters(new HttpExceptionFilter())

  // 1. Set the global prefix
  app.setGlobalPrefix("api");

  // 2. Enable URI versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1"
  })

  //config for swagger
  createDocument(app);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
