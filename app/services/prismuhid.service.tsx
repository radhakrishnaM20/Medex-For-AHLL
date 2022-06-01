import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Getprism {
  prismConfig = configService.prismUHIDApi();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.prismConfig.url}/${this.prismConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {        
        Authorization: `None`,
      },
    });
  }

  GetprismUHID(data: any) {  

    return axios({
      method: HTTP_METHODS.POST,      
      headers: {        
        'Authorization': 'daxApiKey', 
        'Content-Type': 'application/json',        
      },
      url: `${this.prismConfig.url}/${this.prismConfig.path.prism.prismdata}`,
      data: data,
    });
  }
}

const prismuhidservice = new Getprism();
export default prismuhidservice;
