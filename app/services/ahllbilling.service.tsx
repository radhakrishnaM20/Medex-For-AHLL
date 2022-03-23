import axios from "axios";
import configService from "../config/ahllbill";
import { HTTP_METHODS } from "../constants";

class AHLLBilling {
    ahllbillingConfig = configService.ahllbilling();
    constructor(){}

    getExchangeToken(auth0IdToken: string){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.exchangeToken}`,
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
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrder}`            
        });
    }

    createOrdersData(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createOrder}`,
            data
        });
    }

    updateOrdersData(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createOrder}`,
            data
        });
    }
    getOrdersByOrderId(orderId:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByorderId}?orderId=${orderId}`,
            
        });
    }
    getOrderByStatus(orderStatus:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByStatus}?status=${orderStatus}`,

        })
       
    }
    // getFilterData(filterDataa:any ,LocationId:any ,itemDetailsName:string){

    //     return axios({
    //         method:HTTP_METHODS.GET,
    //         url:`${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.itemFilterSearch}`
    //     })

    // }
    // "https://payments.play.medeintegra.dev/orders/ahll/getOrdersByStatus?status=closed"

}


const ahllbillingService = new AHLLBilling();
export default ahllbillingService;