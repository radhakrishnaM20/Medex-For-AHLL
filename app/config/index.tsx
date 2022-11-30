class CONFIG {
  constructor() {}

  getAudience() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        return "https://play.medeintegra.dev";
      case "test":
        return "https://test.medeintegra.dev";
      case "demo":
        return "https://play.medeintegra.dev";
      case "prod":
        return "https://medeintegra.dev";
    }
  }
  
  getAuth0Connection() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        return "MEDEX-PLAY-DB";
      case "test":
        return "MEDEX-TEST-AHLL";
      case "demo":
        return "MEDEX-DEMO-AHLL";
      case "prod":
        return "MEDEX-AHLL";
    }
  }

  getEmrStudioUrl() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
        case "play":
            return "https://play.emr.studio";
        case "test":
            return "https://test.emr.studio";
        case "demo":
            return "https://demo.emr.studio";
        case "prod":
            return "https://emr.studio";
    }
  }

  getAHLLUrl() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
        case "play":
            return "https://ahll.play.medeintegra.app";
        case "test":
            return "https://ahll.test.medeintegra.app";
        case "demo":
            return "https://ahll.demo.medeintegra.app";
        case "prod":
            return "https://ahll.medeintegra.app";
    }
  }

  getCheckoutAppUrl() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "local":
        return  "http://localhost:4200";
      case "play":
        return "https://checkout.play.medeintegra.app";
      case "test":
        return"https://checkout.play.medeintegra.app";
      case "demo":
        return "https://ahll.demo.hng.one/app/checkout";
      case "prod":
        return "https://checkout.play.medeintegra.app";
    }
  }

  getScmUrl() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
        case "play":
            return "https://rise.hng.co.in/SupplyChainManagement/indentlanding";
        case "test":
            return "https://scm.test.medeintegra.app";
        case "demo":
            return "https://scm.demo.medeintegra.app";
        case "prod":
            return "https://scm.medeintegra.app";
    }
  }

  iam() {
    const configObj = {
      url: "http://localhost:2020",
      path: {
        exchangeToken: "ahll/token/exchange",
        preferences: {
          getPreferences: "preferences",
          getPreferenceByPreferenceType: "preferences/preferenceType/"
        },
        users: {
          addUser: "users/add",
          getUserByMedexUID: "users/get",
          getUserByAppUserId: "users/get/appuser",
          searchUserByPhoneNumber: "prism/users/search",
          getUserByUhid: "users/prism/user/get",
          pushToPrism: "prism/users/push",
        },
        employers: {
          getEmployers: "employers",
          getAgreements: "sponsor/agreements",
          getPackagesByAgreementId: "sponsor/agreements",
        },
        discounts: {
          getDiscountPlanInfo: "discount/plans/"
        },
        ratecards: {
          skuByTextWithRateCard: "ratecards/skus/search",
          allRateCardSkus: "ratecards",
          skuGroup: "ratecards/skuGroups",
          skuSubGroup: "ratecards/skuSubGroups",
        },
        sku: {
          skulist: "skus",
          skuview: "skus/sku",
          skuByText: "skus/search",
          getSkuServiceGroupFilter: "sku/groups",
          getSkuServiceSubGroupFilter: "sku/subGroups",
        },
        consultationRatecards: {
          searchDoctorByText: "consultation/ratecards/doctors/search",
        },
        taxGroups: {
          listTaxGroups: "taxGroups/list"
        }
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://iam.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://iam.test.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://iam.demo.medeintegra.dev";
        break;
      case "prod":
        configObj.url = "https://iam.medeintegra.dev";
        break;
    }
    return configObj;
  }

  orders() {
    const configObj = {
      // url: "http://localhost:3002",
      url: " https://orders.play.medeintegra.dev",
      path: {
        fulfillments: {
          listFulfillments: "fulfillments/list",
          fulfillmentUpdate: "fulfillments",
          fulfillmentTrack: "fulfillments/get",
          getFulfillmentsStatusCounts: "fulfillments/statusCounts",
          itemUpdate: "fulfillments",
          fulfillmentByOrderId: "fulfillments/order",
          addDoctorToFulfillment: "fulfillments",
        },
        referrals: {
          listReferrals: "referrals/list"
        },
        orders: {
          createOrder: "orders/create",
          updateOrder: "orders/update",
          getOrder: "orders/list",
          getInvoiceByinvoiceId: "invoices/order",
          getOrderByorderId: "orders/order",
          getOrderByStatus: "orders/getOrdersByStatus",
          getOrderByDiscountStatus: "orders/getPendingDiscountOrders",
          getPDetailsByVisitId: "orders/getVisitsByVisitId",
          updateCheckoutIdByOrderId: "orders/updateCheckoutIdByOrderId",
          ordersWebhook: "ordersWebhook/successCallBackByCheckoutId",
          updateTransactionInfoBycheckoutId: "orders/updateTransactionInfoByCheckoutId",
          emiApprovalByOrderId: "orders/emiAprovalByOrderId",
          createLineItemsForCancellation: "LineItems-Cancellation/create",
          updateCancelledLineItems: "LineItems-Cancellation/updateLineItem",
          getCancelledLineItem: "LineItems-Cancellation/getLineItem",
          deleteLineItem: "LineItems-Cancellation/deleteLineItem",
          updateConsultion: "orders/updateOrderConsultation",
          getOrdersByDateAndFacility: "orders/todayList",
          getVisitType: "doctorTariffPlan/visitType",
          updateInvoice:"invoices/updateInvoice/order",
          getordersbypatient: "orders/getOrdersByPatientId",
          patientnewvisit: "orders/visits",
        },
        cashAcknowledgements: {
          createCashAcknowledgements: "cashacknowledgement/createAcknowledgements",
          getCashAcknowledgements: "cashacknowledgement/getAcknowledgements",
          getAcknowledgementsBydayTocurrent: "cashacknowledgement/getAcknowledgementsBydayTocurrent",
        },
        creditNote: {
          createCreditNote: "credit-notes/create",
          crditNoteList: "credit-notes/list",
          getCreditNoteByCrditNoteId: "credit-notes/creditnote",
          getCreditNoteByPatientId: "credit-notes/creditnoteBypatientId",
          creditnoteByOrderId: "credit-notes/creditnoteByOrderId"
        },
        deposits: {
          createDeposit: "deposits/createDeposit",
          allDeposits: "deposits/allDeposits",
          depositsByDepositId: "deposits/depositId",
          depositsByPhoneNumber: "deposits/getDepositByPhoneNumber",
          updateTransactionInfoByDepositId: "deposits/updateTransactionInfoByDepositId",
          depositToOrder: "deposits/depositToOrder",
          depositHistoryByDepositId: "deposits/depositHistoryByDepositId",
          update: "deposits/update",
          getDepositsByStatus: "deposits/getDepositByStatus",
          successCallBackByCheckoutId: "deposit-webhook/successCallBackByCheckoutId",
        },
        walletApi: {
          createWallet: "wallet/create",
          getAllWallets: "wallet/allwallets",
          getWalletByOrderId: "wallet",
          getWalletByWalletId: "wallet",
          updatewalletByOrderId: "wallet",
          createWalletHistory: "wallet-history",
          getAllWalletHistory: "wallet-history/history",
          refundwallet: "refundwallet/refundwalletnew",
          getWalletByPhone: "wallet/getWalletByPhoneNumber",
          getWalletHistoryByNumber: "wallet/getWalletHistoryByNumber",
          walletCreditWebhook: "webhook/wallet-credit/create",
          successCallBackWebHook: "webhook/wallet-credit/successCallBackByCheckoutId",
        }
      }
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://orders.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://orders.test.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://ahll.demo.hng.one/api/orders";
        break;
      case "prod":
        configObj.url = "https://orders.medeintegra.dev";
        break;
    }
    return configObj;
  }

  blob() {
    const configObj = {
      url: "https://blob.play.medeintegra.dev",
      path: {
        uploadBlob: "blob/upload",
        linkToPdf: "reports/linkToPdf"
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://blob.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://blob.test.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://ahll.demo.hng.one/api/blob";
        break;
      case "prod":
        configObj.url = "https://blob.medeintegra.dev";
        break;
    }
    return configObj;
  }

  communicationConfig() {
    const configObj = {
      url: "https://communication.play.medeintegra.dev",

      path: {
        sendsms: "sms/send/template",
        sendemail: "send/email",
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://communication.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://communication.test.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://communication.demo.medeintegra.dev";
        break;
      case "prod":
        configObj.url = "https://communication.prod.medeintegra.dev";
        break;
    }
    return configObj;
  }

  checkoutApi() {
    const configObj: any = {
      path: {
        payments: {
          paymentCheckoutCreate: "checkout/create",
          checkoutByCheckoutId: "orders/checkoutByCheckoutId",
          updateCheckout: "checkout/updateCheckout",
        },
      },
    };

    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "local":
        configObj.url = "http://localhost:3001";
        break;
      case "play":
        configObj.url = "https://checkout.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://checkout.play.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://ahll.demo.hng.one/api/checkout";
        break;
      case "prod":
        configObj.url = "https://checkout.play.medeintegra.dev";
        break;
    }
    return configObj;
  }
}

const configService = new CONFIG();
export default configService;
