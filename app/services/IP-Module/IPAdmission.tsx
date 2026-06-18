import axios from "axios";
import configService from "../../config";
import { HTTP_METHODS } from "../../constants";


class IPAdmissoin {
  ipAdmissionConfig = configService.IpAdmission();
  constructor() { }

  // headerToken = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiQVNIMDMyODAiLCJmdWxsX25hbWUiOiJBU0gwMzI4MCIsIm1vYmlsZV9udW1iZXIiOm51bGwsImVtYWlsIjoiIiwidXNlcm5hbWUiOiJBU0gwMzI4MCIsInJvbGVzIjpbeyJyb2xlX2lkIjoiMTU3Iiwicm9sZV9uYW1lIjoiQ1JBRExFIE5VUlNJTkciLCJwb3J0YWxfaWQiOiJOIn1dLCJmYWNpbGl0aWVzIjpbeyJjZW50ZXJfaWQiOjEzNCwiY2VudGVyX25hbWUiOiJBRFBMIE5TUiBIb3NwaXRhbCwgV2FyYW5nYWwiLCJzdGF0dXMiOiJBIiwiY2VudGVyX2NvZGUiOiIzMTAyMCAiLCJjaXR5X2lkIjoiQ1QwNjU5Iiwic3RhdGVfaWQiOiJTVDAwNDEiLCJjb3VudHJ5X2lkIjoiQ00wMTgzIiwiY2VudGVyX2FkZHJlc3MiOiJOU1IgSG9zcGl0YWwsIFdhcmFuZ2FsLCBUZWxhbmdhbmEgLEh5ZGVyYWJhZCIsImFjY291bnRpbmdfY29tcGFueV9uYW1lIjoiIiwiaG9zcGl0YWxfY2VudGVyX3NlcnZpY2VfcmVnX25vIjoiMzZBQU1DQTU1MTlQMVoyIiwiY2VudGVyX2NvbnRhY3RfcGhvbmUiOiIiLCJjcmVhdGVkX3RpbWVzdGFtcCI6IjIwMjQtMTItMjBUMTk6MjI6MjkuNTc4WiIsInVwZGF0ZWRfdGltZXN0YW1wIjoiMjAyNC0xMi0yMFQxOToyMjoyOS41NzhaIiwicmVnaW9uX2lkIjozLCJoZWFsdGhfYXV0aG9yaXR5IjoiRGVmYXVsdCIsImRocG9fZmFjaWxpdHlfdXNlcl9pZCI6bnVsbCwiZGhwb19mYWNpbGl0eV9wYXNzd29yZCI6bnVsbCwic2hhZmFmaXlhX3VzZXJfaWQiOm51bGwsInNoYWZhZml5YV9wYXNzd29yZCI6bnVsbCwic2hhZmFmaXlhX3BibV9hY3RpdmUiOiJOIiwic2hhZmFmaXlhX3ByZWF1dGhfdXNlcl9pZCI6bnVsbCwic2hhZmFmaXlhX3ByZWF1dGhfcGFzc3dvcmQiOm51bGwsInNoYWZhZml5YV9wcmVhdXRoX2FjdGl2ZSI6Ik4iLCJzaGFmYWZpeWFfcGJtX3Rlc3RfbWVtYmVyX2lkIjpudWxsLCJzaGFmYWZpeWFfcGJtX3Rlc3RfcHJvdmlkZXJfaWQiOm51bGwsInNoYWZhZml5YV9wcmVhdXRoX3Rlc3RfbWVtYmVyX2lkIjpudWxsLCJzaGFmYWZpeWFfcHJlYXV0aF90ZXN0X3Byb3ZpZGVyX2lkIjpudWxsLCJlY2xhaW1fYWN0aXZlIjoiTiIsInRpbl9udW1iZXIiOiIiLCJoYV91c2VybmFtZSI6bnVsbCwiaGFfcGFzc3dvcmQiOm51bGwsImdvbGl2ZV9kYXRlIjpudWxsLCJjZW50ZXJfdGltZXpvbmUiOiJBc2lhL0tvbGthdGEiLCJzdGFydF9vZl93ZWVrIjotMSwicmVwb3J0aW5nX21ldGEiOiIifV0sImlhdCI6MTc4MDEyMDk1MiwiZXhwIjoxNzgwMjA3MzUyfQ.aO-mHm9WgJrO21D9B3XL6KK6AwV4-tsSV9W3XaahED8";
  async createAnAdmission(data: any) {
    // this.headerToken = await this.getAuthToken(data?.facilityId);
    return axios.post(
      `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.Admission}`,
      data,
      // {
      //   headers: {
      //     Authorization: this.headerToken,
      //   },
      // }
    );
  }

  async getAdmissionStatus(uhid: string, facilityId?: string) {
    // this.headerToken = await this.getAuthToken(facilityId);

    return axios.get(
      `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.getAdmission}?mr_no=${uhid}`,
      // {
      //   headers: {
      //     Authorization: this.headerToken,
      //   },
      // }
    );
  }

  async getBedTypes(facilityId: any) {
    // this.headerToken = await this.getAuthToken(facilityId);
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.BedTypes}`,
      // params: {
      //   facilityId,
      // },
      // headers: {
      //   Authorization: this.headerToken,
      // },
    });
  }

  async getRatePlansByBedTypes(facilityCode: string, bedTypes: string) {
    // this.headerToken = await this.getAuthToken(facilityCode);
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.ratePlansByBedTypes}?bed_type=${bedTypes}&center_id=${facilityCode}`,
      // params: {
      //   facilityId,
      // },
      // headers: {
      //   Authorization: this.headerToken,
      // },
    });
  }

  async getWardsByBedTypes(facilityId: string, bedTypes: string) {
    // this.headerToken = await this.getAuthToken(facilityId);
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.wardsByBedTypes}/${bedTypes}`,
      // params: {
      //   facilityId,
      // },
      // headers: {
      //   Authorization: this.headerToken,
      // },
    });
  }

  async getWards(facilityId: string) {
    // this.headerToken = await this.getAuthToken(facilityId);
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.Wards}`,
      // params: {
      //   facilityId,
      // },
      // headers: {
      //   Authorization: this.headerToken,
      // },
    });
  }

  async getBedsByWard(facilityId: string, wardId: string, bedTypes: string) {
    // this.headerToken = await this.getAuthToken(facilityId);
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.BedsByWard}?wardNo=${wardId}&bedType=${bedTypes}`,
      // params: {
      //   facilityId,
      // },
      // headers: {
      //   Authorization: this.headerToken,
      // },
    });
  }
  getDepartments(facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.getDepartments}`,///${facilityId}  
    });
  }

  // async getAuthToken(facilityId: any) {
  //   const objToken: any = await axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.ipAdmissionConfig.url}/api/${this.ipAdmissionConfig.path.IpAdmission.authToken}`,
  //     data: {
  //       username: "ASH03280",
  //       password: "1245"
  //     },
  //   });
  //   // debugger;
  //   return `Bearer ${objToken?.data?.access_token}`;
  // }
}

const ipAdmissionService = new IPAdmissoin();
export default ipAdmissionService;