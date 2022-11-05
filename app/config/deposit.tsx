class CONFIG {
  constructor() { }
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

  // depositService() {
  //   const configObj = {

  //      url: "https://orders.play.medeintegra.dev",

  //      //url: "http://localhost:3002",

  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllEmployer: {
  //         createDeposit: "deposits/createDeposit",
  //         allDeposits: "deposits/allDeposits",
  //         depositsByDepositId: "deposits/depositId",
  //         depositsByPhoneNumber: "deposits/getDepositByPhoneNumber",
  //         updateTransactionInfoByDepositId:
  //           "deposits/updateTransactionInfoByDepositId",
  //         depositToOrder: "deposits/depositToOrder",
  //         depositHistoryByDepositId: "deposits/depositHistoryByDepositId",
  //         update: "deposits/update",
  //         getDepositsByStatus: "deposits/getDepositByStatus",
  //         successCallBackByCheckoutId:"deposit-webhook/successCallBackByCheckoutId"
  //         // getDeposistsByStatus: "https://7782-2409-4070-2cc8-20f9-3901-5616-28ae-15dc.in.ngrok.io/deposits/getOrdersByStatus"
  //       },
  //     },
  //   };
  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "local":
  //       configObj.url = "http://localhost:3002";

  //       break;
  //     case "play":
  //        //configObj.url = "http://localhost:3002";
  //       configObj.url = "https://orders.play.medeintegra.dev";
  //       break;
  //     case "test":
  //       configObj.url = "https://orders.play.medeintegra.dev";
  //       break;
  //     case "demo":
  //       configObj.url = "https://orders.play.medeintegra.dev";
  //       break;
  //     case "prod":
  //       configObj.url = "https://orders.play.medeintegra.dev";
  //       break;
  //   }
  //   return configObj;
  
  // }
}


const depositService = new CONFIG();
export default depositService;
