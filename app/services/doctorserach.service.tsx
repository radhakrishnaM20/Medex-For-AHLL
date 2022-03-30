import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class DOCTOR {
    doctorConfig = configService.searchbydoctor();
    constructor(){}

    getExchangeToken(auth0IdToken: string){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.doctorConfig.url}/${this.doctorConfig.path.exchangeToken}`,
            data: {
                auth0IdToken
            },
            headers: {
                'Authorization': `None`, 
            }
        });
    }

    searchdocName(data: any){   
        //console.log(`Data:${JSON.stringify(data)}`) ;
      //  alert(data);
        let url1= `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}?serviceId=${data.serviceId}&LocationId=${data.LocationId}&itemDetailsName=${data.itemDetailsName}`;
      //  alert(url1);
        return axios({
            method: HTTP_METHODS.GET,
            //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,            
            url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}?serviceId=${data.serviceId}&LocationId=${data.LocationId}&itemDetailsName=${data.itemDetailsName}`,    
           // params : data    
        }
      
        );
      
    }

   
    
}


const doctorService = new DOCTOR();
export default doctorService;