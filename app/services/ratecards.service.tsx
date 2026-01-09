import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class Ratecards {
    iamConfig = configService.iamMaster();
    constructor() { }


    //********************  Retail Ratecards start *************************/
    rateCardSkuByText(payload: any) {
        const { ratecardIds, skuGroupId, skuSubGroupId, searchText, limit, sort, skip } = payload;
        const params: any = new URLSearchParams();
        // Append parameters only if they exist
        if (ratecardIds) params.append("ratecardIds", ratecardIds);
        if (skuGroupId) params.append("skuGroupId", skuGroupId);
        if (skuSubGroupId) params.append("skuSubGroupId", skuSubGroupId);
        if (searchText) params.append("searchText", searchText);
        if (limit) params.append('limit', limit);
        if (skip) params.append('skip', skip);
        if (sort) params.append('sort', sort);
        // Build the request URL with query parameters
        const queryString = params.toString() ? `?${params.toString()}` : "";
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.ratecards.skuByTextWithRateCard}${queryString}`,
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
    async getDoctorsFromRatecardByText(rateCardIds: any, text: any, serviceType?: any,resourceId?: any) {
        try {
            const filters: any = {}
    
            if (rateCardIds) filters["doctorRateCardIds"] = rateCardIds;
            if (text) filters["searchText"] = text;
            if (serviceType) filters["serviceType"] = serviceType;
            if (resourceId) filters["resourceId"] = resourceId;
    
            return await axios({
                method: HTTP_METHODS.GET,
                url: `${this.iamConfig.url}/${this.iamConfig.path.consultationRatecards.searchDoctorByText}`,
                params: filters
            });
        } catch (error: any) {
            console.error(error);
        }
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