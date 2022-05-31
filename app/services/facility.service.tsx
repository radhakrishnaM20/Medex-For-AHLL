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

    getFacilityRateCardList(facilityId:any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllfacility.getFacilityRateCardList}?facilityId=${facilityId}`
        });
    }
    createFacilityRatecards(data: any, facilityId:any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllfacility.createFacilityRatecards}`,
            data,
        });
    }
   
    updateFacilityRatecards(data: any,facilityId:any) {
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.employerConfig.url}/${this.employerConfig.path.ahllfacility.updateFacilityRatecards}/${facilityId}`,
            data
        });
    }
    
}
const conetnt = new Conetnt();
export default conetnt;