import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class ReportConfig {
    ordersConfig = configService.orders();
    constructor() { }

    getReportsList() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.reportCongif.getReportsList}`
        });
    }
}
const reportCongif = new ReportConfig();
export default reportCongif;
