import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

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
