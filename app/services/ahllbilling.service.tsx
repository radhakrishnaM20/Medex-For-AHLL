import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class AHLLBilling {
  ahllbillingConfig = configService.orders();
  paymentsConfig = configService.payments();
  razorpayGatewayConfig = configService.razorPayGateway();
  printConfig = configService.print()

  constructor() { }

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  getUrl(){
    return  `${this.printConfig.url}`;
  }

  
  getOrdersData(faciliTyID: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrder}?facilityId=${faciliTyID}`,
    });
  }

  paymentCheckoutCreate(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.payments.paymentCheckoutCreate}`,
      data,
    });
  }

  createReferenceId(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createReferenceId}`,
      data,
    });
  }

  createOrdersData(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createOrder}`,
      data,
    });
  }

  updateOrdersData(data: any, orderID: string) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateOrder}/${orderID}`,
      data,
    });
  }

  getOrderByOrderIdwithToken(
    orderID: any,
    facilityId: string,
    authToken?: string
  ) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByorderId}/${orderID}?facilityId=${facilityId}`,
      headers,
    });
  }

  getInvoiceByOrderIdwithToken(
    orderID: any,
    authToken?: string
  ) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getInvoiceByinvoiceId}?orderId=${orderID}`,
      headers,
    });
  }

  sendWindowurl(url: string) {
    console.log(url,"Sending URL")
    return axios({
      method: HTTP_METHODS.POST,
      url: `https://blob.play.medeintegra.dev/reports/linkToPdf`,
      data: { url },
      responseType: "blob",
    });
  }

  // updateOrdersData(data: any, orderID: string) {
  //     return axios({
  //         method: HTTP_METHODS.PATCH,
  //         url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateOrder}/${orderID}`,
  //         data,
  //     });
  // }

  getOrderByOrderId(orderID: any, facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByorderId}/${orderID}?facilityId=${facilityId}`,
    });
  }

  getOrderByStatus(orderStatus: string, facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByStatus}/${orderStatus}?facilityId=${facilityId}`,
    });
  }

  getOrderByDiscountStatus() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByDiscountStatus}`,
    });
  }
  getOrderByPostBillDiscountStatus() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrderByPostBillDiscountStatus}`,
    });
  }
  getOrderList(facilityId: string, startDate: number, endDate: number) {
    return axios({
      method: HTTP_METHODS.GET,
      //ttps://orders.play.medeintegra.dev/orders/list?facilityId=medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2&startEpoch=1655424000&endEpoch=1655510400
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrder}?facilityId=${facilityId}&startEpoch=${startDate}&endEpoch=${endDate}`,
    });
  }

  getPDetailsByVisit(visitId: any, facilityID: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getPDetailsByVisitId}?visitId=${visitId}&facilityId=${facilityID}`,
    });
  }

  checkoutByOrderId(orderId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.payments.checkoutByOrderId}?checkoutId=${orderId}`,
    });
  }

  checkoutByCheckoutId(orderId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.payments.checkoutByCheckoutId}?checkoutId=${orderId}`,
    });
  }
  updateCheckOutByCheckoutId(orderId: string, data:any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.payments.updateCheckout}?checkoutId=${orderId}`,
      data,
    });
  }
  // createPaymentsOrder(data: any) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.payments.createPaymentsOrder}`,
  //     data,
  //   });
  // }

  connectRazorpaygateway(
    checkoutId: string,
    mobileNo: string,
    emailId: string,
    medexUID: string
  ) {
    return `${this.razorpayGatewayConfig.url
      }/?checkoutId=${checkoutId}&authToken=${localStorage.getItem(
        "exchangeToken"
      )}&theme=dark-theme&phone=${mobileNo}&email=${emailId}&paymentvialink=true&userReferenceId=medexUID|${medexUID}`;
  }

  ordersWebhookURL() {
    return `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.ordersWebhook}`;
  }

  updateMedexOrderByOrderId(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateMedexOrderByOrderId}`,
      data,
    });
  }

  updateTransactionInfoBycheckoutId(data: any, token: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateTransactionInfoBycheckoutId}`,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data,
    });
  }
  updateCheckoutIdByOrderId(orderId: any, checkoutId: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateCheckoutIdByOrderId}/${orderId}?checkoutId=${checkoutId}`
    })
  }
  emiApprovalByOrderId(orderId: any, data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.emiApprovalByOrderId}?orderId=${orderId}`,
      data
    })
  }

  createLineItemsForCancellation(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.createLineItemsForCancellation}`,
      data,
    })
  }

  updateCancelledLineItems(data: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateCancelledLineItems}`,
      data,
    })
  }

  getCancelledLineItem(orderId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getCancelledLineItem}/${orderId}`,

    })
  }
  getOrdersByDateAndFacility(facilityId: any, toDate: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrdersByDateAndFacility}?facilityId=${facilityId}&&startEpoch=${toDate}`
    })
  }


  deleteLineItem(data: any) {
    return axios({
      method: HTTP_METHODS.DELETE,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.deleteLineItem}`,
      data,
    })
  }
  updateConsultionInfo(orderId:string,lineItemId:string,itemId:string,data: any){
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateConsultion}/${orderId}/${lineItemId}/${itemId}`,
      data,
    })
  }
  updateOrderCancellationApproval(orderId:string,emailId:string,approvalType:string){
    return axios({
      method: HTTP_METHODS.PATCH,
      // url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateConsultion}/${orderId}/${lineItemId}/${itemId}`,
      url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateOrderCancellationApproval}/${orderId}/${emailId}/${approvalType}`
    })
  }
}
const ahllbillingService = new AHLLBilling();
export default ahllbillingService;
