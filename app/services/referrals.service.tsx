import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class ReferralService {
    ordersConfig = configService.orders();

    listReferrals() {
        return axios({
            method: HTTP_METHODS.GET,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.listReferrals}`,
        });
    }

    createReferral(referraldata: any) {
        //console.log("referraldata :: ", referraldata);
        return axios({
            method: HTTP_METHODS.POST,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.createReferral}`,
            data: referraldata,
        });
    }

    updateReferral(referralId:any,referraldata: any) {
        return axios({
            method: HTTP_METHODS.PUT,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.updateReferral}/${referralId}`,
            data: referraldata,
        });
    }

    deleteReferral(referralId: any) {
     //   console.log("referraldata :: ", referralId);
        return axios({
            method: HTTP_METHODS.DELETE,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.deleteReferral}/${referralId}`,
        });
    }

    viewReferral(referralId: any) {
      //  console.log("referraldata :: ", referralId);
        return axios(
            {
                method: HTTP_METHODS.GET,
                headers: {
                    "Content-type": "application/json",
                },
                url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.viewReferral}/${referralId}`,
            });
    }
}

const referralService = new ReferralService();
export default referralService;
