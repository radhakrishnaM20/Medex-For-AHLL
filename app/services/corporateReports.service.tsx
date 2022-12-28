import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class CorporateReportsService {
  ordersConfig = configService.orders();
  constructor() { }

  getCorporateReportsData(startEpoch:any,endEpoch:any,employerId:any,aggrementId:any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.corporateReports.getCorporateReportList}/${startEpoch}/${endEpoch}/${employerId}/${aggrementId}`,
    });
  }
}
const corporateReportsService = new CorporateReportsService();
export default corporateReportsService;
