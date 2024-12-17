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
    async getEmployersByName(employerName: any) {
        return await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getEmployersByName}/${employerName}`,
        })
    }

    getAgreementBySponsorId(employerId: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getAgreements}?`,
            params: {
                employerId
            }
        });
    }

    getAgreementBEmployerIdAndAgreementId(employerId: string, agreementId: string, agreementName: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getAgreemntsByEmployerId}/${employerId}?agreementId=${agreementId}&agreementName=${agreementName}`,
        });
    }

    getPackagesByAgreementId(agreementId: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getPackagesByAgreementId}/${agreementId}/packages`
        });
    }
    getPackagesByAgreementIdAndPackageIds(agreementId: any, packageIds: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getPackagesByAgreementIdAndPackages}/${agreementId}/packages`,
            data: { "packageId": packageIds }
        });
    }
}

const sponsorsService = new SponsorsService();
export default sponsorsService;