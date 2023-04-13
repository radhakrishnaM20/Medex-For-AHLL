import axios from "axios";
import { config } from "process";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class IAM { 
  iamConfig = configService.iam();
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

  async getPreferenceByPreferenceType(preferenceType: string, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    const res = await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getPreferenceByPreferenceType}/${preferenceType}`,
      headers
    });
    return res?.data?.preference;;
  }

  async getDepartmentsList() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.departmentsList.list}`,
    });
  }


  async getPreferences() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.preferences.getPreferences}`,
    });
  }

  async getTaxGroups() {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.taxGroups.listTaxGroups}`,
    });
  }
  async getFacilities() {
    return await axios({
      method: HTTP_METHODS.GET, 
      url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getFacilities}`,
    });
  }

  getDiscountPlanInfo(planId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.discounts.getDiscountPlanInfo}${planId}`,
    });
  }

  async getSkuDetailsFromSkuIdAndRateCardId(rateCardId: string,skuId:string)  {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/ratecards/${rateCardId}/sku/${skuId}`,
    })
     
  }

  async getPostalLocations(text: string)  {
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.addresses.postal_locations}`,
      params: {
        text
      }
    })
     
  }
  async getSalutations(){
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.salutations.salutation_titles}`
    })
  }
  async getApprovalAuthorityList(facilityId: string, approvalType: string){
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.approvingAuthorities.approvingAuthorityList}`,
      params: {
        facilityId, approvalType
      }
    })

  }
  async postFamilyTags(data:any){
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.family}`,
      data
    })
  }
  async getFamilyTags(medexUID:string){
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.users.getFamilyMember}/${medexUID}`
    })
  }
  async getDoctorsList(facilityId:string){
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.doctors.getDoctors}/${facilityId}?role=doctor`
    })
  }
  async getSpecialityBySpecialityId(specialityId:string){
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.specialities.specialities}/${specialityId}`
    })
  }
  async getEmployerByEmployerId(employerId:string){
    return await axios({
      method: HTTP_METHODS.GET,
      url: `${this.iamConfig.url}/${this.iamConfig.path.employers.employers}/${employerId}`
    })
  }
}
const iamService = new IAM();
export default iamService;

