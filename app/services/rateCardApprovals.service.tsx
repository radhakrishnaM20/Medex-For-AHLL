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
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.rateCardApprovals.getApprovalRateCardList}`, params
        });
    }
    rateCardApproveUpdate(data = {}) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.rateCardApprovals.rateCardApprove}`,
            data,
            timeout: 300000
        })
    }
    getApprovalHierarchyIdHandler(params = {}) {
        // console.log(params)
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.rateCardApprovals.approvalListByApprovalId}`, params
        })
    }
    getModifiedSkusRateCard(rateCardId: any) {
        return axios({
            method: HTTP_METHODS?.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.rateCardApprovals.getModifiedSkusRateCard}/${rateCardId}/modified/skus`
        });
    }
}

const rateCardApprovalService = new ApprovalRateCard;
export default rateCardApprovalService;