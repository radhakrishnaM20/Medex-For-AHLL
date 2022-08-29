//@ts-nocheck
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import DepositItemsList from "../Deposits/DepositItemList";
import Reffered from "../Deposits/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import * as moment from "moment";
import depositservice from "../../services/deposit.service";
import AHLLBilling from "../../services/ahllbilling.service";
import { ordersSchema } from "../../schemaFiles/orders";
import DailogBox from "../Billing/DailogBox";
import AlertMesseages from "../Billing/AlertMesseages";
import ItemsList from "../Billing/ItemsList";
import BillActionCenter from "../Deposits/BillActionCenter";
import ahllbillingPrefernceService from "../../services/preferenceService";

export default function Deposits() {
  const [apiSchemaData, setApiSchemaData] = useState({});
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [apiData, setApiData] = useState();
  const [mappedItems, setMappedItems] = useState<any>();
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [incAmt, setIncAmt] = useState(0);
  const [open, setOpen] = useState(false);
  const [incLineitems, setIncLineitems] = useState([]);
  const [defaultCheck, setDefaultCheck] = useState();

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter();
  const depositId: any = router?.query?.depositId;
  const depositSchemaFormat = ordersSchema;

  const getDeposit = async () => {
    let depositSku: any = [];

    const medexDeposit: any = await depositservice
      .getDepositsByDepositId(depositId)
      .then((res) => {
        setApiData(res?.data?.depositData);
        console.log(res?.data?.depositData, `medexDeposit`);
        (depositSchemaFormat.orderId = null),
          (depositSchemaFormat.orderType = "retail"),
          (depositSchemaFormat.status = "closed"),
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
          (depositSchemaFormat.payments = ""),
          (depositSchemaFormat.cancelInfo.cancelledAt =
            res?.data?.depositData?.cancelInfo?.cancelledAt),
          (depositSchemaFormat.cancelInfo.cancelledBy =
            res?.data?.depositData?.cancelInfo?.cancelledBy),
          (depositSchemaFormat.cancelInfo.description = ""),
          (depositSchemaFormat.openInfo.openedAt =
            res?.data?.depositData?.openInfo?.openedAt);
        depositSchemaFormat.openInfo.openedBy =
          res?.data?.depositData?.openInfo?.openedBy;
        depositSchemaFormat.openInfo.description =
          res?.data?.depositData?.openInfo?.description;

        depositSchemaFormat.closedInfo.closedAt =
          res?.data?.depositData?.closedInfo?.closedAt;
        depositSchemaFormat.closedInfo.closedBy =
          res?.data?.depositData?.closedInfo?.closedBy;
        depositSchemaFormat.closedInfo.description =
          res?.data?.depositData?.closedInfo?.description;
        depositSchemaFormat.amount = res?.data?.depositData?.amount;

        depositSchemaFormat.employerToPay = 0;
        depositSchemaFormat.customerToPay = 0;
        depositSchemaFormat.amountPaid = 0;
        depositSchemaFormat.facilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };
        depositSchemaFormat.availableDeposit =
          res?.data?.depositData?.availableDeposit;

        console.log(res?.data?.depositData, "depositschema format");
        setDefaultCheck(res?.data?.depositData)

        console.log(
          res?.data?.depositData?.convertedInfo?.[0]?.convertedOrder?.[0]
            ?.itemId,
          "shreya"
        );

        res?.data?.depositData?.skus.map((contest: any) => {
          // if (incLineitems.length > 0) {
          //   let duplicateArray = [];
          //   incLineitems.map((contest: any, idx: any) => {

          //     let lineItems = {
          //       itemId: contest?.skuId,
          //       quantity: 1,
          //       rateCardId: contest?.rateCardId,
          //       rateCardName: contest?.rateCardName,

          //       itemId: contest?.skuId,
          //       itemName: contest?.skuName,
          //       itemCode: contest?.skuCode,
          //       itemType: contest?.skuType,
          //       itemDescription: contest?.skuDescription,
          //       inclusions: contest?.inclusions,
          //       unitPrice: contest?.skuPrice,

          //       price: Number(contest?.skuPrice),
          //       group: contest?.skugroup,
          //       subGroup: contest?.skuSubGroup,
          //       // targetFacilityInfo: targetFacilityInfo,
          //       remarks: "",
          //       isCancelled: false,
          //       status: "", // will be added in fulfillments
          //       statusLog: [],
          //       taxInfo: contest?.taxInfo,
          //       discountInfo: contest?.discountInfo,
          //     };
          //     duplicateArray.push(lineItems);
          //     //depositSku.push(lineItems);
          //   });
          //   console.log('dups',duplicateArray)
          // } else {
          let lineItems = {
            checked: contest?.checked,
            itemId: contest?.itemId,
            quantity: 1,
            rateCardId: contest?.rateCardId,
            rateCardName: contest?.rateCardName,

            itemId: contest?.itemId,
            itemName: contest?.itemName,
            itemCode: contest?.itemCode,
            itemType: contest?.itemType,
            itemDescription: contest?.itemDescription,
            inclusions: contest?.inclusions,
            unitPrice: contest?.unitPrice,

            price: Number(contest?.unitPrice),
            group: contest?.group,
            subGroup: contest?.subGroup,
            // targetFacilityInfo: targetFacilityInfo,
            remarks: "",
            isCancelled: false,
            status: "", // will be added in fulfillments
            statusLog: [],
            taxInfo: contest?.taxInfo,
            discountInfo: contest?.discountInfo,
          };

          depositSku.push(lineItems);
        }),
          // (depositSchemaFormat.lineItems = incLineitems),
          (depositSchemaFormat["lineItems"] = incLineitems);

        setTableItemData(depositSku);
        setApiSchemaData(depositSchemaFormat);
        console.log(res?.data?.depositData, `depositSchemaFormat`);
      });

    

  
   // console.log(medexDeposit?.depositData, `medex-deposit`);


    const callingPreference =
      await ahllbillingPrefernceService.getPreferences();
    console.log(callingPreference, `callingPreference`);
    callingPreference?.data?.preferences?.map((res) => {
      if (res?.preferenceType === "BILLING") {
        let getDiscStatus = res?.preferenceInfo?.isDiscountEnabled
          ? true
          : false;
        setGetDiscountStatus(getDiscStatus ? true : false);
      }
    });
  };

  console.log(tableItemData, `discountStatus`);
  //console.log(apiSchemaData, `apischemadata for inclusions`);
  const createOrder = () => {
    
    console.log("lineitems", apiSchemaData, incLineitems);
    // if(apiSchemaData.serviceAmount>apiSchemaData?.amount){
    //   apiSchemaData.status="pending"
    //   setApiSchemaData(apiSchemaData)
    // }
    apiSchemaData.lineItems = incLineitems;
    let convertToOrder = {
      depositId: depositId,

      convertedInfo: {
        convertedAt: "",
        convertedBy: "",
        orderId: "res?.data?.orderId",
        convertedOrder: incLineitems,
      },
      tableItemData:tableItemData,

      // depositOrder: 

      createOrder: apiSchemaData,
    };

    console.log(convertToOrder, "while creating order");
    console.log(apiSchemaData.customerToPay, `apiSchemaData`);

    depositservice.depositToOrder(convertToOrder).then((res) => {
      console.log(res, `ressssssssss`);
      if (res?.data?.data?.status == "Unsuccessfull") {
        setTitleDatavalue(res?.data?.data?.message);
        setOpen(true);
      } else {
        router.push("../billing/openBill");
      }
    });
  };
  console.log(tableItemData, "dataaa");

  const proceedToCheckOut = async () => {
    let comOrderSchema = {
      clientId: loggedInUser?.appId,
      facilityInfo: apiSchemaData?.facilityInfo,
      medexOrderId: depositId,
      merchantId: process.env.NEXT_PUBLIC_MERCHANT_ID, //"GPuff1BvjdrgN8",
      lineItems: tableItemData,
      redirectUrl: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/paymentsuccess`,
      referenceId: apiSchemaData?.customerInfo?.appUserId,
      extraInfo: apiSchemaData?.customerToPay * 100,
      finalAmount: apiSchemaData?.customerToPay * 100,
    };
    console.log(comOrderSchema, `comOrderSchema`);

    AHLLBilling.createPaymentsOrder(comOrderSchema).then((res) => {
      if (res?.data?.checkoutId) {
        let razorpayLink = AHLLBilling.connectRazorpaygateway(
          res?.data?.checkoutId,
          apiSchemaData?.customerInfo?.phone,
          apiSchemaData?.customerInfo?.email,
          apiSchemaData?.customerInfo?.appUserId
        );
        // console.log(razorpayLink, "razorpayLink");
        router.push(razorpayLink);
      }
    });
  };
  const getInclusionsAmount = (amt, exists) => {
    if (exists) setIncAmt(amt);
    console.log("amount from incl", amt);
  };
  const getLineItems = (data) => {
    if (data.length > 0) {
      setIncLineitems(data);
    }
    console.log("lineitems of inc", data);
  };
  console.log(apiSchemaData?.customerToPay, `customerToPay`);
  useEffect(() => {
    getDeposit();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  return (
    <>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>

      {/* <BillActionCenter
         proceedToCheckOut={proceedToCheckOut}
         createOrder={createOrder}
        /> */}
      <div className="mb-32">
        <BillCustomerInfo customerDetails={apiSchemaData} />
      </div>
      <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />

      <DepositItemsList
        ApiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        setTableItemData={setTableItemData}
        tableItemData={tableItemData}
        setHideCancel={setHideCancel}
        hidecancel={hidecancel}
        mappedItems={mappedItems}
        setMappedItems={setMappedItems}
        isDiscountEnabled={getDiscountStatus}
        getInclusionsAmount={getInclusionsAmount}
        getLineItems={getLineItems}
        defaultCheck={defaultCheck}
      />

      <DepositBillTotal
        inclAmt={incAmt}
        apiSchemaData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        hidecancel={hidecancel}
        ApiData={apiSchemaData}
        mappedItems={mappedItems}
      />

      <div className="float-right md:flex md:items-center md:justify-between">
        <div className=" mt-4 flex md:mt-0 md:ml-4">
          {apiSchemaData?.customerToPay >= 0 ? (
            <button
              type="button"
              onClick={createOrder}
              className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Create Order
            </button>
          ) : (
            <button
              type="button"
              onClick={proceedToCheckOut}
              className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Proceed to CheckOut
            </button>
          )}
        </div>
      </div>
    </>
  );
}
