import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
// @ts-ignore
import * as pjson from '../package.json';
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get("/")
  healthCheck(){
    return {
      name: pjson.name,
      version: pjson.version,
      environment: process.env.MEDE_ENV
    }
  }
}
