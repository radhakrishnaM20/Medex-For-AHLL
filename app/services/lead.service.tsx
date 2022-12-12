import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class LeadsService {
  ordersConfig = configService.orders();
  constructor() { }

  createLead(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.leads.createLead}`,
      data,
    });
  }

  
}
  const leadsService = new LeadsService();
export default leadsService;
