import axios from "axios";
import acknowledgementService from "../config/index";
import { HTTP_METHODS } from "../constants";


class AHLLCASHACKNOWLEDGEMENT {

    ahllCashAcknowledgeConfig = acknowledgementService.orders();
    constructor() { }

    getCashAknowledgeDetails() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllCashAcknowledgeConfig.url}/${this.ahllCashAcknowledgeConfig.path.ahllCash.getCashAcknowledgements}`
        });
    };
    createCashAknowledgeDetails(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ahllCashAcknowledgeConfig.url}/${this.ahllCashAcknowledgeConfig.path.ahllCash.createCashAcknowledgements}`, data
        });
    };
    getAcknowledgementsBydayTocurrent(facilityId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ahllCashAcknowledgeConfig.url}/${this.ahllCashAcknowledgeConfig.path.ahllCash.getAcknowledgementsBydayTocurrent}/${facilityId}`
        });
    };
}

const ahllCashAcknowledgmentService = new AHLLCASHACKNOWLEDGEMENT();
export default ahllCashAcknowledgmentService;