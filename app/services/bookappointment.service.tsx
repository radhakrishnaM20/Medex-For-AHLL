import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
import * as fs from 'fs';

class BOOK_APPOINTMENT {
  bookapointmentConfig = configService.bookappointment();
  constructor() { }


  createBookAnAppointment(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.bookapointmentConfig.url}/${this.bookapointmentConfig.path.createBookAnAppointment}`,
      data,
    });
  }

  // getBookAppointmentDetailsBybookAppointmentId(facilityId:any,data:any){
  //   return axios({
  //     method: HTTP_METHODS.GET,
  //     url: `${this.bookapointmentConfig.url}/${this.bookapointmentConfig.path.getBookAppointmentDetailsBybookAppointmentId}?facilityId=${facilityId}`,
  //     params: data,
  //   });
  // }

  getBookAppointmentDetailsBybookAppointmentId(facilityId: any,params:any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.bookapointmentConfig.url}/${this.bookapointmentConfig.path.getBookAppointmentDetailsBybookAppointmentId}/${facilityId}`,
      params: params
    });
  }

  getBookAppointmentBybookAppointmentId(facilityId:any,bookAppointmentId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.bookapointmentConfig.url}/${this.bookapointmentConfig.path.getBookAppointmentDetailsBybookAppointmentId}/${facilityId}?bookAppointmentId=${bookAppointmentId}`
    });
  }


}

const bookappointment = new BOOK_APPOINTMENT();
export default bookappointment;