import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {DocumentBuilder, SwaggerModule} from "@nestjs/swagger";
import * as bodyParser from 'body-parser';
require('dotenv').config()

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {cors: true});

  app.use(bodyParser.json({limit: '16mb'}));
  app.use(bodyParser.urlencoded({limit: '16mb', extended: true}));

  const options = new DocumentBuilder()
      .setTitle("API Documentation")
      .setDescription("Swagger based API docs for each endpoint")
      .setVersion("1.0")
      .addTag("API")
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
          'Access Token')
      .build();
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup("api", app, document);

  await app.listen(process.env.PORT || 4001);
}
bootstrap();
