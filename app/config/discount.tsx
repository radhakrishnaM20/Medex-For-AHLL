class CONFIG {
  constructor() {}
  getAudience() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        return "https://play.medeintegra.dev";
      case "test":
        return "https://test.medeintegra.dev";
      case "demo":
        return "https://demo.medeintegra.dev";
      case "prod":
        return "https://medeintegra.dev";
    }
  }

  discountService() {
    const configObj = {
       url:"https://orders.play.medeintegra.dev",
      //   url:"https://a513-183-82-123-63.in.ngrok.io",
      // url: "https://orders.play.medeintegra.dev",
      // url: "https://orders.play.medeintegra.dev",
      // url: "http://localhost:3002",

      path: {
        exchangeToken: "ahll/token/exchange",
        ahllEmployer: {
          createDiscountPlan: "discounts/createDiscountPlan",
          getAllDiscountPlans: "discounts/allDiscountsPlan",
          discountPlanByPlanId: "discounts/discountPlanId",
          updateDiscountPlanByPlanId: "discounts/updateDiscountPlan",
          getActiveDiscountPlans: "discounts/activeDiscountPlans",
          deleteDisccountPlan:"discounts/deleteDiscountPlan"
        },
      },
    };
    this.getAudience();
    return configObj;
  }
}
const discountService = new CONFIG();
export default discountService;
