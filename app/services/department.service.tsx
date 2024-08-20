import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
import * as fs from 'fs';

class DEPARTMENT {
  departmentConfig = configService.iamMaster();
  constructor() { }

  getDepartmentsByClinetId(clientId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.departmentConfig.url}/${this.departmentConfig.path.departmentsList.list}?clientId:${clientId}`
    });
  }
}

const department = new DEPARTMENT();
export default department;