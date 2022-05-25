import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class OrdersService {
    ordersConfig = configService.orders();
    constructor() { }

    getFulfillments(params = {}){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.listFulfillments}`,
            params
        });
    }

    updateFulfillmentStatus(itemId: string, orderId:string, data: any){
        return axios({
            method: HTTP_METHODS.PUT,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.fulfillmentUpdate}/${itemId}/${orderId}`,
            data
        });
    }

    getFulfillmentDetails(fulfillmentId:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.fulfillmentTrack}/${fulfillmentId}`,
        });
    }

    createFulfillment(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.createFulfillment}`,
            data
        });
    }

    getFulfillmentsStatusCounts(params = {}){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.getFulfillmentsStatusCounts}`,
            params
        });
    }
}


const orderService = new OrdersService();
export default orderService;