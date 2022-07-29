//@ts-nocheck
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import DepositItemsList from "../Deposits/DepositItemList";
import Reffered from "../Deposits/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ahllbillingService from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { depositsSchema } from "../../schemaFiles/depositSchema";
import BillAddItem from "../Deposits/BillAddItem";
import * as moment from "moment";
import createDeposit from "../../pages/Deposits/createDeposit";
import depositservice from "../../services/deposit.service";
import AHLLBilling from "../../services/ahllbilling.service";
import { ordersSchema } from "../../schemaFiles/orders";

export default function Deposits() {
  const [depositDetails, setDepositDetails] = useState([]);
  const [apiSchemaData, setApiSchemaData] = useState({});
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [partialAmount, setpartialAmount] = useState(0);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

//   const apiSchemaFormat = ordersSchema;
 
    
//     (apiSchemaFormat.facilityInfo = {
//       facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//       facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//     });

  const router = useRouter();
  const visitId: any = router?.query?.visitId;
  const depositId: any = router?.query?.depositId;
  const depositSchemaFormat = depositsSchema;

  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
  
  const getDeposit = async () => {
 

    if (depositId) {
      const medexDeposit: any = await depositservice
        .getDepositsByDepositId(depositId)
        .then((res) => {
          console.log(res?.data?.depositData, `medexDeposit`);
          (depositSchemaFormat.depositId = ""),
            (depositSchemaFormat.clientId = ""),
            (depositSchemaFormat.customerInfo.medexUid =
              res?.data?.depositData?.customerInfo?.medexUid),
            (depositSchemaFormat.customerInfo.appUserId =
              res?.data?.depositData?.customerInfo?.appUserId),
            (depositSchemaFormat.customerInfo.appUserDisplayId =
              res?.data?.depositData?.customerInfo?.appUserDisplayId),
            (depositSchemaFormat.customerInfo.fullName =
              res?.data?.depositData?.customerInfo?.fullName),
            (depositSchemaFormat.customerInfo.age =
              res?.data?.depositData?.customerInfo?.age),
            (depositSchemaFormat.customerInfo.gender =
              res?.data?.depositData?.customerInfo?.gender),
            (depositSchemaFormat.customerInfo.email =
              res?.data?.depositData?.customerInfo?.email),
            (depositSchemaFormat.customerInfo.phone =
              res?.data?.depositData?.customerInfo?.mobileNo),
            (depositSchemaFormat.customerInfo.address =
              res?.data?.depositData?.customerInfo?.address),
            (depositSchemaFormat.depositStatus =
              res?.data?.depositData?.depositStatus),
            (depositSchemaFormat.referralInfo.referrerTypeId =
              res?.data?.depositData?.referralInfo?.referrerTypeId),
            (depositSchemaFormat.referralInfo.referrerType =
              res?.data?.depositData?.referralInfo?.referrerType),
            (depositSchemaFormat.referralInfo.referrerId =
              res?.data?.depositData?.referralInfo?.referrerId),
            (depositSchemaFormat.referralInfo.referrerName =
              res?.data?.depositData?.referralInfo?.referrerName),
            (depositSchemaFormat.skus = []),
            (depositSchemaFormat.amount = res?.data?.depositData?.amount),
            (depositSchemaFormat.payments = res?.data?.depositData?.payments),
            (depositSchemaFormat.convertedInfo.convertedAt =
              res?.data?.depositData?.metaData?.convertedAt),
            (depositSchemaFormat.convertedInfo.convertedBy =
              res?.data?.depositData?.metaData?.convertedBy),
            (depositSchemaFormat.convertedInfo.description = ""),
            (depositSchemaFormat.cancelInfo.cancelledAt =
              res?.data?.depositData?.cancelInfo.cancelledAt),
            (depositSchemaFormat.cancelInfo.cancelledBy =
              res?.data?.depositData?.cancelInfo.cancelledBy),
            (depositSchemaFormat.cancelInfo.description = "");

          console.log(res?.data?.depositData, "depositschema format");
          setTableItemData(res?.data?.depositData?.skus);
          setApiSchemaData(depositSchemaFormat);
        });
    }
  };

  console.log(apiSchemaData,"hello")

  const ordersSchema = {
    orderDisplayId: "",
    clientId: apiSchemaData?.clientId,
    status: "",
    orderId: "",
    customerInfo: {
      medexUid: apiSchemaData?.customerInfo?.medexUid,
      appUserId: apiSchemaData?.customerInfo?.appUserId,
      appUserDisplayId: apiSchemaData?.customerInfo?.appUserDisplayId,
      fullName: apiSchemaData?.customerInfo?.fullName,
      age: apiSchemaData?.customerInfo?.age,
      gender: apiSchemaData?.customerInfo?.gender,
      email: apiSchemaData?.customerInfo?.email,
      phone: apiSchemaData?.customerInfo?.phone,
      address: apiSchemaData?.customerInfo?.address,
    },
    facilityInfo: {
      facilityId: "",
      facilityName: "",
    },
    referralInfo: {
      referrerId: apiSchemaData?.referralInfo?.referrerId,
      referrerType: apiSchemaData?.referralInfo?.referrerType,
      referrerName: apiSchemaData?.referralInfo?.referrerName,
      referrerNameId: apiSchemaData?.referralInfo?.referrerNameId,
    },

   
    rateCardInfo: {
      rateCardId: '',
      rateCardName: '',
    },
    
    lineItems: [],

    totalAmount: 0,

    
    closedInfo: {
      closedAt: apiSchemaData?.closedInfo?.closedAt,
      closedBy:  apiSchemaData?.closedInfo?.closedBy,
      description:  apiSchemaData?.closedInfo?.description,
    },
    cancelInfo: {
      cancelledAt: apiSchemaData?.cancelInfo?.cancelledAt,
      cancelledBy:  apiSchemaData?.closedInfo?.cancelledBy,
      cancelReason: apiSchemaData?.closedInfo?.cancelReason,
      description: apiSchemaData?.closedInfo?.description,
    },
    payments: [],
    supportedDocuments: [],
    orderType: '',
    medexorderId:""
  }
  console.log(ordersSchema , "order schema data")

  const CreateDepositsData = () => {
    let openDate = moment(new Date()).unix();
    

    console.log(apiSchemaData, "api schema in create order");
    depositservice.createDeposit(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.depositId = res?.data?.depositId;
        console.log(apiSchemaData.depositId, "apiSchemaData.depositId");
        localStorage.setItem("depositId", apiSchemaData.depositId);
      } else {
        // alert("something went wrong");
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  const createOrder = () => {

  }

//   const objPackageList: any = [];
//   tableItemData?.map((items: any) => {
//     const packageschema = {
//       packageId: items?.itemId,
//       packageName: items?.itemName,
//       amountInPaise: items?.unitPrice * items?.quantity * 100,
//     };
//     objPackageList.push(packageschema);
//   });
//   console.log(objPackageList, `objPackageList`);
//   const comOrderSchema = {
//     merchantId: "GPuff1BvjdrgN8",
//     packageList: objPackageList,
//     redirectUrl: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/paymentsuccess`,
//     userReferenceId: visitId
//       ? apiSchemaData?.patientId
//       : apiSchemaData?.customerInfo?.appUserId,
//     extraInfo: partialAmount ? partialAmount * 100 : 0,
//   };

//   const createPaymentOrder = async () => {
//     visitId ? CreateDepositsData() : "";
//     console.log(apiSchemaData, "api schema in create order");
//     AHLLBilling.createPaymentsOrder(comOrderSchema).then((res) => {
//       if (res?.data?.medexOrderId) {
//         apiSchemaData.medexorderId = res?.data?.medexOrderId;
//         localStorage.setItem("depositId", apiSchemaData?.depositId);
//         //UpdateOrdersData();
//         if (res?.data?.medexOrderId) {
//           let razorpayLink = AHLLBilling.connectRazorpaygateway(
//             res?.data?.medexOrderId,
//             apiSchemaData?.customerInfo?.phone,
//             apiSchemaData?.customerInfo?.email,
//             apiSchemaData?.customerInfo?.appUserId
//           );
//           // console.log(razorpayLink, "razorpayLink");
//           router.push(razorpayLink);
//         }
//       }
//     });
//   };

  // setTableItemData(medexOrder?.lineItems);


  useEffect(() => {
    getDeposit();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  return (
    <>
      <BillCustomerInfo customerDetails={apiSchemaData} />
      <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />
      {/* <BillAddItem
        apiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        setTableItemData={setTableItemData}
      /> */}

      <DepositItemsList
        ApiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        setTableItemData={setTableItemData}
        tableItemData={tableItemData}
        setHideCancel={setHideCancel}
        hidecancel={hidecancel}
      />

      <DepositBillTotal
        apiSchemaData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        hidecancel={hidecancel}
        ApiData={apiSchemaData}
      />

      <div className="float-right md:flex md:items-center md:justify-between">
        <div className=" mt-4 flex md:mt-0 md:ml-4">
          <button
            type="button"
            // onClick={createOrder}
            className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            
            Create Order
          </button>
        </div>
      </div>
    </>
  );
}
