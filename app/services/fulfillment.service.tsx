import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class FulfillmentService {
  ordersConfig = configService.orders();

  constructor() {}

  async getFulfillments(payload: any = {}) {
    const { limit, search, skip, dates, orderId, billType } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      if (search) params.append("search", search);
      if (skip) params.append("skip", skip);
      if (billType) params.append("billType", billType);
      if (dates) params.append("dates", dates);
      if (orderId) params.append("orderId", orderId);
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
    const result =  await axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.listFulfillments}${queryString}`,
    });
    return result.data;
  }

  updateFulfillmentStatus(fulfillmentId: string, data: any) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.fulfillmentUpdate}/${fulfillmentId}/updateStatus`,
      data,
    });
  }

  async updateFulfillmentReportStatus(fulfillmentId: string, data: any) {
    try {
      const result: any = await axios({
        method: HTTP_METHODS.PUT,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.fulfillmentUpdate}/${fulfillmentId}/updateReport`,
        data,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error);
    }
  }

  updateItemStatus(fulfillmentId: string, itemId:string, data: any){
    return axios({
        method: HTTP_METHODS.PUT,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.itemUpdate}/${fulfillmentId}/inclusions/${itemId}/updateStatus`,
        data
    });
  }

  getFulfillmentDetails(fulfillmentId:string){
    return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.fulfillmentTrack}/${fulfillmentId}`,
    });
  }

  getFulfillmentsStatusCounts(params = {}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.getFulfillmentsStatusCounts}`,
      params,
    });
  }

  // listFulfillments(orderId: any) {
  //   return axios({
  //     method: HTTP_METHODS.GET,
  //     url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.listFulfillments}?orderId=${orderId}`,
  //   });
  // }

  getFulfillmentByOrderId(orderId:string){
    return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.fulfillmentByOrderId}/${orderId}`,
    });
  }

  transferFacility(facilityId:string, facilityInfo: any){
    const data = { facilityInfo }
    return axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.ordersConfig.url}/fulfillments/${facilityId}/facility/transfer`,
        data
    });
  }

  addDoctorInfoToFulfillment(fulfillmentId:string,data:any){
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.addDoctorToFulfillment}/${fulfillmentId}/add/doctor/to/consultation/item`,
      data
  });
  }
  itDoseReportsWithHeader(data:any){
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.reportsWithHeader}`,
      data
  });
  }
  itDoseReportsPrint(data:any){
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.fulfillments.reportsPrint}`,
      data
  });
  }
}

const fulfillmentService = new FulfillmentService();
export default fulfillmentService;
