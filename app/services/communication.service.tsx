import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class CommunicationService {
    communicationConfig = configService.communicationConfig();

  sendSMS(data: any) {  
    return axios({
      method: HTTP_METHODS.POST,      
      headers: {        
        "Content-type":"application/json",
      },
      url: `${this.communicationConfig.url}/${this.communicationConfig.path.sendsms}`,
      data: data,
    });
  }

  sendEmail(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      headers: {
        "Content-type": "application/json",
      },
      url: `${this.communicationConfig.url}/${this.communicationConfig.path.sendemail}`,
      data: data,
    });
  }
}

const communicationService = new CommunicationService();
export default communicationService;
