import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class DiscretionaryDiscountService{
    ordersConfig=configService.orders()
    constructor(){}

    getDiscountGivenForThisMonth(){
        return axios({
            method:HTTP_METHODS.GET,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.discretionaryDiscount.getTotalDiscountGiverForThisMonth}`
        })
    }

}
const discretionaryDiscountService= new DiscretionaryDiscountService()
export default discretionaryDiscountService