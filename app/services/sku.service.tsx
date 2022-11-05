import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class IGetsku {
  // skuConfig = configService.GetSku();
  rateCardSkuConfig = configService.iam();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.exchangeToken}`,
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
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skulist}`,
    });
  }

  viewSkudata(skuId: string) {
    //let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skuview}/${skuId}`;
    // alert(utl1)
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuview}/${skuId}`,
    });
  }
  skuDataByTextOrCode(text: any) {
    //let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skuview}${skuId}`;
    // alert(utl1)
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuByText}?searchText=${text}`,
    });
  }

  rateCardSkuByText(
    rateCardIds: any,
    skuGroup: any,
    skuSubGroup: any,
    text: any
  ) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuByTextWithRateCard}?ratecardIds=${rateCardIds}&skuGroupId=${skuGroup}&skuSubGroupId=${skuSubGroup}&searchText=${text}`,
    });
  }

  allRateCardSkus(
    rateCardIds: any,
  ) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.allRateCardSkus}?ratecardIds=${rateCardIds}`,
    });
  }

  rateCardSkuGroup(rateCardIds: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuGroup}?ratecardIds=${rateCardIds}`,
    });
  }

  rateCardSkuSubGroup(rateCardIds: any, skuGroup: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuSubGroup}?ratecardIds=${rateCardIds}&skuGroupId=${skuGroup}`,
    });
  }


  createSKU(skudata: any) {
    // let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skucreate}`;
    //alert(utl1)
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skucreate}`,
      data: skudata,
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
  getRateCardFromPreference() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.getAllRateCard}`,
    });
  }
  skuDataByGroupAndSubGroup(data: any) {
    //let utl1 = `${this.skuConfig.url}/${this.skuConfig.path.sku.skuview}${skuId}`;
    // alert(utl1)
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardSkuConfig.url}/${this.rateCardSkuConfig.path.sku.skuByGroupAndSubGroup}`,
      data,
    });
  }
}

const skuservice = new IGetsku();
export default skuservice;
