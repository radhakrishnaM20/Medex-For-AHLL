import axios from 'axios';
import configService from '../config/facilityConfig';
import { HTTP_METHODS } from '../constants';

class Conetnt {
    employerConfig = configService.facilitySettings();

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

    getFacilityRateCardList() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllfacility.getFacilityRateCardList}`
        });
    }
    createFacilityRatecards(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllfacility.createFacilityRatecards}`,
            data,
        });
    }
   
    updateFacilityRatecards(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllfacility.updateFacilityRatecards}`,
            data
        });
    }
    
}
const conetnt = new Conetnt();
export default conetnt;