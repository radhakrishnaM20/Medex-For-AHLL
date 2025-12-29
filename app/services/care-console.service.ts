import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";

class CareConsoleService {
    ccConfigService = configService.orders();
    constructor() {}

    async getTokenInfo() {
        try {
            const result: any = await axios({
                method: HTTP_METHODS.GET,
                url: `${this.ccConfigService.url}/${this.ccConfigService.path.careConsole.getToken}`,
            });
            return result.data;
        } catch (error: any) {
            console.error(error);
        }
    }

    async updateFacilityMapping(body: any) {
        try {
            const result: any = await axios({
                method: HTTP_METHODS.POST,
                url: `${this.ccConfigService.url}/${this.ccConfigService.path.careConsole.updateFacility}`,
                data: body
            });
            return result.data;
        } catch (error: any) {
            console.error(error);
        }
    }
};

const careConsoleService = new CareConsoleService();
export default careConsoleService;