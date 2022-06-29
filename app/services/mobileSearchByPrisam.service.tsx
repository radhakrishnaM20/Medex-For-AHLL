import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Location {
  locationConfig = configService.SearchmobilenumByPrisam();

  constructor() {}

  //   getExchangeToken(auth0IdToken: string) {
  //     return axios({
  //       method: HTTP_METHODS.POST,
  //       url: `${this.locationConfig.url}/${this.locationConfig.path.exchangeToken}`,
  //       data: {
  //         auth0IdToken,
  //       },
  //       headers: {
  //         Authorization: `None`,
  //       },
  //     });
  //   }

  searchByMobilenum(data: any) {
    // alert("dat:" + data);
    let url1 = `${this.locationConfig.url}/${this.locationConfig.path.search.searchPhoneNumberByPrisam}?accessToken=KeyOf247&mobile=${data}`;
    //alert(url1);
    return axios({
      method: HTTP_METHODS.GET,
      //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,
      url: `${this.locationConfig.url}/${this.locationConfig.path.search.searchPhoneNumberByPrisam}?accessToken=KeyOf247&mobile=${data}`,
      // params : data
    });
  }
}

const locService = new Location();
export default locService;
