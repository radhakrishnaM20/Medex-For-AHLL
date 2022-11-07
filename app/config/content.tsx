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

  // itemservice() {
  //   const configObj = {
  //     url: "https://content.play.medeintegra.dev",
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllItems: {
  //         getItemService: "Item/ahll/getItemService",
  //         createItemService: "Item/ahll/createItemService",
  //         getItemServiceById: "Item/ahll/getItemServiceByItemId",
  //       },
  //     },
  //   };
  //   this.getAudience();
  //   return configObj;
  // }

  // ratecard() {
  //   const configObj = {
  //     // url: "https://content.play.medeintegra.dev",
  //     url: "https://orders.play.medeintegra.dev",
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllItems: {
  //         getRateCard: "rateCard/list",
  //         createRateCard: "rateCard/create",
  //         getRateCardByFilter: "rateCard/getRateCardByFilter",
  //         updateRateCard: "rateCard/update",
  //         searchRateCardItemByText: "ratecard/searchRateCardItemsByText",
  //         getRateCardList: "rateCard/list",

  //         getSku: "skus/list",
  //         getSkuServiceGroup: "skus/getServiceGroupFilter",
  //         getSkuServiceSubGroup: "skus/serviceGroup",
  //         getRateCardServiceGroupFilter:
  //           "rateCard/getRateCardServiceGroupFilter",
  //         getServiceSubGroupByFilter: "rateCard/getServiceSubGroupByFilter",
           
  //       },
  //     },
  //   };
  //   this.getAudience();
  //   return configObj;
  // }

  // itemmaster() {
  //   const configObj = {
  //     url: "https://content.play.medeintegra.dev",
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllItems: {
  //         createItem: "Item/ahll/createItem",
  //         getItem: "Item/ahll/getItem",
  //         SearchItem: "Item/ahll/itemSearch",
  //         itemsByFacility: "ahll/itemsByFacility",
  //       },
  //     },
  //   };
  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "play":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //     case "test":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //     case "demo":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //     case "prod":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //   }
  //   return configObj;
  // }

  // serviceType() {
  //   const configObj = {
  //     url: "https://content.play.medeintegra.dev",
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllItems: {
  //         createServiceType: "content/servicetype",
  //         getServiceType: "content/servicetype",
  //         getDoctors: "content/doctors",
  //         getDiagnostics: "content/diagnostics",
  //       },
  //     },
  //   };
  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "play":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //     case "test":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //     case "demo":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //     case "prod":
  //       configObj.url = "https://content.play.medeintegra.dev";
  //       break;
  //   }
  //   return configObj;
  // }
}

const configService = new CONFIG();
export default configService;
