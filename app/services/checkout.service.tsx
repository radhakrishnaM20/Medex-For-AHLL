import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class CheckoutService {
    checkoutConfig = configService.checkoutApi();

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
        orderType?: string,
        idempotentKey?: string
    ) {
        const params: any = new URLSearchParams();      
        // debugger
        // Append parameters only if they exist
        if (checkoutId) params.append("checkoutId", checkoutId);
        if (mobileNo) params.append("phone", mobileNo);
        if (emailId) params.append("email", emailId);
        if (orderType) params.append("orderType", orderType);
        if (medexUID) params.append("userReferenceId", `medexUID|${medexUID}`);
        if (appUserId) params.append("appUserId", appUserId);
        if (idempotentKey) params.append("transactionKey", idempotentKey);
        params.append('authToken', localStorage.getItem("exchangeToken"));
        params.append('theme', 'dark-theme');
        params.append('paymentvialink', true);
        // Build the request URL with query parameters
        const queryString = params.toString() ? `?${params.toString()}` : "";
        return `${configService.getCheckoutAppUrl()}/${queryString}`;
    }

   
}

const checkoutService = new CheckoutService();
export default checkoutService;