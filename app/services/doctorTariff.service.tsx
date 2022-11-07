import axios from "axios";
import doctorTariffService from "../config/index";
import { HTTP_METHODS } from "../constants";

class DoctorTariffService {
  doctorTarrif = doctorTariffService.orders();
  constructor() {}

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.doctorTarrif.url}/${this.doctorTarrif.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  createDoctorTariff(doctorTariffData: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.doctorTarrif.url}/${this.doctorTarrif.path.ahllEmployer.createDoctorTariff}`,
      data: doctorTariffData,
    });
  }

  getAllDoctorTariff() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.doctorTarrif.url}/${this.doctorTarrif.path.ahllEmployer.getAllDoctorTariff}`,
    });
  }

  getDoctorTariffByDoctorTariffId(doctorTariffId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.doctorTarrif.url}/${this.doctorTarrif.path.ahllEmployer.doctorTariffByDoctorTariffId}/${doctorTariffId}`,
    });
  }

  getDoctorTariffBySearchText(searchText: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.doctorTarrif.url}/${this.doctorTarrif.path.ahllEmployer.getDoctorTariffBySearchText}?searchText=${searchText}`,
    });
  }

  updateDoctorTariffByDoctorTariffId(
    doctorTariffBody: any,
    doctorTariffId: any
  ) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.doctorTarrif.url}/${this.doctorTarrif.path.ahllEmployer.updateDoctorTariffByDoctorTariffId}/${doctorTariffId}`,
      data: doctorTariffBody,
    });
  }

  deleteDoctorTariffByDoctorTariffId(
    doctorTariffBody: any,
    doctorTariffId: any
  ) {
    return axios({
      method: HTTP_METHODS.DELETE,
      url: `${this.doctorTarrif.url}/${this.doctorTarrif.path.ahllEmployer.deleteDoctorTariffByDoctorTariffId}/${doctorTariffId}`,
      data: doctorTariffBody,
    });
  }
}

const doctorTariffServices = new DoctorTariffService();
export default doctorTariffServices;
