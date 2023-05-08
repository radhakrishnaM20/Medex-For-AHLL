import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";


class MasterApprovals {

    mastersConfig;
    constructor() {
        this.mastersConfig = configService.iamMaster();
    }

    getApprovalList(params = {}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.approvals.getApprovalList}`, params
        });
    }
}

const masterApprovalService = new MasterApprovals;
export default masterApprovalService;