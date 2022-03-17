import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class IAM {
    iamConfig = configService.iam();
    constructor() { }

    getExchangeToken(auth0IdToken: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.exchangeToken}`,
            data: {
                auth0IdToken
            },
            headers: {
                'Authorization': `None`,
            }
        });
    }

    addUser(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.addUser}`,
            data          
        });
    }

    updateUser(data: any) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.updateUser}`,
            data
        });
    }

    searchUserByPhoneNumber(phoneNumber: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.searchUserByPhoneNumber}?phoneNumber=${phoneNumber}`
        });
    }

}


const iamService = new IAM();
export default iamService;