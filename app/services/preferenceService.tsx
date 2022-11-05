import axios from "axios";
import preferences from "../config/index";
import configService from "../config/preferences";
import { HTTP_METHODS } from "../constants";

class AHLLBILLINGPREFERENCE {
  ahllbillingPreferenceConfig = preferences.orders();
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
      url: `${this.ahllbillingPreferenceConfig.url}/${this.ahllbillingPreferenceConfig.path.callPreferences.preference}`,
    });
  }

  getRegestrationHandler() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ahllbillingPreferenceConfig.url}/${this.ahllbillingPreferenceConfig.path.callPreferences.preferenceRegestrationFee}`,
    });
  }
}

const ahllbillingPrefernceService = new AHLLBILLINGPREFERENCE();
export default ahllbillingPrefernceService;
