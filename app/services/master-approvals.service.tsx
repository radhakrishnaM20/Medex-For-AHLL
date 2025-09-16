import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";


class MasterApprovals {

    mastersConfig;
    constructor() {
        this.mastersConfig = configService.iamMaster();
    }

    getReportCategoryList() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.reportTemplates.getAllReportCategory}`,
        });
    }

    getApprovalList(params = {}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.approvals.getApprovalList}`, params
        });
    }

    getApprovalListAll(params = {}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.approvals.getApprovalListAll}`, params
        });
    }

    getSelectedReportInputFields(reportId:any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.reportTemplates.getReportByTemplateId}/${reportId}`
        });
    }
    getSelectedReportTypes(reportTemplateId:any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.reportTemplates.getReportByTypeOfReports}?reportTemplateId=${reportTemplateId}`
        });
    }
    getAllSampleTypes() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.mastersConfig.url}/${this.mastersConfig.path.sampleTypes.getAllSampleTypes}?clientId=hgfdh`
        });
    }
}

const masterApprovalService = new MasterApprovals;
export default masterApprovalService;