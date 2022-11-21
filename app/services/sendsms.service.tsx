import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Sendsms {
  smsConfig = configService.sendSmsToUser();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.smsConfig.url}/${this.smsConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {        
        Authorization: `None`,
      },
    });
  }

  sendSmstoPateint(data: any) {  

    return axios({
      method: HTTP_METHODS.POST,      
      headers: {        
        "Content-type":"application/json",
      },
      url: `${this.smsConfig.url}/${this.smsConfig.path.sms.sendsms}/template`,
      data: data,
    });
  }
}

const smsservice = new Sendsms();
export default smsservice;
