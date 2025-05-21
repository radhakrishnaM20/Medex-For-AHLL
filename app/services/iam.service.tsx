import axios from "axios";
import { config } from "process";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class IAM {
  iamConfig = configService.iam();
  iamMasterConfig = configService.iamMaster();
  // consultationData = configService.GetConsultationData();
  constructor() { }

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

  async getPreferenceByPreferenceType(
    preferenceType: string,
    authToken?: string, facilityId?: string
  ) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    let res: any = {}
    if (facilityId) {
      res = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getPreferenceByPreferenceType}/${preferenceType}?facilityId=${facilityId}`,
        headers,
      });
    } else {
      res = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getPreferenceByPreferenceType}/${preferenceType}`,
        headers,
      });
    }
    return res?.data?.preference;
  }
  async getPreferences() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getPreferences}`,
    });
  }
  async getFacilities() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getFacilities}`,
    });
  }

  async getFacilityBasedOnId(id: string, authToken: string) {
    console.log(authToken);
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getFacility}?facilityId=${id}`,
      headers
    });
  }

  async postFamilyTags(data: any) {
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.family}`,
      data,
    });
  }
  async getFamilyTags(medexUID: string) {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.getFamilyMember}/${medexUID}`,
    });
  }

  // async getReportTypeList(reportId:any){
  //   return await axios({
  //     method: HTTP_METHODS.GET,
  //     url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getReportTypeList}/${reportId}`,
  //   });
  // }

  async getDepartmentsList() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.departmentsList.list}`,
    });
  }

  async getTaxGroups() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.taxGroups.listTaxGroups}`,
    });
  }

  getDiscountPlanInfo(planId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.discounts.getDiscountPlanInfo}${planId}`,
    });
  }

  async getSkuDetailsFromSkuIdAndRateCardId(rateCardId: string, skuId: string) {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/ratecards/${rateCardId}/sku/${skuId}`,
    });
  }

  async getPostalLocations(text: string) {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.addresses.postal_locations}`,
      params: {
        text,
      },
    });
  }
  async getSalutations() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.salutations.salutation_titles}`,
    });
  }
  async getApprovalAuthorityList(
    facilityId: string,
    approvalType: string,
    discountPercentage?: number
  ) {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.approvingAuthorities.approvingAuthorityList}`,
      params: {
        facilityId,
        approvalType,
        discountPercentage,
      },
    });
  }

  async getDoctorsList(facilityId: string, name?: string) {
    if (name) {
      return await axios({
        method: HTTP_METHODS.GET,
        url: `${this.iamConfig.url}/${this.iamConfig.path.doctors.getDoctors}/${facilityId}?role=doctor&name=${name}`,
      });
    } else {
      return await axios({
        method: HTTP_METHODS.GET,
        url: `${this.iamConfig.url}/${this.iamConfig.path.doctors.getDoctors}/${facilityId}?role=doctor`,
      });
    }
  }
  async getSpecialityBySpecialityId(specialityId: string) {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.specialities.specialities}/${specialityId}`,
    });
  }
  async getEmployerByEmployerId(employerId: string) {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.employers.employers}/${employerId}`,
    });
  }
  async addPreferencesForSkuSubGroup(data: any) {
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.addPreferences}`,
      data,
    });
  }

  async getUsersForReport(appId: any, reportType: any, body: any) {
    // console.log(appId, body, "getUsersForReport");
    const res = await axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.getUsersForReport}?appId=${appId}&reportType=${reportType}`,
      data: body,
    });
    return res;
  }
  async getSignature(resourceId: string, authToken?: any) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.resource.getSignature}/${resourceId}`,
      headers
    });
  }

  updatePassword(body: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.iamConfig.url}/${this.iamConfig.path.resource.updatePassword}`,
      data: body,
    });
  };

  getResourceDetailsByResourceId(resourceId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.resource.updatePassword}`,

    });
  }
  getAnnouncements() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.announcements.getAnnouncements}`,
    });
  }

  async getDiscountApprovalAutohrityList(
    facilityId: string,
    DiscountPlanId: string,
  ) {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamMasterConfig.url}/${this.iamMasterConfig.path.DiscountApprovalAuthorities.approvingAuthorityList}?facilityId=${facilityId}&planId=${DiscountPlanId}`
    });
  }
}
const iamService = new IAM();
export default iamService;
