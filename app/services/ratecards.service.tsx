import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Ratecards {
    iamConfig = configService.iamMaster();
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

    rateCardSkusByDeptId(
        rateCardIds: any, deptId: any
    ) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.allRateCardSkus}?ratecardIds=${rateCardIds}&departmentId=${deptId}`,
        });
    }

    getSkuFromGroupId(
        rateCardIds: any,
        skuGroupId: any
    ) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.allRateCardSkus}?ratecardIds=${rateCardIds}&skuGroupId=${skuGroupId}`,
        });
    }
    getSkuFromGroupAndSubGroupId(
        rateCardIds: any,
        skuGroupId: any,
        skuSubGroupId: any
    ) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.allRateCardSkus}?ratecardIds=${rateCardIds}&skuGroupId=${skuGroupId}&skuSubGroupId${skuSubGroupId}`,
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
    getDoctorsFromRatecardByText(rateCardIds: any, text: any, serviceType?: any) {
        const filters: any = {}

        if (rateCardIds) filters["doctorRateCardIds"] = rateCardIds;
        if (text) filters["searchText"] = text;
        if (serviceType) filters["serviceType"] = serviceType;

        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.consultationRatecards.searchDoctorByText}`,
            params: filters
        });
    }
    //********************  Doctor Ratecards end *************************/

    getConsultationDetailsByDoctorId(rateCardId: any, clientId: any, doctorId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.consultationRatecards.getConsultationDetails}/${rateCardId}?doctorId=${doctorId}&clientId=${clientId}`,
        });
    }
}

const ratecardService = new Ratecards();
export default ratecardService;