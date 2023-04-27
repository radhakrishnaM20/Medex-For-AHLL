import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class LoyaltyPointsService {
    loyaltyConfig = configService.loyaltyLogAPIService();
    constructor() { }

    getLoyaltyPointsByMobileNo(data:any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.loyaltyConfig.url}/${this.loyaltyConfig.path.loyaltyLogs.getByMobileno}`,
            data,
            // headers: {
            //     Authorization: `Bearer ${token}`,
            // },
        });
    }
}
const loyaltyPointsService = new LoyaltyPointsService();
export default loyaltyPointsService;