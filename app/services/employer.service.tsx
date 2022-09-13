import axios from 'axios';
import configService from '../config/employerConfig';
import { HTTP_METHODS } from '../constants';

class EmployerSettings {
    employerConfig = configService.employerService();

    constructor() { }

    getExchangeToken(auth0IdToken: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.employerConfig.url}/${this.employerConfig.path.exchangeToken}`,
            data: {
                auth0IdToken,
            },
            headers: {
                Authorization: `None`,
            },
        });
    }

    // getEmployersList() {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployers}`
    //     });
    // }
    // createEmployer(data: any) {
    //     return axios({
    //         method: HTTP_METHODS.POST,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.createEmployer}`,
    //         data,
    //     });
    // }
    // getEmployerByAgrementId(data: any) {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployerByAgrementid}/${data}`
    //     });
    // }sponsor/agreements/medex_agreement|93195000-c808-46e3-b9b8-2b3dd00e836a/packages
    getAgreementBySponsorId() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.sponsorAgreements}`
        });
    }
    getPackagesByAgreementId(agreementId:any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.PackagesByAgreementId}/${agreementId}/packages`
        });
    }
    // updateEmployerByAgrementId(data: any, agrementId: any) {
    //     return axios({
    //         method: HTTP_METHODS.PATCH,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.updateEmployerByAgrementId}/${agrementId}`,
    //         data
    //     });
    // }
    // getEmployerByEmployerId(employerid: any) {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployerByEmployerId}/${employerid}`
    //     })
    // }
    // deleteEmployerByAgrementId(data: any) {
    //     return axios({
    //         method: HTTP_METHODS.DELETE,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.deleteEmployerAgrementById}/${data}`
    //     });
    // }
    // getEmployerSettings(employerId: string) {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployerSettings}/${employerId}`
    //     });
    // }
    // createPackage(data: any) {
    //     return axios({
    //         method: HTTP_METHODS.POST,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.createPackage}`,
    //         data,
    //     });
    // }
    // getPackages() {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getPackages}`
    //     })
    // }
    // getPackageByPackageId(packageId:any) {
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getPackageById}?PackageId=${packageId}`
    //     })
    // }
    // getPackageByText(Text:any){
    //     return axios({
    //         method: HTTP_METHODS.GET,
    //         url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.packageByText}?Text=${Text}`
    //     })
    // }
    // getAllRateCards(){
    //     return axios({
    //         method:HTTP_METHODS.GET,
    //         url:`${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getRateCard}`
    //     })
    // }
}
const employerSettings = new EmployerSettings();
export default employerSettings;