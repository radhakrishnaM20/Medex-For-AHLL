import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class SkuService {
  rateCardSkuConfig = configService.iamMaster();

  constructor() {}

  getSkudata() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skulist}`,
    });
  }

  viewSkudata(skuId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuview}/${skuId}`,
    });
  }

  getRegistrationFeeInfo(skuId: string){
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.registartionFee}/${skuId}`
    });
  }



  skuDataByTextOrCode(text: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuByText}?searchText=${text}`,
    });
  }

  getSkuSeriveGroupdata() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.getSkuServiceGroupFilter}`,
    });
  }

  getSkuSeriveSubGroupdata() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.getSkuServiceSubGroupFilter}`,
    });
  }

  getSkuListByDepartmentId(departmentId: any){
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skulist}?serviceType=${departmentId}`,
    });
  }

}

const skuservice = new SkuService();
export default skuservice;
