import axios from "axios";
import doctorTariffService from "../config/doctorTariff";
import doctorTariffPlanService from "../config/index";
import { HTTP_METHODS } from "../constants";

class DoctorTariffPlanService {
  doctorTariffPlan = doctorTariffPlanService.orders();
  constructor() {}

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  createDoctorTariffPlan(doctorTariffPlanData: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.ahllEmployer.createDoctorTariffPlan}`,
      data: doctorTariffPlanData,
    });
  }

  getAllDoctorTariffPlan() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.ahllEmployer.getAllDoctorTariffPlan}`,
    });
  }
  getDoctorTariffPlanById(doctorTariffPlanId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.ahllEmployer.getDoctorTariffPlanById}/${doctorTariffPlanId}`,
    });
  }
  getActiveDoctorTariffPlan() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.ahllEmployer.getActiveTariffPlan}`,
    });
  }

  getVisitType(
    patientId: any,
    clientId: any,
    doctorId: any,
    reviewDays: any,
    reviewsAllowed: any
  ) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.ahllEmployer.getVisitType}?patientId=${patientId}&clientId=${clientId}&doctorId=${doctorId}&reviewDays=${reviewDays}&reviewsAllowed=${reviewsAllowed}`,
    });
  }

  updateDoctorTariffPlanById(
    doctorTariffPlanBody: any,
    doctorTariffPlanId: any
  ) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.ahllEmployer.updateDoctorTariffPlanById}/${doctorTariffPlanId}`,
      data: doctorTariffPlanBody,
    });
  }

  deleteDoctorTariffPlanById(
    doctorTariffPlanBody: any,
    doctorTariffPlanId: any
  ) {
    return axios({
      method: HTTP_METHODS.DELETE,
      url: `${this.doctorTariffPlan.url}/${this.doctorTariffPlan.path.ahllEmployer.deleteDoctorTariffPlanById}/${doctorTariffPlanId}`,
      data: doctorTariffPlanBody,
    });
  }
}

const doctorTariffPlanServices = new DoctorTariffPlanService();
export default doctorTariffPlanServices;
