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

    getEmployersList() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployers}`
        });
    }
    createEmployer(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.createEmployer}`,
            data,
        });
    }
    getEmployerByAgrementId(data: any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployerByAgrementid}/${data}`
        });
    }
    updateEmployerByAgrementId(data: any , agrementId:any) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.updateEmployerByAgrementId}/${agrementId}`,
            data
        });
    }
    getEmployerByEmployerId(employerid:any){
        return axios({
            method:HTTP_METHODS.GET,
            url:`${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployerByEmployerId}/${employerid}`
        })
    }
    deleteEmployerByAgrementId(data: any) {
        return axios({
            method: HTTP_METHODS.DELETE,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.deleteEmployerAgrementById}/${data}`
        });
    }
    getEmployerSettings(employerId: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getEmployerSettings}/${employerId}`
        });
    }
    // getAllRateCards(){
    //     return axios({
    //         method:HTTP_METHODS.GET,
    //         url:`${this.employerConfig.url}/${this.employerConfig.path.ahllEmployer.getRateCard}`
    //     })
    // }
}
const employerSettings = new EmployerSettings();
export default employerSettings;