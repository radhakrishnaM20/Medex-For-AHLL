import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class CorporateReportsService {
    ordersConfig = configService.orders();
    constructor() { }

    getCorporateReportsData(startEpoch: any, endEpoch: any, employerId: any, aggrementId: any) {
        let object = "";let object1 = "";
        if (employerId != null && employerId != undefined && employerId != 'All') {
            object = `employerId=${employerId}`;
        }
        if (aggrementId != null && aggrementId != undefined && aggrementId != 'All') {
            object1 = `aggrementId=${aggrementId}`;
        }
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.corporateReports.getCorporateReportList}/${startEpoch}/${endEpoch}?employerId=${employerId}&aggrementId=${aggrementId}`,
        });
    }
}
const corporateReportsService = new CorporateReportsService();
export default corporateReportsService;
