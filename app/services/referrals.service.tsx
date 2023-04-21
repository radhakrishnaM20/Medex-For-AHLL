import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class ReferralService {
    ordersConfig = configService.iamMaster();

    listReferrals() {
        return axios({
            method: HTTP_METHODS.GET,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.referrals.listReferrals}`,
        });
    }
}

const referralService = new ReferralService();
export default referralService;
