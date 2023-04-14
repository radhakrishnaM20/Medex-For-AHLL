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
    updateDiagnosisItems(data:any){
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.updateDiagnosisItems}`,
            data
          });
    }
    updateFilmsByDiagnosisId(diagnosisId:any, facilityId:any, data:any){
        return axios({
            method: HTTP_METHODS.PATCH,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.radiology.updateFilmsByDiagnosisId}?diagnosisId=${diagnosisId}&facilityId=${facilityId}`,
            data
          });
    }
    
}

const radiologyService= new RadiologyService()
export default radiologyService