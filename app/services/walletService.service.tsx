import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class AHLLBillingWallet {
    ordersConfig;
    constructor() {
        this.ordersConfig = configService.orders();
    }

    createWallet(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.createWallet}`, data
        })
    }

    getWalletByOrderId(orderId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getWalletByOrderId}/orderId=${orderId}`
        })
    }

    getAllWalltes() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getAllWallets}`
        })
    }

    updateWallet(orderId: any) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.updatewalletByOrderId}/orderId=${orderId}`
        })
    }

    getWalletByNumber(mobileNumber: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getWalletByPhone}/${mobileNumber}`
        })
    }

    getWalletHistoryByNumber(mobileNumber: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getWalletHistoryByNumber}/${mobileNumber}`
        })
    }

    getWalletByWalletId(walletId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getWalletByWalletId}/${walletId}`
        })
    }

    //===============Wallet History Services Starts ===========//

    createWalletHistory(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.createWalletHistory}`, data
        })
    }
    getWalletHistory() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getAllWalletHistory}`
        })
    }
    refundWalletHandler(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.refundwallet}`, data
        })
    }
    creditWalletWebhookHandler(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.walletCreditWebhook}`, data
        })
    }
    successCallBackWebHook() {
        return `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.successCallBackWebHook}`
    }
}
const ahllWalletService = new AHLLBillingWallet();
export default ahllWalletService;