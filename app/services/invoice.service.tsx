import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class InvoicesService {
    ordersConfig = configService.orders();
    constructor() { }

    async getInvocesList(payload: any, authToken: any) {
        try {
            const { limit, search, skip, dates, invoiceId } = payload;
            // Create a new URLSearchParams object
            const params: any = new URLSearchParams();
            
            // Append parameters only if they exist
            if (limit) params.append("limit", limit);
            if (search) params.append("search", search);
            if (skip) params.append("skip", skip);
            if (dates) params.append("dates", dates);
            if (invoiceId) params.append("invoiceId", invoiceId);

            // Build the request URL with query parameters
            const queryString = params.toString() ? `?${params.toString()}` : "";
            const result: any = await axios({
                method: HTTP_METHODS.GET,
                url: `${this.ordersConfig.url}/${this.ordersConfig.path.invoice.getInvoiceList}${queryString}`,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`
                }
            });
            return result?.data;
        } catch (error: any) {
            console.error(error);
        }
    }
}
const invoicesService = new InvoicesService();
export default invoicesService;
