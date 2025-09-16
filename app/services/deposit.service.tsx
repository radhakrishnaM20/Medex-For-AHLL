import axios from "axios";
import depositService from "../config/index";
import { HTTP_METHODS } from "../constants";
import moment from "moment";

class DepositService {
  ordersConfig = depositService.orders();

  constructor() { }

  getAllDeposits(facilityId:any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.allDeposits}?facilityId=${facilityId}`,
    });
  }

  async getAllDepositsList(queryParams: any) {
    try {
      const { from, to, search, status, limit, skip } = queryParams;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (search) params.append('search', search);
      if (status) params.append('status', status);
      if (limit) params.append("limit", limit);
      if (skip) params.append("skip", skip);
      if (from) params.append("from", moment(from).unix());
      if (to) params.append("to", moment(to).unix());
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.allDepositsList}${queryString}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
    }
  }

  getDepositsByDepositId(depositId: any,authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositsByDepositId}/${depositId}`,
      headers,
    });

  }
  getDepositsByPhoneNumber(UHID: any,facilityId:any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositsByPhoneNumber}/UHID=${UHID}?facilityId=${facilityId}`,
    });
  }
  getDepositHistoryByUhid(depositId: any){
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositHistoryByUhid}?depositId=${depositId}`
    });
  }
  
  // getDepositList(UHID: any,facilityId:any) {
  //   return axios({
  //     method: HTTP_METHODS.GET,
  //     url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.getDepositList}?UHID=${UHID}&facilityId=${facilityId}`,
  //   });
  // }
  getDepositList(params ={}) {
    // console.log(params,"medexUID-params");
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.allDeposits}`,
      params
    });
  }

  getDepositListForFDE(params ={}) {
    // console.log(params,"medexUID-params");
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.getDepositList}`,
      params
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
  cashRestrictByDepositId(depositid: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.cashRestrictByDepositId}/${depositid}`,
    });

  }
  async updateDepositReceiptUrl(depositId:string,depositReceiptUrl:any){
    return await axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.updateDepositReceiptUrl}/${depositId}`,
      data : {depositReceiptUrl}
    });
  }
  async getDepositByVisitId(visitId: number,depositId:string){
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.depositByVisitId}/${visitId}?depositId=${depositId}`,
    });

  }
  async getDepositHistories(facilityId: any, from: any, to:any,userBy?:any){
    if(userBy){
      return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.getDepositHistories}?facilityId=${facilityId}&from=${from}&to=${to}&userBy=${userBy}&transactionType=credit`,
      });
    }else{
      return axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.getDepositHistories}?facilityId=${facilityId}&from=${from}&to=${to}&transactionType=credit`,
      });
    }
   
  }
  async updateReferralInfo(depositId: string, data: any){
      return await axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.updateReferralInfo}/${depositId}`,
        data
      });
  }
  updateCheckoutIdByDepositId(depositId: any, checkoutId: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.updateCheckoutIdByDepositId}/${depositId}?checkoutId=${checkoutId}`
    })
  }
  updateTransactionKey(depositId: any,authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.deposits.updateTransactionKey}/${depositId}`,
      headers,
    });

  }
}


const depositservice = new DepositService();
export default depositservice;
