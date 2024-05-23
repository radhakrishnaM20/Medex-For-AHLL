import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";


class EMR {
    emrConfig = configService.emr();
    constructor() { }
    getEmrResourceInfo(resourceId:any) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.emrConfig.url}/${this.emrConfig.path.getEmrResourceInfo}/?filters\\[providerId\\]=${resourceId}`,
            headers: {
                Authorization:`Bearer ${process.env.NEXT_PUBLIC_EMR_CMS_API_TOKEN}`
            }
        });
    }
}

const emrService = new EMR();
export default emrService;
