import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
import * as fs from 'fs';

class APOINTMENTS_SCHADULER {
  apointmentSchadulerConfig = configService.appointmentScheduler();
  constructor() { }

  createAppointmentToken(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.createAppointmentToken}`,
      data,
    });
  }

  createBookAnAppointment(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.createBookAnAppointment}`,
      data,
    });
  }

  getBookAppointmentDetailsBybookAppointmentId(facilityId: any, bookAppointmentDisplayId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.getBookAppointmentDetailsBybookAppointmentId}/${facilityId}?bookAppointmentDisplayId=${bookAppointmentDisplayId}`,
    });
  }

  CancelAnAppointment(bookappointmentId: string, data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.CancelAnAppointment}/${bookappointmentId}`,
      data,
    });
  }

  ResheculeAnAppointment(bookappointmentId: string, data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.ResheculeAnAppointment}/${bookappointmentId}`,
      data,
    });
  }

  getAvailableDoctorSlots(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.apointmentSchadulerConfig.url}/${this.apointmentSchadulerConfig.path.getAvailableDoctorSlots}`,
      data,
    });
  }
}

const appointmentScheduler = new APOINTMENTS_SCHADULER();
export default appointmentScheduler;