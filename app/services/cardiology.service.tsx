import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";

class CardiologyService {
  ordersConfig = configService.orders();

  transition(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.cardiology.transition}`,
      data,
    });
  }

  addCardiologyReport(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.cardiology.addCardiologyreport}`,
      data,
    });
  }

  async cardiologyTestByReportId(reportId: string,authToken:any) {

    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const res = await axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.cardiology.cardiologyTestByFulfillmentId}/${reportId}`,
      headers,
    });

    return res?.data?.data;
  }

  cardiologyTests(data: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.cardiology.cardiologyTests}`,
      params: data,
    });
  }

  nextEvents(status: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.cardiology.nextEvents}/${status}`,
    });
  }
  
  machineMetaInfo(status: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.cardiology.machineMetaInfo}/${status}`,
    });
  }
  async cardiologyTestByFulfillmentId(fulfillmentId: string) {
    const res = await axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.cardiology.cardiologyTestByFulfillmentId}/${fulfillmentId}`,
    });

    return res?.data?.data;
  }

}

const cardiologyService = new CardiologyService();
export default cardiologyService;
