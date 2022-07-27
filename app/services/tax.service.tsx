import axios from "axios";
import taxGroupService from "../config/taxConfig";
import { HTTP_METHODS } from "../constants";

class CreditNoteService {
    taxGroupService = taxGroupService.taxGroupService();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.taxGroupService.url}/${this.taxGroupService.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }
 async getTaxDetailsByTaxGroupId(taxGroupId: any) {
    return await axios({
        method: HTTP_METHODS.GET,
        url: `${this.taxGroupService.url}/${this.taxGroupService.path.ahllEmployer.getTaxDetailsByTaxGroupId}/${taxGroupId}`,
    });
}

  
}
const creditNoteService = new CreditNoteService();
export default creditNoteService;
