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
        users: {
          addUser: "users/add",
          updateUser: "users/update",
          //searchUserByPhoneNumber: "users/search",(using below one for search mobileno(20220421))
          // searchUserByPhoneNumber: "users/search/phone",
          searchUserByPhoneNumber: "prism/users/search",
          getUserByUhid: "users/prism/user/get",
          pushToPrism: "prism/users/push",
        },
        facilities: {
          addOrUpdateFacility: "facilities/add",
          getFacilities: "facilities",
          getFacilityDetails: "facilities",
          getFacilityByFacilityId: "facilities/get",
          getEmployers: "employers",
        },
        corporate: {
          getcorporates: "employers",
          getcorporate: "employers",
          addcorporate: "employers/add",
          updatecorporate: "employers/add",
          //deletecorporate: "",
          getFacilityByFacilityId: "facilities/get",
        },
        preferences: {
          getPreferences: "preferences",
          getPreferenceByPreferenceType: "preferences/preferenceType/",
          ahllAppScopes: "preferences/preferenceType/AHLL_APP_SCOPES",
          preferenceRegestrationFee: "preferences/preferenceType/USER_REGISTRATION_FEE",
        },
        discount: {
          getDiscountPlanInfo: "discount/plans/",
        },
        ahllEmployer: {
          sponsorAgreements: "sponsor/agreements",
          PackagesByAgreementId: "sponsor/agreements",
          createEmployer: "employer-agreements/create",
          getEmployers: "employer-agreements/list",
          getEmployerByAgrementid: "employer-agreements/agreement",
          updateEmployerByAgrementId: "employer-agreements/update",
          deleteEmployerAgrementById: "employer-agreements/delete",
          getEmployerSettings: "employer-agreements/employer",
          getEmployerByEmployerId: "employer-agreements/employer",
          createPackage: "employer-agreements/create/package",
          getPackages: "employer-agreements/getpackages",
          getPackageById: "employer-agreements/getpackageByPackageId",
          packageByText: "employer-agreements/package",
          listGroups: "taxGroups/list",
          getTaxDetailsByTaxGroupId: "taxGroups/list",
        },
        searchloc: {
          searchlocName: "masters/postal_locations/search",
        },
        getMedexUser: "users/get",
        getuserid: {
          getappuserid: "users/get/appuser",
        },
        sku: {
          skuByTextWithRateCard: "ratecards/skus/search",
          allRateCardSkus: "ratecards",
          skuGroup: "ratecards/skuGroups",
          skuSubGroup: "ratecards/skuSubGroups",
          getAllRateCard: "preferences/preferenceType/RATE_CARDS",
          skulist: "skus",
          skucreate: "skus/create",
          skuview: "skus/sku",
          skuByText: "skus/search",
          skuByGroupAndSubGroup: "skus/searchSkuByFilters",
          getSkuServiceGroupFilter: "sku/groups",
          getSkuServiceSubGroupFilter: "sku/subGroups",
        },
        consultation: {
          rateCardByPreference: "preferences/preferenceType/CONSULTATION_RATE_CARDS",
          searchDoctorByText: "consultation/ratecards/doctors/search",
        },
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
          createFulfillment: "fulfillments/create",
          fulfillmentUpdate: "fulfillments",
          fulfillmentTrack: "fulfillments/get",
          getFulfillmentsStatusCounts: "fulfillments/statusCounts",
          itemUpdate: "fulfillments",
          fulfillmentByOrderId: "fulfillments/order",
          addDoctorToFulfillment: "fulfillments",
        },
        referrals: {
          listReferrals: "referrals/list",
          createReferral: "referrals/create",
          updateReferral: "referrals/update",
          viewReferral: "referrals/referral",
          deleteReferral: "referrals/delete",
        },
        ahllOrders: {
          createOrder: "orders/create",
          updateOrder: "orders/update",
          getOrder: "orders/list",
          getOrderByorderId: "orders/order",
          getOrderByStatus: "orders/getOrdersByStatus",
          getOrderByDiscountStatus: "orders/getPendingDiscountOrders",
          getPDetailsByVisitId: "orders/getVisitsByVisitId",
          comOrderCreate: "com/orders/create",
          createReferenceId: "orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",
          createPaymentsOrder: "orders/createPayment",
          updateMedexOrderByOrderId: "orders/updateMedexOrderByOrderId",
          getSpecificOrderByMedexOrderId: "orders/medexorder",
          updateTransactionInfoByOrderId: "orders/updateTransactionInfoByOrderId",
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
          updateOrderCancellationApproval: "approvals/updateOrderApproval",
        },
        ahllCash: {
          createCashAcknowledgements: "cashacknowledgement/createAcknowledgements",
          getCashAcknowledgements: "cashacknowledgement/getAcknowledgements",
          getAcknowledgementsBydayTocurrent: "cashacknowledgement/getAcknowledgementsBydayTocurrent",
        },
        ahllEmployer: {
          createCreditNote: "credit-notes/create",
          crditNoteList: "credit-notes/list",
          getCreditNoteByCrditNoteId: "credit-notes/creditnote",
          getCreditNoteByPatientId: "credit-notes/creditnoteBypatientId",
          creditnoteByOrderId: "credit-notes/creditnoteByOrderId",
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
          createDiscountPlan: "discounts/createDiscountPlan",
          getAllDiscountPlans: "discounts/allDiscountsPlan",
          discountPlanByPlanId: "discounts/discountPlanId",
          updateDiscountPlanByPlanId: "discounts/updateDiscountPlan",
          getActiveDiscountPlans: "discounts/activeDiscountPlans",
          deleteDisccountPlan: "discounts/deleteDiscountPlan",
          createDoctorTariff: "doctorTariffs/createDoctorTariff",
          getAllDoctorTariff: "doctorTariffs/getAllDoctorTariff",
          doctorTariffByDoctorTariffId: "doctorTariffs/doctorTariffId",
          getDoctorTariffBySearchText: "doctorTariffs/getDoctorTariffBySearchText",
          updateDoctorTariffByDoctorTariffId: "doctorTariffs/updateDoctorTariffByDoctorTariffId",
          deleteDoctorTariffByDoctorTariffId: "doctorTariffs/deleteDoctorTariffByDoctorTariffId",

          createDoctorTariffPlan: "doctorTariffPlan/createDoctorTariffPlan",
          getAllDoctorTariffPlan: "doctorTariffPlan/getAllDoctorTariffPlan",
          getDoctorTariffPlanById: "doctorTariffPlan/doctorTariffPlanById",
          getActiveTariffPlan: "doctorTariffPlan/getActiveDoctorTariffPlan",
          updateDoctorTariffPlanById: "doctorTariffPlan/updateDoctorTariffPlanById",
          deleteDoctorTariffPlanById: "doctorTariffPlan/deleteDoctorTariffPlanById",
          getVisitType: "doctorTariffPlan/visitType",
          updateInvoice:"invoices/updateInvoice/order"
          
        },
        ahllfacility: {
          getFacilityRateCardList: "facility/list",
          createFacilityRatecards: "facility/create",
          updateFacilityRatecards: "facility/update",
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
        },
        ahllItems: {
          getRateCard: "rateCard/list",
          createRateCard: "rateCard/create",
          getRateCardByFilter: "rateCard/getRateCardByFilter",
          updateRateCard: "rateCard/update",
          searchRateCardItemByText: "ratecard/searchRateCardItemsByText",
          getRateCardList: "rateCard/list",

          getSku: "skus/list",
          getSkuServiceGroup: "skus/getServiceGroupFilter",
          getSkuServiceSubGroup: "skus/serviceGroup",
          getRateCardServiceGroupFilter: "rateCard/getRateCardServiceGroupFilter",
          getServiceSubGroupByFilter: "rateCard/getServiceSubGroupByFilter",
        },
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        // configObj.url = "http://localhost:3002";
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
        exchangeToken: "ahll/token/exchange",
        upload: {
          uploadBlob: "blob/upload",
        },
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
  print() {
    const configObj = {
      url: "https:ahll.play.medeintegra.app",
      path: {
        exchangeToken: "ahll/token/exchange",
        print: {
          cashPdf: "print",
        },
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https:ahll.play.medeintegra.app";
        break;
      case "test":
        configObj.url = "https:ahll.play.medeintegra.app";
        break;
      case "demo":
        configObj.url = "https:ahll.play.medeintegra.app";
        break;
      case "prod":
        configObj.url = "https:ahll.play.medeintegra.app";
        break;
    }
    return configObj;
  }

  doctorapp() {
    const configObj = {
      url: "https://appointments.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        appointments: {
          directappointment: "appointments/create",
          appointmentslist: "appointments/list",
        },
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://appointments.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://appointments.test.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://appointments.demo.medeintegra.dev";
        break;
      case "prod":
        configObj.url = "https://appointments.medeintegra.dev";
        break;
    }
    return configObj;
  }

  opordersapp() {
    const configObj = {
      url: "https://orders.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        oporders: {
          placeneworder: "/orders/ahll/paymentsV2",
          getordersbypatient: "orders/getOrdersByPatientId",
          patientnewvisit: "orders/visits",
        },
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://orders.play.medeintegra.dev";
        // configObj.url = "http://localhost:3002";
        break;
      case "test":
        configObj.url = "https://payments.test.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://payments.demo.medeintegra.dev";
        break;
      case "prod":
        configObj.url = "https://payments.medeintegra.dev";
        break;
    }
    return configObj;
  }

  content() {
    const configObj = {
      url: "https://content.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        searchdoc: {
          searchdocName: "Item/ahll/itemSearch",
        },
        ahllItems: {
          getItemService: "Item/ahll/getItemService",
          createItemService: "Item/ahll/createItemService",
          getItemServiceById: "Item/ahll/getItemServiceByItemId",
          createItem: "Item/ahll/createItem",
          getItem: "Item/ahll/getItem",
          SearchItem: "Item/ahll/itemSearch",
          itemsByFacility: "ahll/itemsByFacility",
          createServiceType: "content/servicetype",
          getServiceType: "content/servicetype",
          getDoctors: "content/doctors",
          getDiagnostics: "content/diagnostics",
        },
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://content.play.medeintegra.dev";
        break;
      case "test":
        configObj.url = "https://content.test.medeintegra.dev";
        break;
      case "demo":
        configObj.url = "https://content.demo.medeintegra.dev";
        break;
      case "prod":
        configObj.url = "https://content.play.medeintegra.dev";
        break;
    }
    return configObj;
  }

  // searchbydoctor() {

  // }

  sendSmsToUser() {
    const configObj = {
      url: "https://communication.play.medeintegra.dev",

      path: {
        exchangeToken: "ahll/token/exchange",
        sms: {
          sendsms: "sms/send",
        },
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
  sendEmailToUser() {
    const configObj = {
      url: "https://communication.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        email: {
          sendemail: "send/email",
        },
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

  prismUHIDApi() {
    const configObj = {
      url: "https://oradata.phrdemo.com/api/phr/v1",
      path: {
        exchangeToken: "ahll/token/exchange",
        prism: {
          prismdata: "patientbase/create",
        },
      },
    };
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        configObj.url = "https://oradata.phrdemo.com/api/phr/v1";
        break;
      case "test":
        configObj.url = "https://oradata.phrdemo.com/api/phr/v1";
        break;
      case "demo":
        configObj.url = "https://oradata.phrdemo.com/api/phr/v1";
        break;
      case "prod":
        configObj.url = "https://oradata.phrdemo.com/api/phr/v1";
        break;
    }
    return configObj;
  }

  SearchmobilenumByPrisam() {
    const configObj = {
      url: "https://ora.phrdemo.com",
      path: {
        //exchangeToken: "ahll/token/exchange",
        search: {
          searchPhoneNumberByPrisam: "data/getregisterdusers",
        },
      },
    };

    return configObj;
  }

  getUsersRegisterAppUrl() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        return "https://users.play.medeintegra.app/user/new";
      case "test":
        return "https://users.test.medeintegra.app/user/new";
      case "demo":
        return "https://users.demo.medeintegra.app/user/new";
      case "prod":
        return "https://users.medeintegra.app/user/new";
    }
  }

  payments() {
    const configObj: any = {
      path: {
        exchangeToken: "ahll/token/exchange",
        payments: {
          paymentCheckoutCreate: "checkout/create",
          createReferenceId: "orders/ahll/UpdateOrderIdWithCOMReferrenceIdByFilter",
          // createPaymentsOrder: "orders/create",
          updateMedexOrderByOrderId: "orders/updateMedexOrderByOrderId",
          checkoutByCheckoutId: "orders/checkoutByCheckoutId",
          //checkoutByOrderId",
          updateTransactionInfoByOrderId: "orders/updateTransactionInfoByOrderId",
          updateCheckout: "checkout/updateCheckout",
        },
      },
    };

    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "local":
        configObj.url = "http://localhost:3001";
        break;
      case "play":
        //configObj.url = "http://localhost:3001";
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

  razorPayGateway() {
    const configObj: any = {};

    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "local":
        configObj.url = "http://localhost:4200";
        break;
      case "play":
        // configObj.url = "http://localhost:4200";
        configObj.url = "https://checkout.play.medeintegra.app";
        break;
      case "test":
        configObj.url = "https://checkout.play.medeintegra.app";
        break;
      case "demo":
        configObj.url = "https://ahll.demo.hng.one/app/checkout";
        break;
      case "prod":
        configObj.url = "https://checkout.play.medeintegra.app";
        break;
    }
    return configObj;
  }
}

const configService = new CONFIG();
export default configService;
