import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class REPORTS {

    reportsConfig
    constructor() {
        this.reportsConfig = configService.orders();
    }

    getAllCustomerReports() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.getAllReports}`
        });
    }
    getReportsFilter(params = {}) {
        // console.log('paramsss', params)
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.filterReports}`,
            params
        });
    }
    createReports(data:any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.createReports}`,
            data
          });
    }
    regenerateCustomerReportByfulfillmentId(data:any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.regenerateCustomerReportByFulfillmentDisplayId}`, ///${fulfillmentId}/reportType/${reportType}
            data
          });
    }
    getMissedSignOffReportsByOrderBillId(orderBillId:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.getMissedSignOffReports}/${orderBillId}`
          });
    }
}
const ahllCustomerReports = new REPORTS();
export default ahllCustomerReports;
