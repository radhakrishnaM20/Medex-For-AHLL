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

    updateHoldFunds(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.updateHoldFunds}`, 
            data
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
    successCallBackWebHook() {
        return `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.successCallBackWebHook}`
    }
    getPatientDepositHistories(facilityId:any,from:any,to:any,userBy?:any){
        if(userBy){
            return axios({
                method: HTTP_METHODS.GET,
                url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.getPatientDepositHistories}?facilityId=${facilityId}&&from=${from}&&to=${to}&&userBy=${userBy}`
            })
        }else{
            return axios({
                method: HTTP_METHODS.GET,
                url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.getPatientDepositHistories}?facilityId=${facilityId}&&from=${from}&&to=${to}`
            })
        }
       
    }
    getPatientDepositByAppUserDisplayId(appUserDisplayId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.patientDeposit.getPatientDepositByAppUserDisplayId}/${appUserDisplayId}`
        })
    }
}
const patientDepositService = new AHLLBillingPatientDeposit();
export default patientDepositService;