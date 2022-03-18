import { Body, Controller, Get, HttpException, HttpStatus, Post } from "@nestjs/common";
import { MedexMetaInfo } from "../appcommons/mede-auth-middleware.service";
import { MedeOrderSubscription } from "./subscription.model";
import { MedeOrderSubscriptionService } from "./subscription.service";

@Controller('subscription')
export class MedeOrderSubscriptionController {
    constructor(
        private subscriptinService: MedeOrderSubscriptionService,
    ) {}
    @Post("register")
    async registerSubscription(@Body() subscriptionRequest: MedeOrderSubscription, metaInfo: MedexMetaInfo) {
        try {

            const success = await this.subscriptinService.saveOrderSubscriptionDataToDB(subscriptionRequest);
            return {
                status: "Ok",
                message: "Subscription registered successfully"
            }

        } catch (e){
            console.error("Error while saving order subscription data-->", e);
            throw new HttpException("Error while saving subsription data", HttpStatus.INTERNAL_SERVER_ERROR);
        }
        
    }

    @Post("activate")
    async activateTheSubscription() {
        // implementation
    }

    @Post("deactivate")
    async deactivateTheSubscription() {
        //implementation
    }

    @Get("all")
    async getAllSubscriptions() {
        try {
            const data = await this.subscriptinService.getAllSubscriptions();
            return {
                status: "Ok",
                message: "Subscriptions are obtained successfully",
                data
            }
        } catch(e) {
            throw new HttpException("Error while obtaining all the subscriptions", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}