import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Refferals {
    config = configService.orders();

    constructor() { }

    listReferrals() {
        //  alert(`${this.config.url}/${this.config.path.referrals.listReferrals}`)
        return axios({
            method: HTTP_METHODS.GET,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.config.url}/${this.config.path.referrals.listReferrals}`,
        });
    }

    createReferral(referraldata: any) {
        //console.log("referraldata :: ", referraldata);
        return axios({
            method: HTTP_METHODS.POST,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.config.url}/${this.config.path.referrals.createReferral}`,
            data: referraldata,
        });
    }

    updateReferral(referralId:any,referraldata: any) {
        // console.log("referralId :: ", referralId);
        // console.log("referraldata :: ", referraldata);
        // console.log(`${this.config.url}/${this.config.path.referrals.updateReferral}/${referralId}`);
        return axios({
            method: HTTP_METHODS.PUT,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.config.url}/${this.config.path.referrals.updateReferral}/${referralId}`,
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
            url: `${this.config.url}/${this.config.path.referrals.deleteReferral}/${referralId}`,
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
                url: `${this.config.url}/${this.config.path.referrals.viewReferral}/${referralId}`,
            });
    }

}

const refferalsservice = new Refferals();
export default refferalsservice;
