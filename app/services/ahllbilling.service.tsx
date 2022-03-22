import axios from "axios";
import configService from "../config/ahllbill";
import { HTTP_METHODS } from "../constants";

class AHLLBilling {
    iamConfig = configService.ahllbilling();
    constructor(){}

    getExchangeToken(auth0IdToken: string){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.exchangeToken}`,
            data: {
                auth0IdToken
            },
            headers: {
                'Authorization': `None`, 
            }
        });
    }   

    getOrdersData(){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ahllOrders.getOrder}`            
        });
    }

    createOrdersData(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ahllOrders.createOrder}`,
            data
        });
    }

    updateOrdersData(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ahllOrders.createOrder}`,
            data
        });
    }
    getOrdersByOrderId(orderId:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ahllOrders.getOrderByorderId}?orderId=${orderId}`,
            
        });
    }
    
}


const iamService = new AHLLBilling();
export default iamService;