import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Fullfillments {
    fulfillmentsConfig = configService.fulfillments();
    constructor() { }

    getFulfillments(params = {}){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.fulfillmentsConfig.url}/${this.fulfillmentsConfig.path.fulfillments.listFulfillments}`,
            params
        });
    }

    updateFulfillmentStatus(itemId: string, orderId:string, data: any){
        return axios({
            method: HTTP_METHODS.PUT,
            url: `${this.fulfillmentsConfig.url}/${this.fulfillmentsConfig.path.fulfillments.fulfillmentUpdate}/${itemId}/${orderId}`,
            data
        });
    }

    getFulfillmentDetails(fulfillmentId:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.fulfillmentsConfig.url}/${this.fulfillmentsConfig.path.fulfillments.fulfillmentTrack}/${fulfillmentId}`,
        });
    }

    createFulfillment(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.fulfillmentsConfig.url}/${this.fulfillmentsConfig.path.fulfillments.createFulfillment}`,
            data
        });
    }

    getFulfillmentsStatusCounts(params = {}){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.fulfillmentsConfig.url}/${this.fulfillmentsConfig.path.fulfillments.getFulfillmentsStatusCounts}`,
            params
        });
    }
}


const fulfillmentsService = new Fullfillments();
export default fulfillmentsService;