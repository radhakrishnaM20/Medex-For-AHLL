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

  Getskudata() {  

    return axios({
      method: HTTP_METHODS.GET, 
      url: `${this.skuConfig.url}/${this.skuConfig.path.sku.skulist}`,
    
    });
  }
}

const skuservice = new IGetsku();
export default skuservice;
