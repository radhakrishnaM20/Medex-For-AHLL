// import emiApproval from "../pages/billing/emiApproval";

class CONFIG {
  constructor() {}

  // ahllbilling() {
  //   const configObj: any = {
  //     // url: " https://orders.play.medeintegra.dev",
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllOrders: {
  //         // createOrder: "orders/ahll/paymentsV2",
  //         // getOrder: "orders/ahll/getPaymentsV2ByPaymentV2Id",
  //         //getOrderByorderId: "orders/ahll/getOrdersByOrderId",
  //         //getOrderByStatus: "orders/ahll/getPaymentsV2ByStatus",
  //         //getPDetailsByVisitId: "orders/ahll/getVisitsByVisitId",
  //         //createOrder: "orders/ahll/order",
  //         //getOrder: "orders/ahll/getOrder",
  //         //getOrderByorderId: "orders/ahll/getOrdersByOrderId",
  //         //getOrderByStatus: "orders/ahll/getOrdersByStatus",
  //         //getPDetailsByVisitId: "orders/ahll/getVisitsByVisitId",
  //         //comOrderCreate: "com/orders/create",
  //         //createReferenceId:"orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",
  //         //createPaymentsOrder: "orders/create",
  //         //updateMedexOrderByOrderId: "orders/ahll/updateMedexOrderByOrderId",
  //         //getSpecificOrderByMedexOrderId: "orders/medexorder",
  //         //updateTransactionInfoByOrderId:"orders/ahll/updateTransactionInfoByOrderId",

  //         createOrder: "orders/create",
  //         updateOrder: "orders/update",
  //         getOrder: "orders/list",

  //         getOrderByorderId: "orders/order",
  //         getOrderByStatus: "orders/getOrdersByStatus",
  //         getOrderByDiscountStatus: "orders/getPendingDiscountOrders",

  //         getPDetailsByVisitId: "orders/getVisitsByVisitId",
  //         comOrderCreate: "com/orders/create",
  //         createReferenceId:
  //           "orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",

  //         createPaymentsOrder: "orders/createPayment",
  //         updateMedexOrderByOrderId: "orders/updateMedexOrderByOrderId",
  //         getSpecificOrderByMedexOrderId: "orders/medexorder",
  //         updateTransactionInfoByOrderId:
  //           "orders/updateTransactionInfoByOrderId",
  //         updateCheckoutIdByOrderId: "orders/updateCheckoutIdByOrderId",
  //         ordersWebhook: "ordersWebhook/successCallBackByCheckoutId",
  //         updateTransactionInfoBycheckoutId:
  //           "orders/updateTransactionInfoByCheckoutId",
  //         emiApprovalByOrderId: "orders/emiAprovalByOrderId",

  //         createLineItemsForCancellation: "LineItems-Cancellation/create",
  //         updateCancelledLineItems: "LineItems-Cancellation/updateLineItem",
  //         getCancelledLineItem: "LineItems-Cancellation/getLineItem",
  //         deleteLineItem: "LineItems-Cancellation/deleteLineItem",
  //         updateConsultion: "orders/updateOrderConsultation",
  //         getOrdersByDateAndFacility: "orders/todayList",
  //       },
  //     },
  //   };

  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "local":
  //       configObj.url = "http://localhost:3002";

  //       break;
  //     case "play":
  //       // configObj.url = "http://localhost:3002";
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

  // payments() {
  //   const configObj: any = {
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       payments: {
  //         paymentCheckoutCreate: "checkout/create",
  //         createReferenceId:
  //           "orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",
  //         // createPaymentsOrder: "orders/create",
  //         updateMedexOrderByOrderId: "orders/updateMedexOrderByOrderId",
  //         checkoutByCheckoutId: "orders/checkoutByCheckoutId",
  //         //checkoutByOrderId",
  //         updateTransactionInfoByOrderId:
  //           "orders/updateTransactionInfoByOrderId",
  //         updateCheckout: "checkout/updateCheckout",
  //       },
  //     },
  //   };

  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "local":
  //       configObj.url = "http://localhost:3001";
  //       break;
  //     case "play":
  //        //configObj.url = "http://localhost:3001";
  //       configObj.url = "https://checkout.play.medeintegra.dev";
  //       break;
  //     case "test":
  //       configObj.url = "https://checkout.play.medeintegra.dev";
  //       break;
  //     case "demo":
  //       configObj.url = "https://checkout.play.medeintegra.dev";
  //       break;
  //     case "prod":
  //       configObj.url = "https://checkout.play.medeintegra.dev";
  //       break;
  //   }
  //   return configObj;
  // }

  // razorPayGateway() {
  //   const configObj: any = {};

  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "local":
  //       configObj.url = "http://localhost:4200";
  //       break;
  //     case "play":
  //       // configObj.url = "http://localhost:4200";
  //       configObj.url = "https://checkout.play.medeintegra.app";
  //       break;
  //     case "test":
  //       configObj.url = "https://checkout.play.medeintegra.app";
  //       break;
  //     case "demo":
  //       configObj.url = "https://checkout.play.medeintegra.app";
  //       break;
  //     case "prod":
  //       configObj.url = "https://checkout.play.medeintegra.app";
  //       break;
  //   }
  //   return configObj;
  // }
}

const configService = new CONFIG();
export default configService;
