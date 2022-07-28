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
  
    depositService() {
      const configObj = {
        // url:"https://orders.play.medeintegra.dev",
       // url:"https://2956-103-102-87-133.in.ngrok.io",
        url: "https://orders.play.medeintegra.dev",
        path: {
          exchangeToken: "ahll/token/exchange",
          ahllEmployer: {
            createDeposit: "deposits/createDeposit",
            allDeposits: "deposits/allDeposits",
            depositsByDepositId: "deposits/depositId",
            depositsByPhoneNumber: "deposits/getDepositByPhoneNumber",
            updateTransactionInfoByDepositId:
            "deposits/updateTransactionInfoByDepositId",
          },
        },
      };
      this.getAudience();
      return configObj;
    }
  }
  const depositService = new CONFIG();
  export default depositService;
  