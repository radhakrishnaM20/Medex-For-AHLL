import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class PAYMENTS {
    paymentsConfig = configService.payments();
    constructor() { }

    getComOrders(params = {}){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.listOrders}`,
            params
        });
    }

    updateComOrderStatus(orderId:string, data: any){
        return axios({
            method: HTTP_METHODS.PUT,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.orderUpdate}/${orderId}`,
            data
        });
    }

    getComOrderTrack(orderId:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.orderTrack}/${orderId}`,
        });
    }

    createComOrder(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.createOrder}`,
            data
        });
    }

    getComOrdersStatusCounts(params = {}){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.getOrdersStatusCounts}`,
            params
        });
    }
}


const paymentsService = new PAYMENTS();
export default paymentsService;