//@ts-nocheck
import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class ScmService {
  scmConfig = configService.scmApi();

  availableQuantity(params: any) {
    return axios({

      method: HTTP_METHODS.GET,
      url: `${this.scmConfig.url}/${this.scmConfig.path.availableQuantity}`,
      headers: {
        Authorization: null
      },
      params,
    });

  }


  consumeInventory(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.consume_inventory}`,
      headers: {
        Authorization: null
      },
      data,
    });

  }
  scmReports(data: any) {


    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.report_columns}`,
      data: data,
      headers: {
      }
    });
  }
  scmReportsData(data: any) {


    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.report_data}`,
      data,
      headers: {

      }
    });
  }
  scmEmpStoresData(data: any) {


    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.emp_access_stores}`,
      data,
      headers: {

      }
    });
  }
  scmEmpMainStoresData(data: any) {


    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.emp_main_access_stores}`,
      data,
      headers: {

      }
    });
  }

  scmEmpSubStoresData(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.emp_sub_access_stores}`,
      data,
      headers: {

      }
    });
  }
  scmEmpCareCenterData(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.emp_carecenters_access}`,
      data,
      headers: {

      }
    });
  }

  scmEmpStoreData(data: any) {


    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.scmConfig.url}/${this.scmConfig.path.emp_stores_access}`,
      data,
      headers: {

      }
    });
  }
  


}

const scmService = new ScmService();
export default scmService;
