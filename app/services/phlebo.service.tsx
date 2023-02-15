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

      labSampleId(sampleId:any) {
        return axios({
          method: HTTP_METHODS.GET,
          url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.labSampleId}/${sampleId}`
          
        });
      }

      collectSample(data: any) {
        return axios({
          method: HTTP_METHODS.PUT,
          url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.collectSample}`,
          data
        });
      }

      transferSample(data: any) {
        return axios({
          method: HTTP_METHODS.PUT,
          url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.transferSample}`,
          data
        });
      }

      update(data: any, fulfillmentId:any) {
        return axios({
          method: HTTP_METHODS.PUT,
          url: `${this.ordersConfig.url}/${this.ordersConfig.path.labSamples.update}/${fulfillmentId}/update`,
          data
        });
      }

}

const phleboservice = new PhleboService();
export default phleboservice;