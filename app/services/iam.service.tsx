import axios from "axios";
import { config } from "process";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class IAM {
  iamConfig = configService.iam();
  // consultationData = configService.GetConsultationData();
  constructor() {}

  getExchangeToken(auth0IdToken: string, facilityId?: any, role?: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
        facilityId,
        role,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }

  async getPreferences() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getPreferences}`,
    });
  }

  addUser(data: any) {
    //alert(`${this.iamConfig.url}/${this.iamConfig.path.users.addUser}`);
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.addUser}`,
      data,
    }).then((res: any) => {
      return res?.data?.user;
    });;
  }

  updateUser(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.updateUser}`,
      data,
    });
  }

  searchUserByPhoneNumber(phoneNumber: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.searchUserByPhoneNumber}?mobileNumber=${phoneNumber}`,
    }).then((res) => {
      console.log(res?.data?.uhidList, "res?.data?.uhidList");
      return res?.data?.uhidList;
    });
  }
  searchUserByUhid(UHID: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.searchUserByPhoneNumber}?uhid=${UHID}`,
    }).then((res) => {
      console.log(res?.data?.uhidList, "res?.data?.uhidList");
      return res?.data?.uhidList;
    });
  }

  addOrUpdateFacility(facilityDetails: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.addOrUpdateFacility}`,
      data: facilityDetails,
    });
  }

  getAllFacilities() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getFacilities}`,
    });
  }

  getFacilityDetails(facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getFacilityDetails}/${facilityId}`,
    });
  }
  getFacilityByFacilityId(facilityId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getFacilityByFacilityId}?facilityId=${facilityId}`,
    });
  }
  getCorporates() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.corporate.getcorporates}`,
    });
  }
  getCorporateByCorporateId(corporateId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.corporate.getcorporate}/${corporateId}`,
    });
  }

  createCorporate(corporatedata: any) {
    return axios({
      method: HTTP_METHODS.POST,
      headers: {
        "Content-type": "application/json",
      },
      url: `${this.iamConfig.url}/${this.iamConfig.path.corporate.addcorporate}`,
      data: corporatedata,
    });
  }

  updateCorporate(corporatedata: any) {
    return axios({
      method: HTTP_METHODS.POST,
      headers: {
        "Content-type": "application/json",
      },
      url: `${this.iamConfig.url}/${this.iamConfig.path.corporate.updatecorporate}`,
      data: corporatedata,
    });
  }

  getEmployers() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getEmployers}`,
    });
  }

  getPreferenceByPreferenceType(preferenceType: string, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getPreferenceByPreferenceType}/${preferenceType}`,
      headers
    }).then((res: any) => {
      return res?.data?.preference;
    });;
  }

  getConsultationRateCards() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.consultation.rateCardByPreference}`,
    });
  }

  getDoctorByText(rateCardIds: any, text: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.consultation.searchDoctorByText}?doctorRateCardIds=${rateCardIds}&searchText=${text}`,
    });
  }

  getUserByUHID(prismUHID: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.getUserByUhid}`,
      params: { prismUHID },
    }).then((res: any) => {
      return res?.data?.user;
    });
  }

  pushPatientToPrism(body: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.pushToPrism}`,
      data: body
    }).then((res: any) => {
      return res?.data?.uhid;
    });
  }

  async getTaxGroups() {
    return await axios({
        method: HTTP_METHODS.GET,
        url: `${this.iamConfig.url}/${this.iamConfig.path.taxGroups.listTaxGroups}`,
    });
  }
}
const iamService = new IAM();
export default iamService;

