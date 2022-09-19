class CONFIG {
    constructor() {
    }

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
                    getUserByUhid: "users/prism/user/get"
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
                    getPreferences: "preferences"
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
            url: "http://localhost:3002",
            path: {
                fulfillments: {
                    listFulfillments: "fulfillments/list",
                    createFulfillment: "fulfillments/create",
                    fulfillmentUpdate: "fulfillments",
                    fulfillmentTrack: "fulfillments/get",
                    getFulfillmentsStatusCounts: "fulfillments/statusCounts",
                    itemUpdate: "fulfillments",
                },
                referrals: {
                    listReferrals: "referrals/list",
                    createReferral: "referrals/create",
                    updateReferral: "referrals/update",
                    viewReferral: "referrals/referral",
                    deleteReferral: "referrals/delete",
                },
            },
        };
        switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
            case "play":
                configObj.url = "https://orders.play.medeintegra.dev";
                break;
            case "test":
                configObj.url = "https://orders.test.medeintegra.dev";
                break;
            case "demo":
                configObj.url = "https://orders.demo.medeintegra.dev";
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
                configObj.url = "https://blob.demo.medeintegra.dev";
                break;
            case "prod":
                configObj.url = "https://blob.medeintegra.dev";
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

    searchbydoctor() {
        const configObj = {
            url: "https://content.play.medeintegra.dev",
            path: {
                exchangeToken: "ahll/token/exchange",
                searchdoc: {
                    searchdocName: "Item/ahll/itemSearch",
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

    searchbylocation() {
        const configObj = {
            url: "https://iam.play.medeintegra.dev",
            path: {
                exchangeToken: "ahll/token/exchange",
                searchloc: {
                    searchlocName: "masters/postal_locations/search",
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
                configObj.url = "https://iam.prod.medeintegra.dev";
                break;
        }
        return configObj;
    }

    getAppUserInfo() {
        const configObj = {
            url: "https://iam.play.medeintegra.dev",
            path: {
                exchangeToken: "ahll/token/exchange",
                getMedexUser: "users/get",
                getuserid: {
                    getappuserid: "users/get/appuser",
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
                configObj.url = "https://iam.prod.medeintegra.dev";
                break;
        }
        return configObj;
    }

    sendSmsToUser() {
        const configObj = {
            url: "https://communication.play.medeintegra.dev",
            path: {
                exchangeToken: "ahll/token/exchange",
                sms: {
                    sendsms: "send/sms",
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

    GetSkuByRateCard() {
        const configObj = {
          url: "https://iam.play.medeintegra.dev",
          path: {
            exchangeToken: "ahll/token/exchange",
            sku: {
              skuByText: "ratecards/skus/search",
              skuGroup: "ratecards/skuGroups",
              skuSubGroup: "ratecards/skuSubGroups",
              getAllRateCard: "preferences/preferenceType/RATE_CARDS",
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
            configObj.url = "https://iam.prod.medeintegra.dev";
            break;
        }
        return configObj;
      }


    GetSku() {
        const configObj = {
            url: "https://iam.play.medeintegra.dev",
           // url:"http://localhost:3002",
           
            path: {
                exchangeToken: "ahll/token/exchange",
                sku: {
                    skulist: "skus",
                    skucreate: "skus/create",
                    skuview: "skus/sku",
                    skuByText: "skus/search",
                    skuByGroupAndSubGroup: "skus/searchSkuByFilters",
                    getSkuServiceGroupFilter: "skus/getServiceGroupFilter",
                    getSkuServiceSubGroupFilter: "skus/serviceGroup",

                },
            },
        };
        switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
            case "play":
                configObj.url = "https://iam.play.medeintegra.dev";
                break;
            case "test":
                configObj.url = "https://orders.test.medeintegra.dev";
                break;
            case "demo":
                configObj.url = "https://orders.demo.medeintegra.dev";
                break;
            case "prod":
                configObj.url = "https://orders.prod.medeintegra.dev";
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
        // switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
        //   case "play":
        //     configObj.url = "https://content.play.medeintegra.dev";
        //     break;
        //   case "test":
        //     configObj.url = "https://content.test.medeintegra.dev";
        //     break;
        //   case "demo":
        //     configObj.url = "https://content.demo.medeintegra.dev";
        //     break;
        //   case "prod":
        //     configObj.url = "https://content.play.medeintegra.dev";
        //     break;
        // }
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
}

const configService = new CONFIG();
export default configService;
