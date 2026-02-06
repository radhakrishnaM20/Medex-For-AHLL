import axios from "axios";

import configService from "../config";
import { HTTP_METHODS } from "../constants";
import { GetPharmacyOrdersPayload, PharmacyOrdersObject } from "../types";

class PharmacyOrdersService {
  #usersConfig;
  constructor() {
    this.#usersConfig = configService.orders();
  }

  // get order based on id or orders based on search
  async getOrders(payload: GetPharmacyOrdersPayload): Promise<any> {
    try {
      const {
        limit,
        search,
        skip,
        orderType,
        dates,
        orderId,
        authToken,
        billType,
      } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();

      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      if (search) params.append("search", search);
      if (skip) params.append("skip", skip);
      if (orderType) params.append("orderType", orderType);
      if (billType) params.append("billType", billType);
      if (dates) params.append("dates", dates);
      if (orderId) params.append("orderId", orderId);

      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      let result: any = {};
      if (authToken) {
        result = await axios({
          method: HTTP_METHODS.GET,
          headers: { Authorization: `Bearer ${authToken}` },
          url: `${this.#usersConfig.url}/${
            this.#usersConfig.path.pharmacyOrders.getOrders
          }${queryString}`,
        });
      } else {
        result = await axios({
          method: HTTP_METHODS.GET,
          url: `${this.#usersConfig.url}/${
            this.#usersConfig.path.pharmacyOrders.getOrders
          }${queryString}`,
        });
      }
      return result.data;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }

  // get EMR-leads
  async getEMRLeads(payload: any): Promise<any[]> {
    try {
      const { limit, skip, status, dates, leadId } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();

      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      // if (search) params.append("search", search);
      if (skip) params.append("skip", skip);
      if (status) params.append("leadStatus", status);
      if (dates) params.append("dates", dates);
      if (leadId) params.append("leadId", leadId);

      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      let result: any = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.getEMRLeads
        }${queryString}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      return [];
    }
  }

  // update EMR-leads
  async updateEMRLead(payload: any): Promise<any> {
    try {
      const { leadId, orderId } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();

      if (leadId) params.append("lead", leadId);
      if (orderId) params.append("order", orderId);

      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      let result: any = await axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.getEMRLeads
        }${queryString}`,
      });
      return result;
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }

  // get customer due orders list
  async getCustomerDueOrders(mobile: string, type: string) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.getDueOrders
        }/${mobile}/${type}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error);
    }
  }

  // get customer order statistics
  async getCustomerOrderStatistics(mobile: string) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.getStatistics
        }/${mobile}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error);
    }
  }

  // success callback for checkout
  successCallback() {
    return `${this.#usersConfig.url}/${
      this.#usersConfig.path.pharmacyOrderWebhook.checkoutWebhook
    }`;
  }

  // create order
  async createOrder(payload: PharmacyOrdersObject) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.createOrder
        }`,
        data: payload,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error("Failed top Create Order");
      return error;
    }
  }

  // create credit-bill
  async createCreditBillOrder(orderId: string) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.createCreditBill
        }/${orderId}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error("Failed to Create Credit Bill order");
      return error;
    }
  }

  // update order based on orderId
  async updateOrder(payload: any, orderId: string) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.updateOrder
        }/${orderId}`,
        data: payload,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error("Failed to update Order");
    }
  }

  // update credit-bill
  async updateCreditBillOrder(payload: any, orderId: string) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.updateCreditBill
        }/${orderId}`,
        data: payload,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error("Failed to update Credit Bill");
      return error;
    }
  }

  // get pharmacy-leads
  async getPharmacyLeads() {
    try {
    } catch (error: any) {
      console.error(error);
      throw new Error(error);
    }
  }

  async cancelOrder(payload: any) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.cancelOrder
        }`,
        data: payload,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error);
    }
  }

  async convertLeadToOrder(payload: any) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.convertToLead
        }`,
        data: payload,
      });
      return result.data;
    } catch (error: any) {
      console.error(error.message);
      throw new Error(error.message);
    }
  }

  async updateLeadStatus(orderId: string, payload: any) {
    try {
      let result: any = await axios({
        method: HTTP_METHODS.POST,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrders.updateLead
        }/${orderId}`,
        data: payload,
      });
      return result.data;
    } catch (error: any) {
      console.error(error.message);
      throw new Error(error.message);
    }
  }

  async getMissedTransactions(checkoutId: any, facilityId: any) {
    try {
      await axios({
        method: HTTP_METHODS.GET,
        url: `${this.#usersConfig.url}/${
          this.#usersConfig.path.pharmacyOrderWebhook.checkoutWebhook
        }/${checkoutId}/${facilityId}`,
      });
    } catch (error: any) {
      console.error(error.message);
      throw new Error(error.message);
    }
  }
}

export default PharmacyOrdersService;
