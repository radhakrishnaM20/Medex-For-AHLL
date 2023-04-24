import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";


class ApprovalRateCard {

    ordersConfig;
    constructor() {
        this.ordersConfig = configService.iamMaster();
    }

    getApprovlRateCardsList(params = {}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig?.path?.rateCardApprovals?.getApprovalRateCardList}`, params
        });
    }
    rateCardApproveService(params = {}) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.ordersConfig?.url}/${this.ordersConfig?.path?.rateCardApprovals?.rateCardApprove}`, params
        })
    }
    getApprovalHierarchyIdHandler(params = {}) {
        console.log(params)
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig?.url}/${this.ordersConfig?.path?.rateCardApprovals?.approvalListByApprovalId}`, params
        })
    }
}

const rateCardApprovalService = new ApprovalRateCard;
export default rateCardApprovalService;