import { Injectable } from "@nestjs/common";
import axios from "axios";
import { MedeOrderSubscriptionService } from "../clients/subscription.service";
import { MedeOrderSubscription } from "../clients/subscription.model";
import { MedeOrderCategory, MedexOrder } from "../orders/medex-orders-model";

@Injectable()
export class MedePharamcyService {
    constructor(
        private readonly subscriptionService: MedeOrderSubscriptionService,
    ) {}

    async postOrderToPharmacySubscribers(order: MedexOrder) {
        const subscribers = await this.subscriptionService.getSubscribersForCategory(MedeOrderCategory.PHARMACY);
        if(!subscribers || subscribers.length === 0) {
            return;
        }

        const orderSentSubscribers = [];

        subscribers.forEach((sub: MedeOrderSubscription) => {
            return axios.post(sub.webhookUrl, order)
            .then(resp => {
                if(resp && resp.status === 200) {
                    orderSentSubscribers.push(sub.uniqueId);
                }
            })
            .catch(e => console.error("Error while pushing pharmacy data to ", sub.webhookUrl)); 
        });

        // update order placing details
        return orderSentSubscribers;
    }

}