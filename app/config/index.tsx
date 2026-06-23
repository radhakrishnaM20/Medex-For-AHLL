class CONFIG {
  constructor() { }

  getAudience() {
    return process.env.NEXT_PUBLIC_MEDEX_AUDIENCE;
  }

  getAuth0Connection() {
    return process.env.NEXT_PUBLIC_AUTH0_CONNECTION;
  }

  getEmrStudioUrl() {
    return process.env.NEXT_PUBLIC_EMR_APP_URI;
  }
  getCareConsoleEmrUrl() {
    return process.env.NEXT_PUBLIC_CARECONSOLE_EMR_APP_URI;
  }
  getDentalEmrUrl() {
    return process.env.NEXT_PUBLIC_DENTAL_EMR_URI;
  }
  getEmrStrapiUrl() {
    return process.env.NEXT_PUBLIC_EMR_STRAPI_APP_URI;
  }

  getEmrResourceInfo() {
    return process.env.NEXT_PUBLIC_EMR_RESOURCE_API_URI
  }

  getTemporalInfo() {
    return process.env.NEXT_PUBLIC_TEMPORAL_SERVER_ADDRESS
  }

  getAHLLUrl() {
    return process.env.NEXT_PUBLIC_AUTH0_ORIGIN;
  }

  getCheckoutAppUrl() {
    return process.env.NEXT_PUBLIC_CHECKOUT_APP_URI;
  }

  getScmUrl() {
    return process.env.NEXT_PUBLIC_SCM_URI;
  }
  getIamUrl() {
    return process.env.NEXT_PUBLIC_IAM_URI;
  }

  getReportsSchema() {
    return process.env.NEXT_PUBLIC_REPORTS_SCHEMA;
  }
  getIPModuleUrl() {
    return process.env.NEXT_PUBLIC_IP;
  }
  routingToIPModule(){
    return process.env.NEXT_PUBLIC_APP_IP
  }

  iamMaster() {
    return {
      url: process.env.NEXT_PUBLIC_MEDEX_IAM_MASTERS,
      // url: "http://localhost:3006",
      path: {
        employers: {
          getEmployers: "employers",
          getEmployersByName: "employers/name",
          getAgreements: "sponsor/agreements",
          getPackagesByAgreementId: "sponsor/agreements",
          employers: "employers",
          getAgreemntsByEmployerId: "sponsor/agreements/getAgreemntsByEmployerId",
          getPackagesByAgreementIdAndPackages: "sponsor/agreements/getPackagesByAgreement",
        },
        discounts: {
          getDiscountPlanInfo: "discount/plans/",
          getPharmacyDiscountPlans: "discount/plans/pharmacy"
        },

        ratecards: {
          skuByTextWithRateCard: "ratecards/skus/search",
          allRateCardSkus: "ratecards",
          skuGroup: "ratecards/skuGroups",
          skuSubGroup: "ratecards/skuSubGroups",
        },
        referrals: {
          listReferrals: "referrals",
          addReferral: "referrals/add"
        },

        sku: {
          skulist: "skus",
          skuview: "skus/sku",
          skuByText: "skus/search",
          getSkuServiceGroupFilter: "sku/groups",
          getSkuServiceSubGroupFilter: "sku/subGroups",
          registartionFee: 'skus/displayId'
        },
        approvals: {
          getApprovalList: "approval/list",
        },
        rateCardApprovals: {
          getApprovalRateCardList: "approval/pendingApprovalList",
          rateCardApprove: "approval/updateApprovalByApprovalId",
          approvalListByApprovalId: "approval/approvalListByApprovalId",
          getModifiedSkusRateCard: "ratecards"
        },
        consultationRatecards: {
          searchDoctorByText: "consultation/ratecards/doctors/search",
          getConsultationDetails: "consultation/ratecards/getDoctorDetails/doctorRateCardId"
        },
        taxGroups: {
          listTaxGroups: "taxGroups/list"
        },
        addresses: {
          postal_locations: "masters/postal_locations/search"
        },
        salutations: {
          salutation_titles: "salutations"
        },
        approvingAuthorities: {
          approvingAuthorityList: "approval/hierarchy/list"
        },
        DiscountApprovalAuthorities: {
          approvingAuthorityList: "admin/approval/hierarchy/facilities"
        },
        specialities: {
          specialities: "specialities"
        },
        departmentsList: {
          list: "departments"
        },
        reportTemplates: {
          getAllReportCategory: "admin/reports/templates/list",
          getReportByTemplateId: "reports/templates/getReport",
          getReportByTypeOfReports: "reports/templates/reportTemplatesIds"
        },
        sampleTypes: {
          getAllSampleTypes: "sample/types"
        }
      },
    };
  }

  iam() {
    return {
      url: process.env.NEXT_PUBLIC_MEDEX_IAM,
      // url: "http://localhost:3005",
      path: {
        exchangeToken: "ahll/token/exchange",
        preferences: {
          getPreferences: "preferences",
          getPreferenceByPreferenceType: "preferences/preferenceType",
          addPreferences: 'preferences/add',

          // getReportTypeList:'reports/templates/reportTemplatesIds'

        },
        facilities: {
          getFacilities: "facilities",
          getFacility: "facilities/get"
        },
        users: {
          addUser: "users/add",
          getUsers: "users/getUsers",
          getUsersForReport: "users/getUsers",
          getUserByMedexUID: "users/get",
          getUserByAppUserId: "users/get/appuser",
          searchUserByPhoneNumber: "prism/users/search",
          getUserByUhid: "users/prism/user/get",
          pushToPrism: "prism/users/push",
          family: "users/family/tags/add",
          getFamilyMember: "users/family/tags"

        },
        pharmacyUsers: {
          addUser: "pharmacyusers/add",
          getUsers: "pharmacyusers"
        },
        familyTags: {
          tagsAdd: "tags/add",
          tags: "tags"
        },
        doctors: {
          getDoctors: "resources/facility",
          getAllDoctors: "resources/list"
        },
        resource: {
          updatePassword: "resources/update/password",
          getSignature: "resources/get",
          resetPassword: "resources/resetPassword"
        },
        announcements: {
          getAnnouncements: "announcement"
        }
        // #region
        // employers: {
        //   getEmployers: "employers",
        //   getAgreements: "sponsor/agreements",
        //   getPackagesByAgreementId: "sponsor/agreements",
        //   employers: "employers",
        // },
        // discounts: {
        //   getDiscountPlanInfo: "discount/plans/"
        // },
        // doctors: {
        //   getDoctors: "resources/facility"
        // },
        // ratecards: {
        //   skuByTextWithRateCard: "ratecards/skus/search",
        //   allRateCardSkus: "ratecards",
        //   skuGroup: "ratecards/skuGroups",
        //   skuSubGroup: "ratecards/skuSubGroups",
        // },
        // referrals: {
        //   listReferrals: "referrals"
        // },

        // sku: {
        //   skulist: "skus",
        //   skuview: "skus/sku",
        //   skuByText: "skus/search",
        //   getSkuServiceGroupFilter: "sku/groups",
        //   getSkuServiceSubGroupFilter: "sku/subGroups",
        // },
        // consultationRatecards: {
        //   searchDoctorByText: "consultation/ratecards/doctors/search",
        // },
        // taxGroups: {
        //   listTaxGroups: "taxGroups/list"
        // },
        // addresses: {
        //   postal_locations: "masters/postal_locations/search"
        // },
        // salutations: {
        //   salutation_titles: "salutations"
        // },
        // approvingAuthorities:{
        //   approvingAuthorityList: "approval/hierarchy/list"
        // },

        // specialities:{
        //   specialities: "specialities"
        // },
        // departmentsList: {
        //   list: "departments"
        // }
        // #endregion
      },
    };
  }

  emr() {
    return {
      url: process.env.NEXT_PUBLIC_EMR_RESOURCE_API_URI,
      path: {
        getEmrResourceInfo: "care-providers"
      }
    }
  }

  hasura() {
    return {
      url: process.env.NEXT_PUBLIC_HASURA_URI,
      path: {
        api: "v1/graphql"
      }
    }
  }
  orders() {
    return {
      url: process.env.NEXT_PUBLIC_ORDERS_URI,
      //  url: "http://localhost:3001",
      path: {
        auditLogs: {
          getAuditLogs: "audit-logs"
        },
        careConsole: {
          getToken: "care-console/token",
          updateFacility: "care-console/update-facility"
        },
        fulfillments: {
          listFulfillments: "fulfillments/list",
          fulfillmentUpdate: "fulfillments",
          fulfillmentTrack: "fulfillments/get",
          getFulfillmentsStatusCounts: "fulfillments/statusCounts",
          itemUpdate: "fulfillments",
          fulfillmentByOrderId: "fulfillments/order",
          addDoctorToFulfillment: "fulfillments",
          reportsWithHeader: "webhook/fulfillments/report/itdose/blob/upload",
          reportsPrint: "webhook/fulfillments/report/print"
        },
        leads: {
          createLead: 'leads/create',
          leadsList: "leads/list",
          getLead: "leads/get",
          leadsConvert: "leads",
          leadsWebhookStatus: "leadsWebhook/updateLeadStatus",
          convertCCLead: "leads/convertcclead"
        },
        orders: {
          createOrder: "orders/create",
          updateOrder: "orders/update",
          updatePaymentMode: "orders/updatepaymentmode",
          getOrder: "orders/list",
          getOrdersList: "orders/orders/get",
          getInvoiceByinvoiceId: "invoices/order",
          getOrderByorderId: "orders/order",
          getOrderByOrderBillId: "orders/getOrderByOrderBillId",
          regenerateInvoiceByOrderId: "orders/regenrateInvoice",
          getOrderByStatus: "orders/getOrdersByStatus",
          getOrderByDiscountStatus: "orders/getPendingDiscountOrders",
          getOrderByPostBillDiscountStatus: "orders/getOrderByPostBillDiscountStatus",
          getPDetailsByVisitId: "orders/getVisitsByVisitId",
          updateCheckoutIdByOrderId: "orders/updateCheckoutIdByOrderId",
          ordersWebhook: "ordersWebhook/successCallBackByCheckoutId",
          updateTransactionInfoBycheckoutId: "orders/updateTransactionInfoByCheckoutId",
          emiApprovalByOrderId: "orders/emiAprovalByOrderId",
          createLineItemsForCancellation: "LineItems-Cancellation/create",
          // updateCancelledLineItems: "LineItems-Cancellation/updateLineItem",
          getCancelledLineItem: "LineItems-Cancellation/getLineItem",
          // deleteLineItem: "LineItems-Cancellation/deleteLineItem",
          updateConsultion: "orders/updateOrderConsultation",
          getOrdersByDateAndFacility: "orders/todayList",
          getOrdersForBillReport: "orders/billReport",
          getVisitType: "doctorTariffPlan/visitType",
          updateInvoice: "invoices/updateInvoice/order",
          getordersbypatient: "orders/getOrdersByPatientId",
          patientnewvisit: "orders/visits",
          createOrderForValueTransfer: "orders/createOrderForValueTransfer",
          cashRestrictByPatientId: 'orders/cashRestrictByPatientId',
          updateOrderForPostBillReject: 'orders/updateOrderForPostBillReject',
          getReportFields: 'reportsDayBook/reportsDayBookCollection',
          getReportFieldsForServiceBook: 'reportsDayBook/serviceDayBookCollection',
          getUHIDfromSequenceNumber: 'sequence-numbers/generate',
          createUserByMedexUID: "orders/createUserByMedexUID",
          updateOrderInvoiceUrl: "orders/updateOrderInvoiceUrl",
          getOrderByVisitId: "orders/orderByVisitId",
          appointmentsList: "orders/cap-appointments/list",
          getCapAppointmentByAppointmentId: "orders/cap-appointments",
          getWorkFlowStatusByorderId: "orders",
          updateCareProvider: "orders",
          getEmrResourceInfo: "care-providers",
          bookanappointmentByFacility: "bookanappointment/appointmentDetailsByfacilityId",
          bookanappointment: "bookanappointment/createBookAnAppointment",
          gerenicDocumentUploaded: "orders/updateGenericDocument",
          getDailySummaryReport: "orders/getDailySummaryReport",
          updateOrderDetailsToCap: "orders",
          getSequenceNumberForSampleType: 'sequence-numbers/generateSampleType',
          updateCustomerInfoByCAPAppointmentId: "orders/updateCustomerInfoByCAPAppointmentId",
          getCAPAppointmentsAppUserDisplayId: "orders/capAppointmentsByAppUserId",
          orderCharts: 'orders/orderCharts',
          updateCancellationDaysByOrderId: "orders/updateOrderCancellationDays",
          updateReferralInfo: 'orders/updateReferralInfo',
          getOrderDetailsByBookAppointmentId: "orders/getOrderDetailsByBookAppointmentId",
          updateOrderRemarks: "orders/updateOrderRemarks",
          getCorporateDeposits: 'corporatedeposits/getCorporatedeposits',
          createCorporateDeposits: 'corporatedeposits/create',
          getCorporateOrdersSettle: 'orders/getCorporateOrdersSettle',
          saveCorporateOrdersSettle: 'orders/corporateOrdersSettle',
          getOrdersListCorporate: 'orders/list/corporate',
          getVisitIdBySequenceNumber: 'sequence-numbers/generate',
        },
        approvalHierarchy: {
          create: "approval-hierarchy/create",
          approvalLog: "approval-hierarchy/pendingApprovalListBySourceId",
          pendingApprovalsList: "approval-hierarchy/pendingApprovalList",
          updateApprovals: "approval-hierarchy/updateHierarchyByHierarchyId",
          isApproverAllowedToApprove: "approval-hierarchy/approverMailsCountForDiscretionaryDiscount",
          reset: "approval-hierarchy/resetOrderApprovalStatus",
          resetDeposit: "approval-hierarchy/resetDepositApprovalStatus",
          getCommanApprovalList: "approval-hierarchy/pendingApprovalList",
          approvalTrack: "approval-hierarchy/trackingApprovalListBySourceId"
        },
        cashAcknowledgements: {
          createCashAcknowledgements: "cashacknowledgement/createAcknowledgements",
          getCashAcknowledgements: "cashacknowledgement/getAcknowledgements",
          getAcknowledgementsBydayTocurrent: "cashacknowledgement/getAcknowledgementsBydayTocurrent",
          getCashAcknowlegementFilter: "cashacknowledgement/filterCashAcknowledgement",
          getOrdersByResourceId: "orders/ordersByResourceId",
          updateCashAcknowledgement: 'cashacknowledgement/updateCashAcknowledgement'
        },
        creditNote: {
          createCreditNote: "credit-notes/create",
          crditNoteList: "credit-notes/list",
          getCreditNoteByCrditNoteId: "credit-notes/creditnote",
          getCreditNoteByCreditNoteId: "credit-notes",
          getCreditNoteByPatientId: "credit-notes/creditnoteBypatientId",
          creditnoteByOrderId: "credit-notes/creditnoteByOrderId",
          updateAhllCreditNoteByCreditNoteId: "credit-notes/update",
          creditnoteByDepositId: "credit-notes/creditnoteByDepositId",
          getCreditNotesByResourceId: "credit-notes/getCreditNotesByResourceId"
        },
        deposits: {
          createDeposit: "deposits/createDeposit",
          allDeposits: "deposits/allDeposits",
          depositsByDepositId: "deposits/depositId",
          depositHistoryByUhid: "deposits/getDepositHistoryByUhid",
          depositByVisitId: "deposits/getDepositByVisitId",
          depositsByPhoneNumber: "deposits/getDepositByPhoneNumber",
          getDepositList: "deposits/getDepositList",
          updateTransactionInfoByDepositId: "deposits/updateTransactionInfoByDepositId",
          depositToOrder: "deposits/depositToOrder",
          depositHistoryByDepositId: "deposits/depositHistoryByDepositId",
          update: "deposits/update",
          getDepositsByStatus: "deposits/getDepositByStatus",
          successCallBackByCheckoutId: "deposit-webhook/successCallBackByCheckoutId",
          cashRestrictByDepositId: 'deposits/cashRestrictByDepositId',
          updateDepositReceiptUrl: "deposits/updateDepositReceiptUrl",
          getDepositHistories: "deposits/getDepositHistories",
          updateReferralInfo: 'deposits/updateReferralInfo',
          updateCheckoutIdByDepositId: "deposits/updateCheckoutIdByDepositId",
          updateTransactionKey: 'deposits/updateTransactionKey'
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

        patientDeposit: {
          createPatientDeposit: "patientDeposit/create",
          getPatientDepositByAppUserId: "patientDeposit/getPatientDepositByAppUserId",
          depositHistoryData: "patientDeposit/depositHistoryData",
          getAllPatientDeposits: "patientDeposit/allPatientDeposits",
          getPatientDepositByOrderId: "patientDeposit",
          getPatientDepositByPatientDepositId: "patientDeposit",
          updatePatientDepositByOrderId: "patientDeposit",
          updateHoldFunds: "patientDeposit/updateHoldFunds",

          createPatientDepositHistory: "patientDeposit-history",
          getAllPatientDepositHistory: "patientDeposit-history/history",
          getPatientDepositHistories: "patientDepsoit-history/getPatientDepositHistory",
          getPatientDepositHistoryByAppUserId: "patientDeposit/getPatientDepositHistoryByAppUserId",

          // refundPatientDeposit: "refundPatientDeposit/refundPatientDepositnew",
          PatientDepositCreditWebhook: "webhook/patientDeposit-credit/create",
          successCallBackWebHook: "webhook/patientDeposit-credit/successCallBackByCheckoutId",
          getPatientDepositByAppUserDisplayId: "patientDeposit/getPatientDepositByAppUserDisplayId",
        },
        reports: {
          getAllReports: 'reports/allReports',
          filterReports: 'reports/filterReports',
          createReports: 'reports/create',
          regenerateCustomerReportByFulfillmentDisplayId: 'reports/regenerateCustomerReportByFulfillmentDisplayId',
          getMissedSignOffReports: 'reports/getReportGenerationFailedDataByOrderBillNo'
        },
        corporateReports: {
          getCorporateReportList: "corporate-reports/getCorporateReports"
        },
        emails: {
          triggerApprovalEmail: "novu/mail/send"
        },
        labSamples: {
          labSampleCollection: "lab-Sample-Collection/list",
          labSampleId: "lab-sample-collection/sample",
          collectSample: "lab-sample-collection/collect-sample",
          transferSample: "lab-sample-collection/transfer-sample",
          update: "lab-sample-collection",
          cancelSample: "lab-sample-collection",
          updateSampleType: "lab-sample-collection",
          resendSamplesByBillNo: "lab-sample-collection/resendLanSamplesToITDose",
          getTestByTestId: "lab-sample-collection/testByTestId",
          generateBarCodeBySample: "lab-sample-collection/generateBarCodeBySample",
          listSampleDataWithTestAndDept: "lab-sample-collection/listSampleData",
          getLabTestByDepartment: "lab-sample-collection/getLabTestByDepartment",
          getLabDepartments: "lab-sample-collection/getLabDepartments",
          markOutSourceTests: "lab-sample-collection/markOutSourceTests",
        },
        discretionaryDiscount: {
          getTotalDiscountGiverForThisMonth: 'discretionaryDiscount/getDiscretionaryDiscountForThisMonth'
        },
        camp: {
          createCamp: 'camp/createCamp',
          getCampCollection: 'camp/getCampCollection',
          deleteCamp: "camp/deleteCamp",
          campByCampId: "camp/campDetailsByCampId",
          getAgreementsByCampId: "camp/agreementsByCampId"
        },
        specialityTemplates: {
          createTemplate: 'template/add',
          getTemplatesList: 'template/list',
          getTemplateByDept: 'template/list',
          getTemplateForTestMap: 'template/map/get/temlateForTest',
          assignTemplatesToTest: 'template/map/add',
          getTemplateAssignedToTest: 'template/map/get/temlateForTest',
          deleteTemplateAfterMapping: 'template/map/delete',
          // getTemplateAssignedToTest: 'template/map/get',
          getTemplateByTemplateId: 'Template/get',
          getAllTestsTemplates: 'template/map/list',
          deleteTemplate: 'template/map/remove',
          listByFacility: "template/listByFacility"
        },
        radiology: {
          transition: 'Radiology/transition',
          addRadiologyreport: 'Radiology/addRadiologyreport',
          radiologyTestByReportId: 'Radiology/radiologyTestByReportId',
          radiologyTests: 'Radiology/radiologyTests',
          nextEvents: 'Radiology/next-events',
          machineMetaInfo: 'Radiology/getMetaData',
          radiologyTestByFulfillmentId: 'Radiology/radiologyTestByfulfillmentDisplayId',
        },

        cardiology: {
          transition: 'Cardiology/transition',
          addCardiologyreport: 'Cardiology/addCardiologyreport',
          cardiologyTestByReportId: 'Cardiology/cardiologyTestByReportId',
          cardiologyTests: 'Cardiology/cardiologyTests',
          nextEvents: 'Cardiology/next-events',
          machineMetaInfo: 'Cardiology/getMetaData',
          cardiologyTestByFulfillmentId: 'Cardiology/cardiologyTestByfulfillmentDisplayId',
        },

        procedure: {
          transition: 'Procedure/transition',
          departmentList: 'Procedure/departments/list',
          addProcedurereport: 'Procedure/addProcedurereport',
          procedureTestByReportId: 'Procedure/procedureTestByReportId',
          procedureTests: 'Procedure/procedureTests',
          nextEvents: 'Procedure/next-events',
          machineMetaInfo: 'Procedure/getMetaData',
          procedureTestByFulfillmentId: 'Procedure/procedureTestByfulfillmentDisplayId',
        },

        invoice: {
          getInvoiceList: 'invoices/list'
        },
        reportCongif: {
          getReportsList: 'reports-config/list/reportsConfig',
          //addFavoriteList:'reports-config/add/favorite/report',
          addFavoriteList: 'reports/templates/fav/add',
          getFavoriteList: 'reports/templates/favListByReport'
        },
        emrResource: {
          getResourceFromEMR: 'emr/list?'
        },
        pharmacyOrders: {
          getOrders: "pharmacyorders",
          getEMRLeads: "pharmacyorders/leads",
          updateEMRleads: "pharmacyorders/leads",
          getDueOrders: "pharmacyorders/due",
          getStatistics: "pharmacyorders/statistics",
          createOrder: "pharmacyorders/create",
          updateOrder: "pharmacyorders/update",
          cancelOrder: "pharmacyorders/cancel",
          convertToLead: "pharmacyorders/convert-lead-to-order",
          updateLead: "pharmacyorders/update-lead-status",
          createCreditBill: "pharmacyorders/create/credit-bill",
          updateCreditBill: "pharmacyorders/update/credit-bill",
          scmItemByItemId: "pharmacyorders/scm-item",
          scmItemSearchByItemName: "pharmacyorders/scm-item/search",
          scmAvailableQty: "pharmacyorders/scm-item/available-qty",
          scmConsumeQty: "pharmacyorders/scm-item/consume-qty",
          scmReturnQty: "pharmacyorders/scm-item/return-qty",
        },
        pharmacyOrderWebhook: {
          checkoutWebhook: "pharmacyorders-webhook/checkout"
        },
        OpthalConsults: {
          getOpthalConsultationsData: "opthal-consultation/opthallist",
          getMedicalcertificatesData: "opthal-consultation/medicalCertlist"
        }
      }
    };
  }

  appointmentScheduler() {
    return {
      url: process.env.NEXT_PUBLIC_ORDERS_URI,
      path: {
        createAppointmentToken: "doctorAppScheduler/getAuthToken",
        getAvailableDoctorSlots: "doctorAppScheduler/getAvailableDoctorSlots",
        GetAllDoctorDetails: "doctorAppScheduler/getAllDoctors",
        GetAllHospitalDetails: "doctorAppScheduler/getAllHospitals",
        createBookAnAppointment: "bookanappointment/createBookAnAppointment",
        getBookAppointmentDetailsBybookAppointmentId: "bookanappointment/appointmentDetailsByfacilityId",
        getBookAppointmentBybookAppointmentId: "bookanappointment/appointmentDetailsByfacilityId",
        CancelAnAppointment: "bookanappointment/CancelAnAppointment",
        ResheculeAnAppointment: "bookanappointment/rescheduleAnAppointment",
        updateCustomerInfoByBookAppointmentId: "bookanappointment/updateCustomerInfoByBookAppointmentId",
        updateAppointmentStatusAfterOrder: "bookanappointment/updateAppointmentStatusByAppointmentId"
      }
    }
  }

  bookappointment() {
    return {
      url: process.env.NEXT_PUBLIC_ORDERS_URI,
      path: {
        createBookAnAppointment: "bookanappointment/createBookAnAppointment",
        getBookAppointmentDetailsBybookAppointmentId: "bookanappointment/appointmentDetailsByfacilityId",
        getBookAppointmentBybookAppointmentId: "bookanappointment/appointmentDetailsByfacilityId",
      }
    }
  }

  blob() {
    return {
      url: process.env.NEXT_PUBLIC_BLOB_URI,
      path: {
        uploadBlob: "blob/upload",
        linkToPdf: "reports/linkToPdf",
        urlToBlobLink: "reports/urlToBlobLink",
        deleteBlob: "files",
        shortLived: "blob/short-lived"

      },
    };
  }

  communicationConfig() {
    return {
      url: process.env.NEXT_PUBLIC_COMMUNICATION_URI,
      path: {
        sendsms: "sms/send/template",
        sendemail: "send/email",
      },
    };
  }

  checkoutApi() {
    return {
      url: process.env.NEXT_PUBLIC_CHECKOUT_API_URI,
      path: {
        payments: {
          paymentCheckoutCreate: "checkout/create",
          checkoutByCheckoutId: "orders/checkoutId",
          updateCheckout: "checkout/updateCheckout",
        },
      },
    };
  }
  scmApi() {
    return {
      url: process.env.NEXT_PUBLIC_SCM_API_URI,
      path: {
        availableQuantity: "available-quantity/",
        consume_inventory: "individual_inv_consumption/",
        report_columns: "SupplyChainManagement/report_columns",
        report_data: "SupplyChainManagement/report_data",
        emp_access_stores: "SupplyChainManagement/emp_access_stores",
        emp_main_access_stores: "SupplyChainManagement/emp_main_access_stores",
        emp_sub_access_stores: "SupplyChainManagement/emp_sub_access_stores",
        emp_carecenters_access: "SupplyChainManagement/emp_carecenters_access",
        emp_stores_access: "SupplyChainManagement/emp_stores_access",
      },
    };
  }
  loyaltyLogAPIService() {
    return {
      url: process.env.NEXT_PUBLIC_ORDERS_URI,
      path: {
        loyaltyLogs: {
          getByMobileno: "loyalty-logs/getByMobileNumber"
        },
      },
    };
  }

  IpAdmission() {
    return {
      url: process.env.NEXT_PUBLIC_IP,
      path: {
        IpAdmission: {
          Admission: "patients/register",
          Wards: "masters/ward-names",
          BedTypes:"patients/bed-types",  //"masters/bed-types/all",
          BedsByWard:"patients/beds",  //"masters/bed-names",
          getDepartments: "masters/departments",
          getAdmission: "patients/discharge-status",
          authToken: "auth/login",
          wardsByBedTypes: "patients/wards", //"masters/wards-by-bed-type",
          ratePlansByBedTypes: "rate-plans/getrateplans"
        },
      },
    };
  }

  Abha_Milestone1() {
    return {
      url: process.env.NEXT_PUBLIC_ABHA_INTEGRATION_URI,
      path: {
        // below details are being used for  login withAadhar
        requestLoginAadharOTP: "api/v1/abha/login/request-aadhaar-otp",
        verifyLoginAadharOTP: "api/v1/abha/login/verify-aadhaar-otp",

        //below details are being used for enrollment based on Aadhar number
        aadharEnrollmentRequestOTP: "api/v1/abha/enrollment/request/otp",
        verifyAadharEnrollment: "api/v1/abha/enrollment/enrol/aadhaar",

        //below details are being used for login with mobile
        requestLoginMobileOTP: "api/v1/abha/login/request-by-mobile-otp",
        verifyLoginMobileOTP: "api/v1/abha/login/verify-by-mobile-otp",

        //below details are being used for enrollment based on Mobile number
        mobileEnrollRequestOTP: "api/v1/abha/enrollment/mobile-verify/verify-otp",
        verifyMobileEnrollment: "api/v1/abha/enrollment/mobile-verify/verify-otp",

        //below details are being created/updated for unique address mapping against the ABHA Number
        adressSugestions: "api/v1/abha/address-suggestions",
        createAbhaAddress: "api/v1/abha/create-address",

        //below details are being used based on ABHA Number login , download card
        requestLoginAbhaNumberOTP: 'api/v1/abha/login/request-otp',
        verifyAbhaNumberOTP: 'api/v1/abha/login/verify-otp',
        downloadAbhaCard: 'api/v1/abha/download-card',

        // below API is using for getting ABHA Numbers based on mobile number
        getAbhaNumbersByMobile: 'api/v1/abha/search',
        getUserAbhaProfile: 'api/v1/abha/profile'
      },
    };
  }
}

const configService = new CONFIG();
export default configService;
