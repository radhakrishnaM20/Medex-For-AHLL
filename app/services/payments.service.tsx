import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class PAYMENTS {
    paymentsConfig = configService.payments();
    constructor() { }

    getComOrders(params: any){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.listOrders}`,
            params
        });
    }
    getComOrdersUpdate(){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.orderUpdate}`,
        });
    }

    createComOrder(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.com.createOrder}`,
            data
        });
    }
}


const paymentsService = new PAYMENTS();
export default paymentsService;