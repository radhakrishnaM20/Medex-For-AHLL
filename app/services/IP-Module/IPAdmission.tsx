import axios from "axios";
import configService from "../../config";
import { HTTP_METHODS } from "../../constants";


class IPAdmissoin{
  ipAdmissionConfig = configService.IpAdmission();
  constructor() { }

  createAnAdmission(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ipAdmissionConfig.url}/${this.ipAdmissionConfig.path.IpAdmission.Admission}`,
      data,
    });
  }

  getBedTypes(facilityId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/${this.ipAdmissionConfig.path.IpAdmission.BedTypes}`,///${facilityId}
    });
  }

  getWards(facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/${this.ipAdmissionConfig.path.IpAdmission.Wards}`,///${facilityId}      
    });
  }

  getBedsByWard(facilityId: string, wardId:string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/${this.ipAdmissionConfig.path.IpAdmission.BedsByWard}?ward_no=${wardId}`,///${facilityId}/${wardId}
    });
  }
  getDepartments(facilityId:string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/${this.ipAdmissionConfig.path.IpAdmission.getDepartments}`,///${facilityId}
    });
  }
  getAdmissionData(facilityId:string,uhid:string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/${this.ipAdmissionConfig.path.IpAdmission.getAdmission}`,///${facilityId}/${uhid}
    });
  }
}

const ipAdmissionService = new IPAdmissoin();
export default ipAdmissionService;