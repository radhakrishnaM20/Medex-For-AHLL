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
  
    // taxGroupService() {
    //   const configObj = {
    //     // url:"https://orders.play.medeintegra.dev",
    //     //url: "https://orders.play.medeintegra.dev",
    //     url:"https://iam.play.medeintegra.dev",
    //     path: {
    //       exchangeToken: "ahll/token/exchange",
    //       ahllEmployer: {
    //         getTaxDetailsByTaxGroupId: "taxGroups/list",
     
    //       },
    //     },
    //   };
    //   this.getAudience();
    //   return configObj;
    // }
  }
  const taxGroupService = new CONFIG();
  export default taxGroupService;
  