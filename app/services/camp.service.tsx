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

    getCampDetailsByCampId(campId:any){
        return axios({
            method:HTTP_METHODS.GET,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.camp.campByCampId}/${campId}`,

        })
    }
    getCampCollection(){
        return axios({
            method:HTTP_METHODS.GET,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.camp.getCampCollection}`,

        })
    }
    getAgreementsByCampId(campId:any){
        return axios({
            method:HTTP_METHODS.GET,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.camp.getAgreementsByCampId}/${campId}`,

        })
    }
    deleteCamp(campId:any){
        // console.log(campId,'camp id in delete camp service')
        return axios({
            method:HTTP_METHODS.DELETE,
            url:`${this.ordersConfig.url}/${this.ordersConfig.path.camp.deleteCamp}/${campId}`,
        })
    }

}
const campService= new CampService()
export default campService