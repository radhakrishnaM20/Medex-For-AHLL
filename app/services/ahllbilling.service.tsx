import axios from "axios";
import configService from "../config/ahllbill";
import {HTTP_METHODS} from "../constants";

class AHLLBilling {
    ahllbillingConfig = configService.ahllbilling();
    paymentsConfig = configService.payments();
    razorpayGatewayConfig = configService.razorPayGateway();

    constructor() {
    }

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
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.getOrder}?facilityId=${faciliTyID}`,
        });
    }

    comOrderCreate(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.comOrderCreate}`,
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

    getOrderByOrderId(orderID: string, facilityId: string) {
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
    getOrderList(facilityId:string,startDate:number,endDate:number) {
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

    getSpecificOrderByMedexOrderId(medexorderId: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.payments.getSpecificOrderByMedexOrderId}?medexOrderId=${medexorderId}`,
        });
    }

    createPaymentsOrder(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.paymentsConfig.url}/${this.paymentsConfig.path.payments.createPaymentsOrder}`,
            data,
        });
    }

    connectRazorpaygateway(
        medexOrderId: string,
        mobileNo: string,
        emailId: string,
        medexUID: string
    ) {
        return `${
            this.razorpayGatewayConfig.url
        }/?medexOrderId=${medexOrderId}&authToken=${localStorage.getItem(
            "exchangeToken"
        )}&theme=dark-theme&phone=${mobileNo}&email=${emailId}&paymentvialink=true&userReferenceId=medexUID|${medexUID}`;
    }

    updateMedexOrderByOrderId(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateMedexOrderByOrderId}`,
            data,
        });
    }

    updateTransactionInfoByOrderId(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllbillingConfig.url}/${this.ahllbillingConfig.path.ahllOrders.updateTransactionInfoByOrderId}`,
            data,
        });
    }

    
}

const ahllbillingService = new AHLLBilling();
export default ahllbillingService;
