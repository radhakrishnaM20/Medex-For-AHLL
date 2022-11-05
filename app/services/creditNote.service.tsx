import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class CreditNoteService {
  employerConfig = configService.orders();

  constructor() { }

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.employerConfig.url}/${this.employerConfig.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  createCreditNote(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.createCreditNote}`,
      data,
    });
  }
  creditNoteList(facilityID: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.crditNoteList}/${facilityID}`,
    });
  }
  getCreditNoteByCrditNoteId(facilityId: any, creditNoteId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getCreditNoteByCrditNoteId}/${facilityId}?creditNoteId=${creditNoteId}`,
    });
  }
  getCreditnoteByPatientId(facilityId: any, patientId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getCreditNoteByPatientId}/${facilityId}?patientId=${patientId}`
    })
  }
}
const creditNoteService = new CreditNoteService();
export default creditNoteService;
