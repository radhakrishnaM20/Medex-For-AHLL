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
  const [orderSchema, setOrderSchema] = useState()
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
  const depositSchemaFormat = ordersSchema;
  const apiSchemaFormat = ordersSchema
  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
 
  const getDeposit = async () => {
    let depositSku:any =[]

    if (depositId) {
      const medexDeposit: any = await depositservice
        .getDepositsByDepositId(depositId)
        .then((res) => {
          console.log(res?.data?.depositData, `medexDeposit`);
          
            (depositSchemaFormat.clientId = loggedInUser?.appId),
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
              res?.data?.depositData?.customerInfo?.phone),
            (depositSchemaFormat.customerInfo.address =
              res?.data?.depositData?.customerInfo?.address),
            
            (depositSchemaFormat.referralInfo.referrerTypeId =
              res?.data?.depositData?.referralInfo?.referrerTypeId),
            (depositSchemaFormat.referralInfo.referrerType =
              res?.data?.depositData?.referralInfo?.referrerType),
            (depositSchemaFormat.referralInfo.referrerId =
              res?.data?.depositData?.referralInfo?.referrerId),
            (depositSchemaFormat.referralInfo.referrerName =
              res?.data?.depositData?.referralInfo?.referrerName),
            (depositSchemaFormat.lineItems = tableItemData),
            (depositSchemaFormat.payments = res?.data?.depositData?.payments),
           
            (depositSchemaFormat.cancelInfo.cancelledAt =
              res?.data?.depositData?.cancelInfo.cancelledAt),
            (depositSchemaFormat.cancelInfo.cancelledBy =
              res?.data?.depositData?.cancelInfo.cancelledBy),
            (depositSchemaFormat.cancelInfo.description = ""),
             
            depositSchemaFormat.employerToPay = 0;
            depositSchemaFormat.customerToPay = 0;
            depositSchemaFormat.amountPaid = 0;
            (depositSchemaFormat.facilityInfo = {
              facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
              facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
            });
        

          console.log(res?.data?.depositData, "depositschema format");
         
          res?.data?.depositData?.skus.map((contest:any)=>{
          let lineItems = {
            itemId: contest?.itemId,
            quantity: 1,
            rateCardId: contest?.rateCardId,
            rateCardName: contest?.rateCardName,
           
            itemId: contest?.itemId,
            itemName: contest?.itemName,
            itemCode: contest?.itemCode,
            itemType: contest?.itemType,
            itemDescription: contest?.itemDescription,
            inclusions: [],
            unitPrice: contest?.unitPrice,
           
            price: contest?.unitPrice,
            group: contest?.group,
            subGroup: contest?.subGroup,
           // targetFacilityInfo: targetFacilityInfo,
            remarks: "",
            isCancelled: false,
            status: "", // will be added in fulfillments
            statusLog: []

          }
          depositSku.push(lineItems)
        })
          setTableItemData(depositSku);
          setApiSchemaData(depositSchemaFormat);

        });
    }
  };

  console.log(apiSchemaData, "hello")



  console.log(apiSchemaData, "order schema data")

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
    
    let convertToOrder = {
      depositId: depositId,
      //amount:apiSchemaData?.amount,
      convertedInfo: {
        convertedAt: "",
        convertedBy: "",
        convertedOrder: [tableItemData],

      },


    }
    console.log(convertToOrder,apiSchemaData, `convertToOrder`)


    // depositservice.createDeposit(convertToOrder).then((res) => {
    //   if (res?.data?.status == "Success") {
    //     apiSchemaData.depositId = res?.data?.depositId;
    //     console.log(res, "apiSchemaData.depositId");
    //     localStorage.setItem("depositId", res?.data?.depositId);

    //   }else {
    //     // alert("something went wrong");
    //     setTitleDatavalue("Something went wrong");
    //     setOpen(true);
    // }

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
      tableItemData={tableItemData}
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
            onClick={createOrder}
            className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >

            Create Order
          </button>
        </div>
      </div>
    </>
  );
}
