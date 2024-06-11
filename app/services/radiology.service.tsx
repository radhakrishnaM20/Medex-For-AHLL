import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";

class RadiologyService {
  ordersConfig = configService.orders();

  transition(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.transition}`,
      data,
    });
  }

  addRadiologyReport(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.addRadiologyreport}`,
      data,
    });
  }

  async radiologyTestByReportId(reportId: string) {
    const res = await axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.radiologyTestByReportId}/${reportId}`,
    });

    return res?.data?.data;
  }

  radiologyTests(data: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.radiologyTests}`,
      params: data,
    });
  }

  nextEvents(status: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.nextEvents}/${status}`,
    });
  }
  
  machineMetaInfo(status: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.machineMetaInfo}/${status}`,
    });
  }

  getRadiologyReportByReportIdwithToken(
    reportId: any,
    authToken?: string
  ) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.radiologyTestByFulfillmentId}/${reportId}`,
      headers,
    });
  }

}

const radiologyService = new RadiologyService();
export default radiologyService;
