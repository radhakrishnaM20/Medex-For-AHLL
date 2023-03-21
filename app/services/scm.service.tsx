//@ts-nocheck
import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class ScmService {
    scmConfig = configService.scmApi();

  availableQuantity(params:any) {  
    return axios({
       
      method: HTTP_METHODS.GET,
      url: `${this.scmConfig.url}/${this.scmConfig.path.availableQuantity}`,
      headers: {
        Authorization: null
      },
      params,
    });
    
  }

  
}

const scmService = new ScmService();
export default scmService;
