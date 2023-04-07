import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class AHLLBillingPatientDeposit {
    ordersConfig;
    constructor() {
        this.ordersConfig = configService.orders();
    }

    createPatientDeposit(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.createPatientDeposit}`, data
        })
    }

    depositHistoryData(patientDepsoitHistoryId : any){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.depositHistoryData}?patientDepsoitHistoryId=${patientDepsoitHistoryId}`
        })
    }

    getPatientDepositByAppUserId(appUseId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.getPatientDepositByAppUserId}/${appUseId}`
        })
    }

    getPatientDepositHistoryByAppUserId(appUserId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.getPatientDepositHistoryByAppUserId}/${appUserId}`
        })
    }

    // getWalletByOrderId(orderId: any) {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getWalletByOrderId}/orderId=${orderId}`
    //     })
    // }

    // getAllWalltes() {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getAllWallets}`
    //     })
    // }

    // updateWallet(orderId: any) {
    //     return axios({
    //         method: HTTP_METHODS.PATCH,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.updatewalletByOrderId}/orderId=${orderId}`
    //     })
    // }


   

    // getWalletByWalletId(walletId: any) {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getWalletByWalletId}/${walletId}`
    //     })
    // }

    //===============Wallet History Services Starts ===========//

    // createWalletHistory(data: any) {
    //     return axios({
    //         method: HTTP_METHODS.POST,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.createWalletHistory}`, data
    //     })
    // }

    // getWalletHistory() {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.getAllWalletHistory}`
    //     })
    // }

    // refundWalletHandler(data: any) {
    //     return axios({
    //         method: HTTP_METHODS.POST,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.refundwallet}`, data
    //     })
    // }
    
    // creditWalletWebhookHandler(data: any) {
    //     return axios({
    //         method: HTTP_METHODS.POST,
    //         url: `${this.ordersConfig.url}/${this.ordersConfig.path.walletApi.walletCreditWebhook}`, data
    //     })
    // }

    successCallBackWebHook() {
        return `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.successCallBackWebHook}`
    }
}
const patientDepositService = new AHLLBillingPatientDeposit();
export default patientDepositService;