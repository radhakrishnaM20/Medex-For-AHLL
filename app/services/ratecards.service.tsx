import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Ratecards {
    iamConfig = configService.iam();
    constructor() { }


    //********************  Retail Ratecards start *************************/
    rateCardSkuByText(
        rateCardIds: any,
        skuGroup: any,
        skuSubGroup: any,
        text: any
    ) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.skuByTextWithRateCard}?ratecardIds=${rateCardIds}&skuGroupId=${skuGroup}&skuSubGroupId=${skuSubGroup}&searchText=${text}`,
        });
    }

    allRateCardSkus(
        rateCardIds: any,
    ) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.allRateCardSkus}?ratecardIds=${rateCardIds}`,
        });
    }

    rateCardSkuGroup(rateCardIds: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.skuGroup}?ratecardIds=${rateCardIds}`,
        });
    }

    rateCardSkuSubGroup(rateCardIds: any, skuGroup: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.skuSubGroup}?ratecardIds=${rateCardIds}&skuGroupId=${skuGroup}`,
        });
    }
    //********************  Retail Ratecards end *************************/




    

    //********************  Doctor Ratecards start *************************/
    getDoctorsFromRatecardByText(rateCardIds: any, text: any,serviceType?:any) {
        
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.consultationRatecards.searchDoctorByText}?doctorRateCardIds=${rateCardIds}&searchText=${text}&serviceType=${serviceType}`,
        });
    }
    //********************  Doctor Ratecards end *************************/
}

const ratecardService = new Ratecards();
export default ratecardService;