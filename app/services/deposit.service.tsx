import axios from "axios";
import depositService from "../config/index";
import { HTTP_METHODS } from "../constants";
import depositToOrder from "../pages/Deposits/depositToOrder";
class DepositService {
  ordersConfig = depositService.orders();

  constructor() { }

  getAllDeposits() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.allDeposits}`,
    });
  }

  getDepositsByDepositId(depositId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositsByDepositId}/${depositId}`,
    });

  }
  getDepositsByPhoneNumber(phoneNumber: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositsByPhoneNumber}/${phoneNumber}`,
    });

  }

  createDeposit(depositdata: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.createDeposit}`,
      data: depositdata,
    });
  }

  updateTransactionInfoByDepositId(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.updateTransactionInfoByDepositId}`,
      data,
    });
  }

  depositToOrder(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositToOrder}`,
      data,

    });
  }
  
  depositHistoryByDepositId(depositid: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositHistoryByDepositId}/${depositid}`,
    });

  }

  update(depositId: any, data: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.update}/${depositId}`,
      data,
    });
  }

  getDepositsByStatus(status: any, facilityId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.getDepositsByStatus}/${status}?facilityId=${facilityId}`,

      // url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.getDepositsByStatus}/${status}`,
    });

  }
  successCallback() {
    return `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.successCallBackByCheckoutId}`
  }
}

const depositservice = new DepositService();
export default depositservice;
