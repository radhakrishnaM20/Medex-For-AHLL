import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { MedeMongoService } from '../appcommons/mede-mongo.service';
import { MedeOrderCategory, MedexOrder, OrderStatus, StatusUpdate } from './medex-orders-model';
import { v4 as uuidv4 } from "uuid";
import { MedePharamcyService } from '../services/pharmacy.service';
import { MedexMetaInfo } from '../appcommons/mede-auth-middleware.service';
import * as moment from "moment";


@Injectable()
export class MedexOrdersService {

    constructor(
        private readonly mongoservice: MedeMongoService,
        private readonly pharmacyservice: MedePharamcyService,
    ){}

    async saveOrderInfoToDB(order: MedexOrder) {
        if(!order.medexOrderId) {
            order.medexOrderId = `medex_order_${uuidv4()}`;
        }

        //TODO: get it from middleware
        if(!order.metaInfo) {
            order.metaInfo = {
                "createdAt": moment().unix()
            };
        }

        order.status = OrderStatus.CREATED;
        order["statusLog"] = [{
            status: order.status,
            updatedAt: moment().unix()
        }];
        

        await this.mongoservice.getMedeOrdersCollection().insertOne(order);
        //@ts-ignore
        delete order._id;
        return order;
    }

    async getOrderByIdFromDB(medexOrderId: string, metaInfo?: MedexMetaInfo) {
        return this.mongoservice.getMedeOrdersCollection().findOne({medexOrderId}, {projection: {_id:0}});
    }

    async getOrdesList(from:number, to:number)
    {
        const query = {"metaInfo.createdAt": {$gte: from, $lte:to}};
        return this.mongoservice.getMedeOrdersCollection().find(query, {projection: {_id:0}}).toArray();
    }

    async upadteOrderStatus(orderId: MedexOrder, update: StatusUpdate, metaInfo: MedexMetaInfo) {
        console.log("ord", orderId, update)
        if(!update.updatedAt) {
            update.updatedAt = moment().unix();
        }
        return this.mongoservice.getMedeOrdersCollection().updateOne(
        {
            medexOrderId: orderId,
        }, 
        {
            $addToSet: {
                statusLog: update,
            },
            $set: {
                status: update.status,
                "metaInfo.updatedAt": moment().unix(),
                "metaInfo.updatedBy": metaInfo?.sub,
            },
        },
          {
            upsert: true
          }
        );
    }

    async handleOrder(medexOrderId: string) {
        try {
            const order: MedexOrder = await this.getOrderByIdFromDB(medexOrderId);
            if(!order.orderCategory) {
                console.error("No order category found for order with id-->", order.medexOrderId);
                return;
            }

            switch(order.orderCategory) {
                case MedeOrderCategory.PHARMACY: 
                        this.pharmacyservice.postOrderToPharmacySubscribers(order);
                        break;
                case MedeOrderCategory.DIAGNOSTICS:
                        // implementation
                        break;
                case MedeOrderCategory.RADIOLOGY: 
                        // implementation
                        break;
                case MedeOrderCategory.HOMECARE:
                        // implementation
                        break;

            }

        } catch(e) {
            console.error(`Error while fetching order from db with given id -> ${medexOrderId}`, e);
            throw new HttpException(`Error while fetching order from db with given id -> ${medexOrderId}`, HttpStatus.NOT_FOUND);
        }
    }
}
