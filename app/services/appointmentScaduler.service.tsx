import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
import * as fs from 'fs';

class APOINTMENTS_SCHADULER {
    apointmentSchadulerConfig = configService.appointmentScaduler();
    constructor() { }

    createAppointmentToken(data: any) {
        return axios({
          method: HTTP_METHODS.POST,
          url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.createAppointmentToken}`,
          data,
        });
      }

      BookAnAppointment(data:any){
        return axios({
          method: HTTP_METHODS.POST,
          url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.BookAnAppointment}`,
          data,
        });
      }

      CancelAnAppointment(data:any){
        return axios({
          method: HTTP_METHODS.POST,
          url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.CancelAnAppointment}`,
          data,
        });
      }

      ResheculeAnAppointment(data:any){
        return axios({
          method: HTTP_METHODS.POST,
          url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.ResheculeAnAppointment}`,
          data,
        });
      }

      getAvailableDoctorSlots(data:any){
        return axios({
          method: HTTP_METHODS.POST,
          url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.getAvailableDoctorSlots}`,
          data,
        });
      }

      


}

const appointmentScaduler = new APOINTMENTS_SCHADULER();
export default appointmentScaduler;