import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class CampService{
    ordersConfig=configService.orders()
    constructor(){}

    createCAmp(data:any){
        return axios({
            method:HTTP_METHODS.POST,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.camp.createCamp}`,
            data
        })
    }
    getCampCollection(){
        return axios({
            method:HTTP_METHODS.GET,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.camp.getCampCollection}`,

        })
    }

}
const campService= new CampService()
export default campService