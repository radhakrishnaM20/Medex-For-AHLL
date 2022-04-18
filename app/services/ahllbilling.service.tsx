import axios from "axios";
import configService from "../config/ahllbill";
import { HTTP_METHODS } from "../constants";

class AHLLBilling {
  ahllbillingConfig = configService.ahllbilling();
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

  getOrdersData() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrder}`,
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
  getOrdersByOrderId(paymentId: string, facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrder}?facilityId=${facilityId}&paymentv2Id=${paymentId}`,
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
}

const ahllbillingService = new AHLLBilling();
export default ahllbillingService;
