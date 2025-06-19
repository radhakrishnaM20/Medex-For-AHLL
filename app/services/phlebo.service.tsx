import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class PhleboService {
  ordersConfig = configService.orders();


  labSampleCollection(params = {}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.labSampleCollection}`,
      params,
    });
  }

  labSampleId(sampleId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.labSampleId}/${sampleId}`

    });
  }

  collectSample(data: any, status: string) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.collectSample}/${status}`,
      data
    });
  }

  transferSample(data: any) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.transferSample}`,
      data
    });
  }

  update(data: any, id: any) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.update}/${id}/update`,
      data
    });
  }


  // updateSampleType(data: any, id:any) {
  //   return axios({
  //     method: HTTP_METHODS.PUT,
  //     url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.updateSampleType}/${id}/update/sampleType`,
  //     data
  //   });
  // }

  cancelSample(data: any, id: any) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.update}/${id}/status/update`,
      data
    });
  }
  updateSampleType(data: any, id: any) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.updateSampleType}/${id}/update/sampleType`,
      data
    });
  }


  resendSamplesByBillNo(sampleId: any, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.resendSamplesByBillNo}`,
      data: sampleId
    });
  }
  getTestByTestId(testId: any, orderDisplayId: number) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.getTestByTestId}/${testId}/orderId/${orderDisplayId}`

    });
  }

  generateBarCodeBySample(selectedTests: any, orderDisplayId: number,sampleStatusType:string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.generateBarCodeBySample}/${orderDisplayId}/status/${sampleStatusType}`,
      data: selectedTests
    });
  }
  
  getLabDepartments(params = {}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.getLabDepartments}`,
      params,
    });
  }

  labSampleCollectionwithTestsAndDepts(params = {}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.listSampleDataWithTestAndDept}`,
      params,
    });
  }

  getLabTestByDepartment(params = {}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.getLabTestByDepartment}`,
      params,
    });
  }
}

const phleboservice = new PhleboService();
export default phleboservice;