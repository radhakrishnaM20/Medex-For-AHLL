import axios from "axios";
import acknowledgementService from "../config/index";
import { HTTP_METHODS } from "../constants";


class AHLLCASHACKNOWLEDGEMENT {

    ordersConfig = acknowledgementService.orders();
    constructor() { }

    getCashAknowledgeDetails() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.cashAcknowledgements.getCashAcknowledgements}`
        });
    };
    createCashAknowledgeDetails(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.cashAcknowledgements.createCashAcknowledgements}`, data
        });
    };
    getAcknowledgementsBydayTocurrent(facilityId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.cashAcknowledgements.getAcknowledgementsBydayTocurrent}/${facilityId}`
        });
    };
    getCashAcknowledgeFilters(params = {}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.cashAcknowledgements.getCashAcknowlegementFilter}`, params
        })
    }
    getOrdersByResourceId(params = {}) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.cashAcknowledgements.getOrdersByResourceId}`, params
        })
    }

    updateCashAcknowledgement(acknowledgmentId: any, data: any) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.cashAcknowledgements.updateCashAcknowledgement}/${acknowledgmentId}`, data
        })
    }
    getCreditNotesByResourceId(params = {}) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.creditNote.getCreditNotesByResourceId}`,
            data: params
        })
    }
}

const ahllCashAcknowledgmentService = new AHLLCASHACKNOWLEDGEMENT();
export default ahllCashAcknowledgmentService;