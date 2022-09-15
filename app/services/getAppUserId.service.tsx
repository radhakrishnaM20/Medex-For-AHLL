import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class AppiUserId {
  appidConfig = configService.getAppUserInfo();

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

  getMedexUser(medexUid: any) {
    return axios({
      method: HTTP_METHODS.GET,
      //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,
      url: `${this.appidConfig.url}/${this.appidConfig.path.getMedexUser}/${medexUid}`,
      // params : data
    }).then(res => res.data?.user);
  }

  getAppUserInfo(id: any) {
     //alert("dat:" + id);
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
