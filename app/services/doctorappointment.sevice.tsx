import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class DoctorAppointment {
    dcappConfig = configService.doctorapp();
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
    //API method for creating a new appointment with doctor (immediate appointment)
    newAppointment(reqData: any){    
        console.log(reqData);   
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.dcappConfig.url}/${this.dcappConfig.path.appointments.directappointment}`,
            data : reqData     
        }
      
        );
       
    }
     //API method for getting list of doctor appointments for a given patient id and a duration
     listAppointments(reqData: any){
        console.log(reqData);
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.dcappConfig.url}/${this.dcappConfig.path.appointments.appointmentslist}?startDate=${reqData.startDate}&patientId=${reqData.patientId}`,
            data : reqData     
        }      
        );
     }
   
    
}


const appointmentsService = new DoctorAppointment();
export default appointmentsService;