import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class PhleboService {
    ordersConfig = configService.orders();

    labSampleCollection() {
        return axios({
            method: HTTP_METHODS.GET,
            headers: {
                "Content-type": "application/json",
            },
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.labSampleCollection}`,
        });
    }
}

const phleboservice = new PhleboService();
export default phleboservice;