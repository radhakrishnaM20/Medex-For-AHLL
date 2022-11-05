import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class AHLLBillingWallet {
    ahllWalletConfig;
    constructor() {
        this.ahllWalletConfig = configService.orders();
    }
    
    // getExchangeToken(auth0IdToken: string) {
    //     return axios({
    //         method: HTTP_METHODS.POST,
    //         url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.exchangeToken}`,
    //         data: {
    //             auth0IdToken,
    //         },
    //         headers: {
    //             Authorization: `None`,
    //         },
    //     });
    // }

    createWallet(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.createWallet}`, data
        })
    }
    getWalletByOrderId(orderId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.getWalletByOrderId}/orderId=${orderId}`
        })
    }
    getAllWalltes() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.getAllWallets}`
        })
    }
    updateWallet(orderId: any) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.updatewalletByOrderId}/orderId=${orderId}`
        })
    }
    getWalletByNumber(mobileNumber: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.getWalletByPhone}/${mobileNumber}`
        })
    }

    getWalletHistoryByNumber(mobileNumber: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.getWalletHistoryByNumber}/${mobileNumber}`
        })
    }
    getWalletByWalletId(walletId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.getWalletByWalletId}/${walletId}`
        })
    }

    //===============Wallet History Services Starts ===========//

    createWalletHistory(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.createWalletHistory}`, data
        })
    }
    getWalletHistory() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.getAllWalletHistory}`
        })
    }
    refundWalletHandler(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.refundWallet}`, data
        })
    }
    creditWalletWebhookHandler(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.walletCreditWebhook}`, data
        })
    }
    successCallBackWebHook() {
        return `${this.ahllWalletConfig.url}/${this.ahllWalletConfig.path.walletApi.successCallBackWebHook}`
    }
}
const ahllWalletService = new AHLLBillingWallet();
export default ahllWalletService;