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

  ahllbilling() {
    const configObj = {
      url: " https://orders.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        ahllOrders: {
          // createOrder: "orders/ahll/paymentsV2",
          // getOrder: "orders/ahll/getPaymentsV2ByPaymentV2Id",
          // getOrderByorderId: "orders/ahll/getOrdersByOrderId",
          // getOrderByStatus: "orders/ahll/getPaymentsV2ByStatus",
          // getPDetailsByVisitId: "orders/ahll/getVisitsByVisitId",
          //createOrder: "orders/ahll/order",
          //getOrder: "orders/ahll/getOrder",
          //getOrderByorderId: "orders/ahll/getOrdersByOrderId",
          //getOrderByStatus: "orders/ahll/getOrdersByStatus",
          //getPDetailsByVisitId: "orders/ahll/getVisitsByVisitId",
          //comOrderCreate: "com/orders/create",
          //createReferenceId:"orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",
          //createPaymentsOrder: "orders/create",
          //updateMedexOrderByOrderId: "orders/ahll/updateMedexOrderByOrderId",
          //getSpecificOrderByMedexOrderId: "orders/medexorder",
          //updateTransactionInfoByOrderId:"orders/ahll/updateTransactionInfoByOrderId",

          createOrder: "orders/create",
          updateOrder: "orders/update",
          getOrder: "orders/list",

          getOrderByorderId: "orders/order",
          getOrderByStatus: "orders/getOrdersByStatus",

          getPDetailsByVisitId: "orders/getVisitsByVisitId",
          comOrderCreate: "com/orders/create",
          createReferenceId:
            "orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",

          createPaymentsOrder: "orders/createPayment",
          updateMedexOrderByOrderId: "orders/updateMedexOrderByOrderId",
          getSpecificOrderByMedexOrderId: "orders/medexorder",
          updateTransactionInfoByOrderId:
            "orders/updateTransactionInfoByOrderId",
        },
      },
    };

    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        // configObj.url = "https://0c6e-183-82-1-143.ngrok.io";
        configObj.url = "https://orders.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://payments.play.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://payments.play.medeintegra.dev";
        break;
      case "prod":
        configObj.url = "https://payments.play.medeintegra.dev";
        break;
    }
    return configObj;
  }

  payments() {
    const configObj = {
      url: " https://payments.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        payments: {
          comOrderCreate: "com/orders/create",
          createReferenceId:
            "orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",
          createPaymentsOrder: "orders/create",
          updateMedexOrderByOrderId: "orders/updateMedexOrderByOrderId",
          getSpecificOrderByMedexOrderId: "orders/medexorder",
          updateTransactionInfoByOrderId:
            "orders/updateTransactionInfoByOrderId",
        },
      },
    };

    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://payments.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://payments.play.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://payments.play.medeintegra.dev";
        break;
      case "prod":
        configObj.url = "https://payments.play.medeintegra.dev";
        break;
    }
    return configObj;
  }

  razorPayGateway() {
    const configObj = {
      url: "https://payments.play.medeintegra.app",
    };

    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://payments.play.medeintegra.app";
        break;
      case "test":
        configObj.url = "https://payments.play.medeintegra.app";
        break;
      case "demo":
        configObj.url = "https://payments.play.medeintegra.app";
        break;
      case "prod":
        configObj.url = "https://payments.play.medeintegra.app";
        break;
    }
    return configObj;
  }
}

const configService = new CONFIG();
export default configService;
