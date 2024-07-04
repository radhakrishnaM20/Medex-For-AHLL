import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class SponsorsService {
    iamConfig = configService.iamMaster();
    constructor() { }

    async getEmployers() {
        return await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getEmployers}`,
        });
    }
    async getEmployersByName(employerName:any) {
        return await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getEmployersByName}/${employerName}`,
        })
    }

    getAgreementBySponsorId(employerId: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getAgreements}`,
            params: {
                employerId
            }
        });
    }

    getPackagesByAgreementId(agreementId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getPackagesByAgreementId}/${agreementId}/packages`
        });
    }
}

const sponsorsService = new SponsorsService();
export default sponsorsService;