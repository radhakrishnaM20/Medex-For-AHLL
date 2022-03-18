import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { MedePubSubService } from '../services/mede-pubsub.service';
import { MedexMetaInfo } from '../appcommons/mede-auth-middleware.service';
import { MedexOrder, StatusUpdate } from './medex-orders-model';
import { MedexOrdersService } from './medex-orders-service';

@Controller('orders')
export class MedexOrdersController {
    constructor(
        private readonly orderService: MedexOrdersService,
        private readonly pubsubService: MedePubSubService,
    ) {}


    @Post("create")
    async createOrder(@Body() orderRequest: MedexOrder, metaInfo: MedexMetaInfo) {
        try {
            const order = await this.orderService.saveOrderInfoToDB(orderRequest);
            try {
                await this.pubsubService.publishOrderToPubSub(order.medexOrderId);
                return {
                    status: "Ok",
                    message: "Order has been saved successfully",
                    data: order
                }

            } catch(e) {
                console.error("Error while publishing order to pub sub");
                throw new HttpException("Error while publishing order to pubsub", HttpStatus.EXPECTATION_FAILED);
            }

        } catch(e) {
            console.error("Error while saving order info to DB", e);
            throw new HttpException("Eroor while saving order info to DB", HttpStatus.BAD_GATEWAY);
        }
        
    }


    @Post("handle") 
    async handleOrderFromPubsub(@Body() body: any) {
        console.log("orchestrator called with appointmentId ", body);
        const {medexOrderId} = await this.pubsubService.parsePubSubMessage(body);
        try {
            const success = await this.orderService.handleOrder(medexOrderId);
            return true;

        } catch(e) {
            console.error("Error while handling the order received from pubsub", e);
            return false;
        }
    }

    @Post("update") 
    async updateOrderFromSubscriber(@Body() orderUpdate: {medexOrderId, update: StatusUpdate}, metaInfo: MedexMetaInfo) {
        try {
            const order = await this.orderService.getOrderByIdFromDB(orderUpdate.medexOrderId);
            if(!order) {
                return {
                    status: "Error",
                    message: "No order found the provided order Id"
                };
            }

            const result = await this.orderService.upadteOrderStatus(orderUpdate.medexOrderId, orderUpdate.update, metaInfo);

            return {
                status: "Ok",
                message: "Order status has been updated successfully"
            }


            
        }catch(e) {
            console.error("Error while updating the order-->", e);
            throw new HttpException("Error while updating the order", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Get("get/:id")
    async getOrderById(@Param("id") medexOrderId: string, metaInfo: MedexMetaInfo) {
        try {

            const order = await this.orderService.getOrderByIdFromDB(medexOrderId, metaInfo);
            return {
                status: "Ok",
                message: "Order obtained successfully",
                data: order
            }

        } catch(e) {
            console.error(`Error while obtaining the order`, e);
            throw new HttpException("Error while obtaining the order", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Get("list")
    async getOrdersList(@Query("from")fromDate:string,  @Query("to") toDate: string, metaInfo: MedexMetaInfo) {
        try {

            const from = parseInt(fromDate);
            const to = parseInt(toDate);

            console.log("order list called-->", from, to)

            const orders = await this.orderService.getOrdesList(from, to);
            return {
                status: "Ok",
                message: "Orders obtained successfully",
                data: orders
            }

        } catch(e) {
            console.error(`Error while obtaining the order`, e);
            throw new HttpException("Error while obtaining the order", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
