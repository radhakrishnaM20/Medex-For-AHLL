import axios from "axios";
import { template } from "handlebars/runtime";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";
import { toConstantCase } from "../utilities/commons";
import moment from "moment";


class OpthalConsultsService {
    ordersConfig = configService.orders();
    checkOutConfig = configService.checkoutApi();
    constructor() { }

    getOpthalConsultationsData(data: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.OpthalConsults.getOpthalConsultationsData}`,
            params: data
        });
    }

     getMedicalCertificatesData(data: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.OpthalConsults.getMedicalcertificatesData}`,
            params: data
        });
    }
}
const opthalConsultsService = new OpthalConsultsService();
export default opthalConsultsService;