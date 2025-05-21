import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class ReferralService {
    ordersConfig = configService.iamMaster();
    iamConfig = configService.iam();

    listReferrals(search?: string) {
        if (search) {
            return axios({
                method: HTTP_METHODS.GET,
                headers: {
                    "Content-type": "application/json",
                },
                url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.listReferrals}?search=${search}`,
            });
        }
        return axios({
            method: HTTP_METHODS.GET,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.listReferrals}?name=${name}`,
        });
    }

    listDoctors(search?: string) {
        if (search) {
            return axios({
                method: HTTP_METHODS.GET,
                headers: {
                    "Content-type": "application/json",
                },
                url: `${this.iamConfig.url}/${this.iamConfig.path.doctors.getAllDoctors}?role=doctor&search=${search}`,
            });    
        }
        return axios({
            method: HTTP_METHODS.GET,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.iamConfig.url}/${this.iamConfig.path.doctors.getAllDoctors}?role=doctor`,
        });
    }
    listFacilities() {
        return axios({
            method: HTTP_METHODS.GET,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.iamConfig.url}/${this.iamConfig.path.facilities.getFacilities}`,
        });
    }

    addReferral(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.addReferral}`,
            data
        });
    }

}

const referralService = new ReferralService();
export default referralService;
