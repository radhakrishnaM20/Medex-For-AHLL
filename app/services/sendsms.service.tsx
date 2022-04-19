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
    //alert("dat:" + data);
    let url1 = `${this.smsConfig.url}/${this.smsConfig.path.sms.sendsms}`;
    //alert(url1);
    return axios({
      method: HTTP_METHODS.POST,
      //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,
      url: `${this.smsConfig.url}/${this.smsConfig.path.sms.sendsms}`,
      data,
    });
  }
}

const smsservice = new Sendsms();
export default smsservice;
