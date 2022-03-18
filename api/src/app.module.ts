import { RequestMethod } from '@nestjs/common';
import { Module, MiddlewareConsumer } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MedeAuthJwtService } from './appcommons/mede-auth-jwt.service';
import { MedeAuthMiddleware } from './appcommons/mede-auth-middleware.service';
import { MedeConfigService } from './appcommons/mede-config.service';
import { MedeMongoService } from './appcommons/mede-mongo.service';
import { MedeOrderSubscriptionController } from './clients/subscription.controller';
import { MedeOrderSubscriptionService } from './clients/subscription.service';
import { MedexOrdersController } from './orders/medex-orders-controller';
import { MedexOrdersService } from './orders/medex-orders-service';
import { MedePubSubService } from './services/mede-pubsub.service';
import { MedePharamcyService } from './services/pharmacy.service';

@Module({
  imports: [],
  controllers: [
    AppController, 
    MedexOrdersController,
    MedeOrderSubscriptionController,
  ],
  providers: [
    MedeMongoService,
    AppService, 
    MedexOrdersService,
    MedeAuthJwtService,
    MedeConfigService,
    MedePubSubService,
    MedeOrderSubscriptionService,
    MedePharamcyService,
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(MedeAuthMiddleware)
    .exclude(
      {
        path: "*", method: RequestMethod.GET
      },
      // {
      //   path: "/orders/create", method: RequestMethod.POST
      // },
    )
    // .forRoutes({
    //   path: "*", method: RequestMethod.ALL
    // })
  }
}
