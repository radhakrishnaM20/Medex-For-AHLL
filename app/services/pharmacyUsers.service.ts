import axios from "axios";

import configService from "../config";
import { HTTP_METHODS } from "../constants";

class PharmacyUsersService {
  #usersConfig;
  #scmConfig;
  constructor() {
    this.#usersConfig = configService.iam();
    this.#scmConfig = configService.scmApi();
  }

  async addNewUser(data: any): Promise<any> {
    try {
      const result = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyUsers.addUser
        }`,
        data,
      });
      return result.data;
    } catch (error: any) {
      console.log(error);
      return error;
    }
  }

  async getAllProductsInFacility(): Promise<any> {
    try {
      const result = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#scmConfig.url}/get_item_masters_by_location/13/`,
        headers: {
          Authorization: "Token ahll_scm@2024",
        },
      });
      return result.data?.items_data;
    } catch (error: any) {
      console.log(error);
      return error;
    }
  }

  async searchProductsInFacility(payload: {
    facility: string;
    search: string;
    type: string;
  }): Promise<any> {
    try {
      if (payload.type === "batch") {
        const result = await axios({
          method: HTTP_METHODS.POST,
          url: `${this.#scmConfig.url}/get_item_masters_by_loc_batchno/13/${
            payload.search
          }`,
          headers: {
            Authorization: "Token ahll_scm@2024",
          },
        });
        return result.data;
      } else {
        const result = await axios({
          method: HTTP_METHODS.POST,
          url: `${this.#scmConfig.url}/get_item_masters_by_loc_search/13/${
            payload.search
          }`,
          headers: {
            Authorization: "Token ahll_scm@2024",
          },
        });
        return result.data;
      }
    } catch (error: any) {
      console.log(error);
      return error;
    }
  }

  async searchUserByMobileNumber(data: string): Promise<any> {
    try {
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyUsers.getUsers
        }?phoneNumber=${data}`,
      });
      return result.data === "" ? [] : result.data;
    } catch (error: any) {
      console.log(error);
      return error;
    }
  }
}

export default PharmacyUsersService;
