import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Location {
  locationConfig = configService.searchbylocation();
  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.locationConfig.url}/${this.locationConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }

  searchlocName(data: any) {
    //console.log(`Data:${JSON.stringify(data)}`);
    // alert("dat:" + data);
    let url1 = `${this.locationConfig.url}/${this.locationConfig.path.searchloc.searchlocName}?text=${data}`;
    //alert(url1);
    return axios({
      method: HTTP_METHODS.GET,
      //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,
      url: `${this.locationConfig.url}/${this.locationConfig.path.searchloc.searchlocName}?text=${data}`,
      // params : data
    });
  }
}

const locService = new Location();
export default locService;
