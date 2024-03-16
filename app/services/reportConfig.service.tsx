import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class ReportConfig {
    ordersConfig = configService.orders();
    constructor() { }

    getReportsList(authToken : any) {
        let headers: any = {
            "Content-Type": "application/json",
          };
          if (authToken) {
            headers.Authorization = `Bearer ${authToken}`;
          }

        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.reportCongif.getReportsList}`
            // url:`${this.ordersConfig.url}/${this.ordersConfig.path.reportCongif.getReportsList}`
        });
    }

    getFavoriteList(reportName: String, authToken : any){
        let headers: any = {
            "Content-Type": "application/json",
          };
          if (authToken) {
            headers.Authorization = `Bearer ${authToken}`;
          }

          return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.reportCongif.getFavoriteList}?reportName=${reportName}`
          })
    }

    async addFavoriteList(body: any) {
        return axios({
           method: HTTP_METHODS.POST,
           url:`${this.ordersConfig.url}/${this.ordersConfig.path.reportCongif.addFavoriteList}`,
           data: body
        });
    }


}
const reportCongif = new ReportConfig();
export default reportCongif;
