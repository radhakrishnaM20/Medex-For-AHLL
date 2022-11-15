import axios from "axios";
import preferences from "../config/index";
import discount from '../config/index'
import configService from "../config/preferences";
import { HTTP_METHODS } from "../constants";
import discountApprovalPage from "../pages/billing/discountApprovalPage";

class AHLLBILLINGPREFERENCE {
  ahllbillingPreferenceConfig = preferences.iam();
  discountFromPreferenct=discount.iam()
  constructor() { }
  
  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.ahllbillingPreferenceConfig.url}/${this.ahllbillingPreferenceConfig.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  getPreferences() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingPreferenceConfig.url}/${this.ahllbillingPreferenceConfig.path.preferences.getPreferences}`,
    });
  }

  getRegestrationHandler() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingPreferenceConfig.url}/${this.ahllbillingPreferenceConfig.path.preferences.preferenceRegestrationFee}`,
    });
  }
  getDiscountPlanInfo(planId:any){
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.discountFromPreferenct.url}/${this.ahllbillingPreferenceConfig.path.discount.getDiscountPlanInfo}${planId}`,
    });
  }
}

const ahllbillingPrefernceService = new AHLLBILLINGPREFERENCE();
export default ahllbillingPrefernceService;
