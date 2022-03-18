import { Injectable } from "@nestjs/common";
import { MedeMongoService } from "../appcommons/mede-mongo.service";

@Injectable()
export class MedeOrderSubscriptionService {
    constructor(
        private medeMongoService: MedeMongoService,
    ) {}

    async saveOrderSubscriptionDataToDB(orderSubscripttion) {
        return await this.medeMongoService.getMedeOrderSubscriptionCollection().insertOne(orderSubscripttion);
    }

    async getSubscribersForCategory(orderCategory: string) {
        return await this.medeMongoService.getMedeOrderSubscriptionCollection().find({orderCategory}, {projection: {_id:0}}).toArray();
    }

    async getAllSubscriptions() {
        return await this.medeMongoService.getMedeOrderSubscriptionCollection().find(null, {projection: {_id:0}}).toArray();
    }

}