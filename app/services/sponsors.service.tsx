import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class SponsorsService {
    iamConfig = configService.iamMaster();
    constructor() { }

    async getEmployers(search?: string) {
        if (search) {
            const params: any = new URLSearchParams();
            params.append('search', search);
            const queryString = params.toString() ? `?${params.toString()}` : "";
            return await axios({
                method: HTTP_METHODS.GET,
                url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getEmployers}${queryString}`,
            });
        } else {
            return await axios({
                method: HTTP_METHODS.GET,
                url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getEmployers}`,
            });
        }
    }
    async getEmployersByName(employerName: any) {
        return await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getEmployersByName}/${employerName}`,
        })
    }

    async getAgreementBySponsorId(employerId: string, searchText?: any) {
        try {
            const params: any = new URLSearchParams();
            // Append parameters only if they exist
            if (employerId) params.append("employerId", employerId);
            if (searchText) params.append("searchText", searchText);
            // Build the request URL with query parameters
            const queryString = params.toString() ? `?${params.toString()}` : "";
            const response = await axios({
                method: HTTP_METHODS.GET,
                url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getAgreements}${queryString}`,
            });
            return response?.data;
        } catch (error: any) {
            console.error(error);
        }
    }

    getAgreementBEmployerIdAndAgreementId(employerId: string, agreementId: string, agreementName: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getAgreemntsByEmployerId}/${employerId}?agreementId=${agreementId}&agreementName=${agreementName}`,
        });
    }

    async getPackagesByAgreementId(agreementId: any,agreementName:any, searchText?: string) {
        if (searchText) {
            return await axios({
                method: HTTP_METHODS.GET,
                url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getPackagesByAgreementId}/${agreementId}/${agreementName}/packages?searchText=${searchText}`
            });
        } else {
            return axios({
                method: HTTP_METHODS.GET,
                url: `${this.iamConfig.url}/${this.iamConfig.path.employers.getPackagesByAgreementId}/${agreementId}/${agreementName}/packages`
            });
        }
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