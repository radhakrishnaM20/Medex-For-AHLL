import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class InvoicesService {
    ordersConfig = configService.orders();
    constructor() { }

    getInvocesList(params ={}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.invoice.getInvoiceList}`,
            params
        });
    }
}
const invoicesService = new InvoicesService();
export default invoicesService;
