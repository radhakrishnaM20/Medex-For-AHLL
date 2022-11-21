import axios from "axios";
import InvoiceServices from "../config/index";
import { HTTP_METHODS } from "../constants";
import depositToOrder from "../pages/Deposits/depositToOrder";
class InvoiceService {
    invoiceConfig = InvoiceServices.orders();

  constructor() {}

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.depositConfig.url}/${this.depositConfig.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  updateInvoiceByOrderId(orderId: any) {
    return axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.invoiceConfig.url}/${this.invoiceConfig.path.ahllEmployer.updateInvoice}?orderId=${orderId}`,
       
    });
}

 


}



const invoiceService = new InvoiceService();
export default invoiceService;
