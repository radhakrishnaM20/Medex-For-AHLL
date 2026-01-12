import axios from "axios";

import configService from "../config";
import { HTTP_METHODS } from "../constants";

class PharmacyUsersService {
  #ordersConfig;
  #usersConfig;
  #scmConfig;
  constructor() {
    this.#usersConfig = configService.iam();
    this.#ordersConfig = configService.orders();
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

  async searchProductsInFacility(payload: {
    facility: string;
    search: string;
    type?: string;
  }): Promise<any> {
    try {
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.#ordersConfig.url}/${
          this.#ordersConfig.path.pharmacyOrders.scmItemByItemId
        }/${payload.search}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }

  async searchProductsByName(payload: {
    facility: string;
    search: string;
  }): Promise<any> {
    try {
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.#ordersConfig.url}/${
          this.#ordersConfig.path.pharmacyOrders.scmItemSearchByItemName
        }/${payload.search}`,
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
        url: `${this.#ordersConfig.url}/${
          this.#ordersConfig.path.pharmacyOrders.scmAvailableQty
        }`,
        data: payload,
      });
      return result?.data?.available_quantity;
    } catch (error: any) {
      console.error(error);
    }
  }

  async consumeQtyForItem(payload: any): Promise<any> {
    try {
      const result = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#ordersConfig.url}/${
          this.#ordersConfig.path.pharmacyOrders.scmConsumeQty
        }`,
        data: payload,
      });
      if (result.status === 200) {
        return result.data;
      }
      return false;
    } catch (error: any) {
      console.error(error);
      throw new Error("Failed to Consume the Qty", error);
    }
  }

  async returnQtyForItem(payload: any) {
    try {
      const result: any = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#ordersConfig.url}/${
          this.#ordersConfig.path.pharmacyOrders.scmReturnQty
        }`,
        data: payload,
      });
      // debugger;
      if (result.status === 200) {
        return true;
      }
      return false;
    } catch (error: any) {
      console.error(error);
      throw new Error("Failed to Return the Qty", error);
    }
  }

  async searchUserByMobileNumber(data: string): Promise<any> {
    try {
      if (/^(?=.*[A-Za-z]).+$/.test(data)) {
        const result = await axios({
          method: HTTP_METHODS.GET,
          url: `${this.#usersConfig.url}/${
            this.#usersConfig.path.pharmacyUsers.getUsers
          }?prismUHID=${data}`,
        });
        return result.data === "" ? [] : result.data;
      } else {
        const result = await axios({
          method: HTTP_METHODS.GET,
          url: `${this.#usersConfig.url}/${
            this.#usersConfig.path.pharmacyUsers.getUsers
          }?phoneNumber=${encodeURIComponent(data)}`,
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
