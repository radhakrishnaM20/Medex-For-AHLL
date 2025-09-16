import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";
import moment from "moment";

class CreditNoteService {
  ordersConfig = configService.orders();

  constructor() { }

  createCreditNote(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.createCreditNote}`,
      data,
    });
  }

  creditNoteList(params ={}) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.crditNoteList}`,
      params
    });
  }

  async creditNoteListAll(queryParams: any) {
    try {
      const { facility, orderType, from, to, limit, skip, status, search } = queryParams;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (facility) params.append('facility', facility);
      if (search) params.append('search', search);
      if (orderType) params.append('orderType', orderType);
      if (status) params.append('status', status);
      if (limit) params.append("limit", limit);
      if (skip) params.append("skip", skip);
      if (from) params.append("from", moment(from).unix());
      if (to) params.append("to", moment(to).unix());
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.crditNoteListAll}${queryString}`,
      });
      return result?.data;
    } catch (error: unknown) {
      console.error(error);
    }
  }

  getCreditNoteByCrditNoteId(facilityId: any, creditNoteId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.getCreditNoteByCrditNoteId}/${facilityId}?creditNoteId=${creditNoteId}`,
    });
  }


  updateAhllCreditNoteByCreditNoteId(facilityId:any,data: any){
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.updateAhllCreditNoteByCreditNoteId}/${facilityId}`, 
      data,
    })
  }
  
  getCreditNoteByCreditNoteId(creditNoteId: any, authToken: any = null) {
    const axiosOptions: any = {
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.getCreditNoteByCreditNoteId}/${creditNoteId}`,
    }
    if(authToken) {
      axiosOptions['headers'] = {
        Authorization: `Bearer ${authToken}`
      }
    }
    return axios(axiosOptions);
  }

  getCreditnoteByPatientId(facilityId: any, patientId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.getCreditNoteByPatientId}/${facilityId}?patientId=${patientId}`
    })
  }
  
  creditnoteByOrderId(orderId: any,  authToken?: string)
    {
         let headers: any = {
           "Content-Type": "application/json",
         };
         if (authToken) {
               headers.Authorization = `Bearer ${authToken}`;
             }
      return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.creditnoteByOrderId}/${orderId}`,
        headers,
      });
  }

  creditnoteByDepositId(depositId: any,  authToken?: string)
  {
       let headers: any = {
         "Content-Type": "application/json",
       };
       if (authToken) {
             headers.Authorization = `Bearer ${authToken}`;
           }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.creditnoteByDepositId}/${depositId}`,
      headers,
    });
}

}
const creditNoteService = new CreditNoteService();
export default creditNoteService;
