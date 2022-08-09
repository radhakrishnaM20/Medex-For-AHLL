import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class IGetsku {
  skuConfig = configService.GetSku();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.skuConfig.url}/${this.skuConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }

  getSkudata() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.skulist}`,
    });
  }

  viewSkudata(skuId: string) {
   //let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skuview}/${skuId}`;
   // alert(utl1)
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.skuview}/${skuId}`,
    });
  }
  skuDataByTextOrCode(text: any) {
    //let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skuview}${skuId}`;
    // alert(utl1)
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.skuByText}?TextOrCode=${text}`,
    });
  }
  createSKU(skudata: any) {
    // let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skucreate}`;
    //alert(utl1)
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.skucreate}`,
      data: skudata,
    });
  }
  getSkuSeriveGroupdata() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.getSkuServiceGroupFilter}`,
    });
  }
  getSkuSeriveSubGroupdata(serviceGroup:any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.getSkuServiceSubGroupFilter}/${serviceGroup}`,
    });
  }
  skuDataByGroupAndSubGroup(data: any) {
    //let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skuview}${skuId}`;
    // alert(utl1)
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.skuByGroupAndSubGroup}`,
      data
    });
  }
}

const skuservice = new IGetsku();
export default skuservice;
