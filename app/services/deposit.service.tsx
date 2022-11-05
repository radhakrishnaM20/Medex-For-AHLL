import axios from "axios";
import depositService from "../config/index";
import { HTTP_METHODS } from "../constants";
import depositToOrder from "../pages/Deposits/depositToOrder";
class DepositService {
  depositConfig = depositService.orders();

  constructor() {}

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.depositConfig.url}/${this.depositConfig.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  getAllDeposits() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.allDeposits}`,
    });
  }

  getDepositsByDepositId(depositId:any){
    return axios({
        method: HTTP_METHODS.GET,
        url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.depositsByDepositId}/${depositId}`,
    });

  }
  getDepositsByPhoneNumber(phoneNumber:any){
    return axios({
        method: HTTP_METHODS.GET,
        url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.depositsByPhoneNumber}/${phoneNumber}`,
    });

  }
  
  createDeposit(depositdata: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.createDeposit}`,
      data: depositdata,
    });
  }

  updateTransactionInfoByDepositId(data: any) {
    return axios({
        method: HTTP_METHODS.POST,
        url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.updateTransactionInfoByDepositId}`,
        data,
    });
}

  depositToOrder(data : any){
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.depositToOrder}`,
      data,

    });

}
depositHistoryByDepositId(depositid:any){
  return axios({
      method: HTTP_METHODS.GET,
      url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.depositHistoryByDepositId}/${depositid}`,
  });

}

update(depositId: any, data: any) {
  return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.update}/${depositId}`,
      data,
  });
}

getDepositsByStatus(status: any, facilityId: any){
  return axios({
    method: HTTP_METHODS.GET,
    url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.getDepositsByStatus}/${status}?facilityId=${facilityId}`,

    // url: `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.getDepositsByStatus}/${status}`,
});

}
successCallback(){
  return `${this.depositConfig.url}/${this.depositConfig.path.ahllEmployer.successCallBackByCheckoutId}`


}
}



const depositservice = new DepositService();
export default depositservice;
