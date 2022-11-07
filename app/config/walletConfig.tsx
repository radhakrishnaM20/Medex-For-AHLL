
class CONFIG {
  constructor() { }

  // wallet() {
  //   const configObj: any = {
  //     path: {
  //       walletApi: {
  //         createWallet: 'wallet/create',
  //         getAllWallets: 'wallet/allwallets',
  //         getWalletByOrderId: 'wallet',
  //         getWalletByWalletId: 'wallet',
  //         updatewalletByOrderId: 'wallet',
  //         createWalletHistory: 'wallet-history',
  //         getAllWalletHistory: 'wallet-history/history',
  //         refundwallet: 'refundwallet/refundwalletnew',
  //         getWalletByPhone: 'wallet/getWalletByPhoneNumber',
  //         getWalletHistoryByNumber: 'wallet/getWalletHistoryByNumber',
  //         walletCreditWebhook: 'webhook/wallet-credit/create',
  //         successCallBackWebHook: 'webhook/wallet-credit/successCallBackByCheckoutId'
  //       }
  //     }
  //   };
  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "local":
  //       configObj.url = "http://localhost:3002";
  //       break;
  //     case "play":
  //       configObj.url = "https://orders.play.medeintegra.dev";
  //       // configObj.url = "http://localhost:3002";
  //       break;
  //     case "test":
  //       configObj.url = "https://payments.play.medeintegra.dev";
  //       break;
  //     case "demo":
  //       configObj.url = "https://payments.play.medeintegra.dev";
  //       break;
  //     case "prod":
  //       configObj.url = "https://payments.play.medeintegra.dev";
  //       break;
  //   }
  //   return configObj;
  // }
}
const configService = new CONFIG();
export default configService;