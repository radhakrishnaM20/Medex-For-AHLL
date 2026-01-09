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
    leadsList(params = {}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.leads.leadsList}`,
            params
        });
    }
    getlead(leadId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.leads.getLead}/${leadId}`,

        });
    }
    convertLead(data: any, leadId: any) {
        return axios({
            method: HTTP_METHODS.PUT,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.leads.leadsConvert}/${leadId}/convert`,
            data,
        });
    }


    createLeadWebhookStatus(leadId: any) {
        return axios({
            method: HTTP_METHODS.PUT,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.leads.leadsWebhookStatus}/${leadId}`,
        });
    }

    convertCCLead(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.leads.convertCCLead}`,
            data,
        });
    }
}
const leadsService = new LeadsService();
export default leadsService;
