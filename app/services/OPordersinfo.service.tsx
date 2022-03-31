import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";

class OPOrdersInfo {
    dcappConfig = configService.opordersapp();
    constructor(){}

    getExchangeToken(auth0IdToken: string){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.dcappConfig.url}/${this.dcappConfig.path.exchangeToken}`,
            data: {
                auth0IdToken
            },
            headers: {
                'Authorization': `None`, 
                'Content-Type': 'application/json'
            }
        });
    }
    //API method for saving the OP Registration Fee Details To Billing
    OPRegistrationFee(reqData: any){    
        console.log(reqData);   
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.dcappConfig.url}/${this.dcappConfig.path.oporders.placeneworder}`,
            data : reqData     
        }
      
        );
       
    }

 //API method for generating patient new visit details
 PatientNewVisit(reqData: any){    
    //console.log(reqData);   
    //console.log("Visit Generation : "+`${this.dcappConfig.url}/${this.dcappConfig.path.oporders.patientnewvisit}`);
    return axios({
        method: HTTP_METHODS.POST,
        url: `${this.dcappConfig.url}/${this.dcappConfig.path.oporders.patientnewvisit}`,
        data : reqData     
    }
  
    );
   
}

     //API method for saving the OP Registration Fee Details To Billing
     OPDoctorAppImmediateFee(reqData: any){    
      //  console.log(reqData);   
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.dcappConfig.url}/${this.dcappConfig.path.oporders.placeneworder}`,
            data : reqData     
        }
      
        );
       
    }


     //API method for getting the orders by patient id
     Getordersbyid(orderData: any){    
        console.log("orderData : "+JSON.stringify(orderData));   
       console.log(`${this.dcappConfig.url}/${this.dcappConfig.path.oporders.getordersbypatient}?patientId=${orderData.patientId}&facilityId=${orderData.facilityId}`);
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.dcappConfig.url}/${this.dcappConfig.path.oporders.getordersbypatient}?patientId=${orderData.patientId}&facilityId=${orderData.facilityId}`,
            //data : reqData     
        }
      
        );
       
    }
   
    
}


const OPOrdersInfoService = new OPOrdersInfo();
export default OPOrdersInfoService;