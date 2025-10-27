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
      console.error(error);
      return error;
    }
  }

  async getAllProductsInFacility(facilityId: string): Promise<any> {
    try {
      const result = await axios({ method: HTTP_METHODS.POST,
        url: `${this.#scmConfig.url}/${this.#scmConfig.path.pharmacy_item_by_location}`,
        data: { "care_center_id": facilityId },
        headers: {
          Authorization: "Token ahll_scm@2024",
        },
      });
      return result.data?.items_data;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  };

  async searchProductsInFacility(payload: { facility: string; search: string; type?: string;}): Promise<any> {
    try {
      const result = await axios({ method: HTTP_METHODS.POST,
        url: `${this.#scmConfig.url}/${this.#scmConfig.path.pharmacy_item_search_by_location}`,
        data: {
          "care_center_id": payload.facility,
          "itemId": payload.search
        },
        headers: {
          Authorization: "Token ahll_scm@2024",
        },
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  };

  async searchProductsByName(payload: { facility: string; search: string;}): Promise<any> {
    try {
      const result = await axios({ method: HTTP_METHODS.POST,
        url: `${this.#scmConfig.url}/${this.#scmConfig.path.get_item_masters_by_loc_search_by_name}`,
        data: {
          "care_center_id": payload.facility,
          "item_name": payload.search
        },
        headers: {
          Authorization: "Token ahll_scm@2024",
        },
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }

  async getAvailableQtyForABatchInItem(payload: any) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#scmConfig.url}/${this.#scmConfig.path.pharmacy_available_item_quantity}`,
        data: payload,
        headers: {
          Authorization: "Token ahll_scm@2024"
        }
      });
      return result?.data?.available_quantity;
    } catch (error: any) {
      console.error(error);
    }
  };

  async consumeQtyForItem(payload: any): Promise<any> {
    try {
      const result = await axios({ method: HTTP_METHODS.POST,
        url: `${this.#scmConfig.url}/${this.#scmConfig.path.pharmacy_item_consumption}`,
        data: payload,
        headers: {
          Authorization: "Token ahll_scm@2024",
        }
       });
       if (result.status === 200) {
         return result.data;
       } 
       return false;
    } catch (error: any) {
      console.error(error);
      throw new Error('Failed to Consume the Qty',error);
    }
  };

  async returnQtyForItem(payload: any) {
    try {
      const result: any = await axios({ method: HTTP_METHODS.POST,
        url: `${this.#scmConfig.url}/${this.#scmConfig.path.pharmacy_item_return}`,
        data: payload,
        headers: {
          Authorization: "Token ahll_scm@2024"
        }
       });
       if (result.status === 200) {
         return true;
       }
       return false;
    } catch (error: any) {
      console.error(error);
      throw new Error( 'Failed to Return the Qty',error);
    }
  }

  async searchUserByMobileNumber(data: string): Promise<any> {
    try {
      if (/^(?=.*[A-Za-z]).+$/.test(data)) {
        const result = await axios({ method: HTTP_METHODS.GET,
          url: `${this.#usersConfig.url}/${this.#usersConfig.path.pharmacyUsers.getUsers}?prismUHID=${data}`,
        });
        return result.data === "" ? [] : result.data;
      } else {
        const result = await axios({ method: HTTP_METHODS.GET,
          url: `${this.#usersConfig.url}/${this.#usersConfig.path.pharmacyUsers.getUsers}?phoneNumber=${encodeURIComponent(data)}`,
        });
        return result.data === "" ? [] : result.data;
      }
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }
}

export default PharmacyUsersService;
