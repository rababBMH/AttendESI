import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
    // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('AttendESI API')
    .setDescription('API documentation for AttendESI project')
    .setVersion('1.0')
    // Optional: add Bearer auth if you use JWT
    // .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Swagger UI available at /api
  await app.listen(process.env.PORT ?? 3000);
   console.log(`✅ Swagger docs available at: http://localhost:${process.env.PORT || 3000}/api`);
}
bootstrap();
