import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class PhleboService {
    ordersConfig = configService.orders();

    
    labSampleCollection(params = {}) {
        return axios({
          method: HTTP_METHODS.GET,
          url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.labSampleCollection}`,
          params,
        });
      }
}

const phleboservice = new PhleboService();
export default phleboservice;