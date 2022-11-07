import axios from "axios";
import discountService from "../config/index";
import { HTTP_METHODS } from "../constants";

class DiscountService {
  discountConfig = discountService.orders();
  constructor() {}

  // getExchangeToken(auth0IdToken: string) {
  //   return axios({
  //     method: HTTP_METHODS.POST,
  //     url: `${this.discountConfig.url}/${this.discountConfig.path.exchangeToken}`,
  //     data: {
  //       auth0IdToken,
  //     },
  //     headers: {
  //       Authorization: `None`,
  //     },
  //   });
  // }

  createDiscountPlan(discountData: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.discountConfig.url}/${this.discountConfig.path.ahllEmployer.createDiscountPlan}`,
      data: discountData,
    });
  }

  getAllDiscountPlan() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.discountConfig.url}/${this.discountConfig.path.ahllEmployer.getAllDiscountPlans}`,
    });
  }

  getActiveDiscountPlans() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.discountConfig.url}/${this.discountConfig.path.ahllEmployer.getActiveDiscountPlans}`,
    });
  }

  getDiscountPlanByPlanId(planId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.discountConfig.url}/${this.discountConfig.path.ahllEmployer.discountPlanByPlanId}/${planId}`,
    });
  }

  updateDiscountPlanByPlanId(discountData: any, planId: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.discountConfig.url}/${this.discountConfig.path.ahllEmployer.updateDiscountPlanByPlanId}/${planId}`,
      data: discountData,
    });
  }

  deleteDiscountPlan(planId:any,dscountData:any){
    return axios({
      method:HTTP_METHODS.DELETE,
      url:`${this.discountConfig.url}/${this.discountConfig.path.ahllEmployer.deleteDisccountPlan}/${planId}`,
      data:dscountData
    })
  }
}

const discountsService = new DiscountService();
export default discountsService;
