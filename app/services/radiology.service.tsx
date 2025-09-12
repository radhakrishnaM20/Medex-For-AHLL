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
    try {
      const { search, skip, limit, facilityId, status, from, to, orderBillId, conductingDoctorId, orderType } = data;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      if (search) params.append("search", search);
      if (skip) params.append("page", skip);
      if (facilityId) params.append("facilityId", facilityId);
      if (orderType) params.append("department", orderType);
      if (status) params.append("status", status);
      if (from) params.append("from", from);
      if (to) params.append("to", to);
      if (orderBillId) params.append("orderBillId", orderBillId);
      if (conductingDoctorId) params.append("conductingDoctorId", conductingDoctorId);

      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.radiologyTests}${queryString}`,
      });
    } catch (error) {
      console.error(error);
    }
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

  async getDepartmentsList() {
    try {
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.departments}`,
      });
      return result;
    } catch (error: unknown) {
      console.error(error);
    }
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
