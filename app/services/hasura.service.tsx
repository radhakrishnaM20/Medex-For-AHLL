import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";

class HasuraService {
    private hasuraConfig = configService.hasura();

    async reports(data: any): Promise<AxiosResponse | undefined> {
        const url = `${this.hasuraConfig.url}/${this.hasuraConfig.path.api}`;
        try {
            const config: AxiosRequestConfig = {
                method: HTTP_METHODS.POST,
                url,
                data,
                headers: {
                    'Content-Type': 'application/json'
                },

            };

            const response = await axios(config);

            return response;
        } catch (error) {
            console.error('Error occurred while sending POST request:', error);
            return undefined; 
        }
    }
}

const hasuraService = new HasuraService();
export default hasuraService;
