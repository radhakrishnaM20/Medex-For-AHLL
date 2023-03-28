import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";

class RadiologyService{
    ordersConfig = configService.orders();

    getDiagnosisItems(data:any){
        console.log(data,'data from radiology')
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.getDiagnosisItems}`,
            params:data

          });
    }

    createRadiologyOrder(data:any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.createRadiologyOrder}`,
            data
          });
    }

    getRadiologyOrders(){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.getRadiologyOrders}`
          });
    }
    getRadiologyByRadiologyTestId(radiologyTestId:string){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.getRadiologyByRadiologyTestId}/${radiologyTestId}`
          });
    }
}

const radiologyService= new RadiologyService()
export default radiologyService