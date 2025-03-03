import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class DiscretionaryDiscountService{
    ordersConfig=configService.orders();
    mastersConfig = configService.iamMaster();
    constructor(){}

    getDiscountGivenForThisMonth(){
        return axios({
            method:HTTP_METHODS.GET,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.discretionaryDiscount.getTotalDiscountGiverForThisMonth}`
        })
    }

    async getPharmacyDiscount() {
        return await axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.discounts.getPharmacyDiscountPlans}`
        });
    }
}
const discretionaryDiscountService= new DiscretionaryDiscountService()
export default discretionaryDiscountService