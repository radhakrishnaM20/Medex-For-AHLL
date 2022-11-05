import axios from "axios";
import taxGroupService from "../config/index";
import { HTTP_METHODS } from "../constants";

class TaxGroupsService {
    taxGroupService = taxGroupService.orders();

  constructor() {}

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.taxGroupService.url}/${this.taxGroupService.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

 async getTaxGroups() {
  return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.taxGroupService.url}/${this.taxGroupService.path.ahllEmployer.listGroups}`,
  });
}

  
}
const taxGroupsService = new TaxGroupsService();
export default taxGroupsService;
