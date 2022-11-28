import axios from "axios";
import preferences from "../config/index";
import discount from '../config/index'
import { HTTP_METHODS } from "../constants";

class AHLLBILLINGPREFERENCE {
  ahllbillingPreferenceConfig = preferences.iam();
  discountFromPreference=discount.iam()
  constructor() { }

  getPreferences() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingPreferenceConfig.url}/${this.ahllbillingPreferenceConfig.path.preferences.getPreferences}`,
    });
  }

  getAhllAppScopes() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingPreferenceConfig.url}/${this.ahllbillingPreferenceConfig.path.preferences.ahllAppScopes}`,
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
      url: `${this.discountFromPreference.url}/${this.ahllbillingPreferenceConfig.path.discount.getDiscountPlanInfo}${planId}`,
    });
  }
}

const ahllbillingPrefernceService = new AHLLBILLINGPREFERENCE();
export default ahllbillingPrefernceService;
