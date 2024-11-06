import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class CheckoutService {
    checkoutConfig = configService.checkoutApi();
    constructor() { }

    paymentCheckoutCreate(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.checkoutConfig.url}/${this.checkoutConfig.path.payments.paymentCheckoutCreate}`,
            data,
        });
    }

    checkoutByCheckoutId(orderId: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.checkoutConfig.url}/${this.checkoutConfig.path.payments.checkoutByCheckoutId}?checkoutId=${orderId}`,
        });
    }

    updateCheckOutByCheckoutId(orderId: string, data: any) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.checkoutConfig.url}/${this.checkoutConfig.path.payments.updateCheckout}?checkoutId=${orderId}`,
            data,
        });
    }

    connectRazorpaygateway(
        checkoutId: string,
        mobileNo: string,
        emailId: string,
        medexUID: string,
        appUserId?:string,
        orderType?: string
    ) {
        if(appUserId===undefined || appUserId===null)
        {
            return `${configService.getCheckoutAppUrl()}/?checkoutId=${checkoutId}&authToken=${localStorage.getItem(
                "exchangeToken"
            )}&theme=dark-theme&phone=${mobileNo}&email=${emailId}&paymentvialink=true&userReferenceId=medexUID|${medexUID}&orderType=${orderType}`;
        }
        else{
            return `${configService.getCheckoutAppUrl()}/?checkoutId=${checkoutId}&authToken=${localStorage.getItem(
                "exchangeToken"
            )}&theme=dark-theme&phone=${mobileNo}&email=${emailId}&paymentvialink=true&userReferenceId=medexUID|${medexUID}&appUserId=${appUserId}`;
        }
       
    }

   
}

const checkoutService = new CheckoutService();
export default checkoutService;