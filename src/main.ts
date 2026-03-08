import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors({
    origin: '*', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204,
    credentials: true,
  });
    // Swagger setup
  const config = new DocumentBuilder()
  .setTitle('AttendESI API')
  .setDescription('The AttendESI API description')
  .setVersion('1.0')
  .addBearerAuth() 
  .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Swagger UI available at /api
  await app.listen(process.env.PORT ?? 3000);
   console.log(`✅ Swagger docs available at: http://localhost:${process.env.PORT || 3000}/api`);
}
bootstrap();
