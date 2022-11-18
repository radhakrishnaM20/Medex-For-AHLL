import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Sendemail {
  emailConfig = configService.sendEmailToUser();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.emailConfig.url}/${this.emailConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }

  sendEmailtoPateint(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      headers: {
        "Content-type": "application/json",
      },
      url: `${this.emailConfig.url}/${this.emailConfig.path.email.sendemail}`,
      data: data,
    });
  }
}

const emailService = new Sendemail();
export default emailService;
