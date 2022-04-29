import axios from "axios";
import configService from "../config/ahllbill";
import { HTTP_METHODS } from "../constants";

class AHLLBilling {
  ahllbillingConfig = configService.ahllbilling();
  razorpayGatewayConfig = configService.razorPayGateway();
  constructor() { }

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }

  getOrdersData(faciliTyID: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrder}?facilityId=${faciliTyID}`
    });
  }


  createOrdersData(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createOrder}`,
      data,
    });
  }

  updateOrdersData(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createOrder}`,
      data,
    });
  }
  getOrdersByOrderId(orderID: string, facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByorderId}?orderId=${orderID}&facilityId=${facilityId}`,
    });
  }
  getOrderByStatus(orderStatus: string, facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByStatus}?status=${orderStatus}&facilityId=${facilityId}`,
    });
  }
  getPDetailsByVisit(visitId: any, facilityID: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getPDetailsByVisitId}?visitId=${visitId}&facilityId=${facilityID}`,
    });
  }
  getSpecificOrderByMedexOrderId(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getSpecificOrderByMedexOrderId}`,
      data,
    });
  }
  createComOrder(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createComOrder}`,
      data,
    });
  }
  connectRazorpaygateway(medexOrderId: string,mobileNo:string,emailId:string,medexUID:string) {
    return `${this.razorpayGatewayConfig.url}/?medexOrderId=${medexOrderId}&authToken=${localStorage.getItem("exchangeToken")}&theme=dark-theme&phone=${mobileNo}&email=${emailId}&paymentvialink=true&userReferenceId=medexUID|${medexUID}`   
  }
}

const ahllbillingService = new AHLLBilling();
export default ahllbillingService;
