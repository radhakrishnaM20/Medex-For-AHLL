import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class AppiUserId {
  appidConfig = configService.getAppuserId();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.appidConfig.url}/${this.appidConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }

  getAppuserId(id: any) {
    // alert("dat:" + data);
    let url1 = `${this.appidConfig.url}/${this.appidConfig.path.getuserid.getappuserid}/${id}`;
    //alert(url1);
    return axios({
      method: HTTP_METHODS.GET,
      //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,
      url: `${this.appidConfig.url}/${this.appidConfig.path.getuserid.getappuserid}/${id}`,
      // params : data
    });
  }
}

const getappid = new AppiUserId();
export default getappid;
