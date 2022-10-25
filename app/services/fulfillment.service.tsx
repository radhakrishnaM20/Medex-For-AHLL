import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class FulfillmentService {
  ordersConfig = configService.orders();
  config = this.ordersConfig.path.fulfillments;
  constructor() {}

  getFulfillments(params = {}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.config.listFulfillments}`,
      params,
    });
  }

  updateFulfillmentStatus(fulfillmentId: string, data: any) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.config.fulfillmentUpdate}/${fulfillmentId}/updateStatus`,
      data,
    });
  }

  updateItemStatus(fulfillmentId: string, itemId:string, data: any){
    return axios({
        method: HTTP_METHODS.PUT,
        url: `${this.ordersConfig.url}/${this.config.itemUpdate}/${fulfillmentId}/inclusions/${itemId}/updateStatus`,
        data
    });
  }

  getFulfillmentDetails(fulfillmentId:string){
    return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.config.fulfillmentTrack}/${fulfillmentId}`,
    });
  }

  createFulfillment(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.config.createFulfillment}`,
      data,
    });
  }

  getFulfillmentsStatusCounts(params = {}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.config.getFulfillmentsStatusCounts}`,
      params,
    });
  }
  listFulfillments(orderId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.config.listFulfillments}?orderId=${orderId}`,
    });
  }
  getFulfillmentByOrderId(orderId:string){
    return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.config.fulfillmentByOrderId}/${orderId}`,
    });
  }
  addDoctorInfoToFulfillment(fulfillmentId:string,data:any){
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.config.addDoctorToFulfillment}/${fulfillmentId}/add/doctor/to/consultation/item`,
      data
  });
  }
}

const fulfillmentService = new FulfillmentService();
export default fulfillmentService;
