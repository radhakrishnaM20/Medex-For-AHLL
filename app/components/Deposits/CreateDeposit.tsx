
//@ts-nocheck
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import ItemsList from "../Deposits/ItemsList";
import Reffered from "../Deposits/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ahllbillingService from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { depositsSchema } from "../../schemaFiles/depositSchema";
import BillAddItem from "../Deposits/BillAddItem";
import * as moment from 'moment';
import createDeposit from "../../pages/Deposits/createDeposit";
import depositservice from "../../services/deposit.service"
import AHLLBilling from "../../services/ahllbilling.service";
import AlertMesseages from "../Billing/AlertMesseages";
import BillActionCenter from "../Deposits/BillActionCenter";
import DailogBox from "../Billing/TaxModal";


export default function CreateDeposit() {
  const [depositDetails, setDepositDetails] = useState([]);
  const [apiSchemaData, setApiSchemaData] = useState({});
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [partialAmount, setpartialAmount] = useState(0);
  const [alertMessage, setAlertMessage] = useState("");
  const [depositId1, setDepositId1] = useState()
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter();
  const visitId: any = router?.query?.visitId;
  const depositId: any = router?.query?.depositId;
  const depositSchemaFormat = depositsSchema;

  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;

  const getDeposit = async () => {

    if (visitId) {


      const medexDeposit = await ahllbillingService.getPDetailsByVisit(
        visitId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );

      (depositSchemaFormat.depositId = ""),
        (depositSchemaFormat.clientId = ""),
        (depositSchemaFormat.customerInfo.medexUid =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.medexUid),
        (depositSchemaFormat.customerInfo.appUserId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserId),
        (depositSchemaFormat.customerInfo.appUserDisplayId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId),
        (depositSchemaFormat.customerInfo.fullName =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.patientName),
        (depositSchemaFormat.customerInfo.age =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.age),
        (depositSchemaFormat.customerInfo.gender =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.gender),
        (depositSchemaFormat.customerInfo.email =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.email ? medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.email : medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.emailId),
        (depositSchemaFormat.customerInfo.phone =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo),
        (depositSchemaFormat.customerInfo.address =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.address),
        (depositSchemaFormat.referralInfo.referrerTypeId = ""),
        (depositSchemaFormat.referralInfo.referrerType = ""),
        (depositSchemaFormat.referralInfo.referrerId = ""),
        (depositSchemaFormat.referralInfo.referrerName = ""),
        (depositSchemaFormat.skus = []),
        (depositSchemaFormat.depositStatus = ""),
        // (depositSchemaFormat.serviceAmount = ""),
        // (depositSchemaFormat.payments = []),
        // depositSchemaFormat.amount = 0 ,
        depositSchemaFormat.serviceAmount = 0,
        depositSchemaFormat.amount = 0,


        (depositSchemaFormat.cancelInfo.cancelledAt = ""),
        (depositSchemaFormat.cancelInfo.cancelledBy = ""),
        (depositSchemaFormat.cancelInfo.description = "");
      (depositSchemaFormat.facilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      });

      console.log(depositSchemaFormat, "depositschema format");
      setApiSchemaData(depositSchemaFormat);
    }



    if (depositId) {

      const medexDeposit: any = await depositservice.getDepositsByDepositId(depositId).then((res) => {
        localStorage.setItem("depositId", depositId);
        //   setDepositId1(depositId)
        console.log(res?.data?.depositData?.depositId, `medexDeposit`)
        console.log(res?.data?.depositData, `medexDepositStatus`)

        depositSchemaFormat.depositId = depositId,
          depositSchemaFormat.clientId = res?.data?.depositData?.clientId,
          depositSchemaFormat.depositStatus = res?.data?.depositData?.depositStatus,
          depositSchemaFormat.customerInfo.medexUid =
          res?.data?.depositData?.customerInfo?.medexUid,
          depositSchemaFormat.customerInfo.appUserId =
          res?.data?.depositData?.customerInfo?.appUserId,
          depositSchemaFormat.customerInfo.appUserDisplayId =
          res?.data?.depositData?.customerInfo?.appUserDisplayId,
          depositSchemaFormat.customerInfo.fullName =
          res?.data?.depositData?.customerInfo?.fullName,
          depositSchemaFormat.customerInfo.age =
          res?.data?.depositData?.customerInfo?.age,
          depositSchemaFormat.customerInfo.gender =
          res?.data?.depositData?.customerInfo?.gender,
          depositSchemaFormat.customerInfo.email =
          res?.data?.depositData?.customerInfo?.email,
          depositSchemaFormat.customerInfo.phone =
          res?.data?.depositData?.customerInfo?.mobileNo ? res?.data?.depositData?.customerInfo?.mobileNo : res?.data?.depositData?.customerInfo?.phone,
          depositSchemaFormat.customerInfo.address =
          res?.data?.depositData?.customerInfo?.address,
          depositSchemaFormat.referralInfo.referrerTypeId = res?.data?.depositData?.referralInfo?.referrerTypeId,
          depositSchemaFormat.referralInfo.referrerType = res?.data?.depositData?.referralInfo?.referrerType,
          depositSchemaFormat.referralInfo.referrerId = res?.data?.depositData?.referralInfo?.referrerId,
          depositSchemaFormat.referralInfo.referrerName = res?.data?.depositData?.referralInfo?.referrerName,
          depositSchemaFormat.skus = res?.data?.depositData?.skus,
          depositSchemaFormat.serviceAmount = res?.data?.depositData?.serviceAmount,
          depositSchemaFormat.payments = res?.data?.depositData?.payments,
          depositSchemaFormat.convertedInfo.convertedAt = res?.data?.depositData?.metaData?.convertedAt,
          depositSchemaFormat.convertedInfo.convertedBy = res?.data?.depositData?.metaData?.convertedBy,
          depositSchemaFormat.convertedInfo.description = "",
          depositSchemaFormat.cancelInfo.cancelledAt = res?.data?.depositData?.cancelInfo?.cancelledAt,
          depositSchemaFormat.cancelInfo.cancelledBy = res?.data?.depositData?.cancelInfo?.cancelledBy,
          depositSchemaFormat.cancelInfo.description = "";
        (depositSchemaFormat.facilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        });
        depositSchemaFormat.amount = res?.data?.depositData?.amount

        console.log(res?.data?.depositData, "depositschema format");
        setTableItemData(res?.data?.depositData?.skus)
        setApiSchemaData(depositSchemaFormat);
      });


    }
  };

  const canceRefund = () => {
    Router.push({
      pathname: "creditNote",
      query: { orderId },
    });
  };
  const CreateDepositsData = () => {


    console.log(apiSchemaData, "api schema in create order")
    depositservice.createDeposit(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.depositId = res?.data?.depositId;
        //setDepositId1(res?.data?.depositId
        console.log(res, "apiSchemaData.depositId");
        localStorage.setItem("depositId", res?.data?.depositId);

      } else {
        // alert("something went wrong");
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });

  };
  console.log(tableItemData, `tableItemDatatableItemData`)
  const objPackageList: any = [];
  tableItemData?.map((items: any) => {
    const packageschema = {
      itemId: items?.itemId,
      itemName: items?.itemName,
      netValue: items?.unitPrice,
      quantity: items?.quantity
    };
    objPackageList.push(packageschema);
  })
  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    orderRefId: apiSchemaData?.depositId ? apiSchemaData?.depositId : "",
    lineItems: objPackageList,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/paymentsuccess`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/paymentsuccess`,
    webhookUrl: depositservice.successCallback(),
    customerInfo: {
      customerId: apiSchemaData?.customerInfo?.appUserId,
      firstName: apiSchemaData?.customerInfo?.fullName?.split(' ').length > 0 ? apiSchemaData?.customerInfo?.fullName?.split(' ')[0] : apiSchemaData?.customerInfo?.fullName,
      lastName: apiSchemaData?.customerInfo?.fullName?.split(' ').length > 1 ? apiSchemaData?.customerInfo?.fullName?.split(' ')[1] : apiSchemaData?.customerInfo?.fullName,
      email: apiSchemaData?.customerInfo?.email,
      phoneNumber: apiSchemaData?.customerInfo?.phone
    },
    checkoutAmount: partialAmount ? Math.round(partialAmount * 100) : Math.round(partialAmount) * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment:false,
    totalDisocuntAmount: 0,
    totalGstAmount: 0
  };
  console.log(paymentOrderCreate, `paymentOrderCreate`)
  const createPaymentOrder = async () => {
    let openDate = moment(new Date()).unix();
    if (partialAmount > 0) {
      if (visitId) {
        apiSchemaData.openInfo.openedAt = openDate;


        apiSchemaData.lineItems = tableItemData;
        setApiSchemaData(apiSchemaData);

        depositservice.createDeposit(apiSchemaData).then((res) => {
          let depositId = res?.data?.depositId;
          paymentOrderCreate.orderRefId = depositId;

          paymentOrderCreate.checkoutAmount = partialAmount ? partialAmount * 100 : Math.round(apiSchemaData.customerToPay) * 100;
          console.log(apiSchemaData?.checkoutId, "checkoutId ")
          if (!apiSchemaData?.checkoutId) {
            AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {

              if (res?.data?.status === "Success") {
                console.log(res, "OrderCreate res")
                apiSchemaData.checkoutId = res?.data?.checkoutId;

                AHLLBilling.updateCheckoutIdByOrderId(depositId, apiSchemaData.checkoutId).then((res) => {
                  if (res?.data?.status === "Success") {
                    //apiSchemaData.checkoutId = res?.data?.checkoutId;
                    let razorpayLink = AHLLBilling.connectRazorpaygateway(
                      apiSchemaData?.checkoutId,
                      apiSchemaData?.customerInfo?.phone,
                      apiSchemaData?.customerInfo?.email,
                      apiSchemaData?.customerInfo?.appUserId
                    );
                    router.push(razorpayLink);
                  }
                }).catch((err) => {
                  console.log(err)
                })
              }
            });

          }

        });
      } else {
        if (!apiSchemaData?.checkoutId) {

          AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {

            if (res?.data?.status === "Success") {
              console.log(res, "OrderCreate res")
              apiSchemaData.checkoutId = res?.data?.checkoutId;

              AHLLBilling.updateCheckoutIdByOrderId(apiSchemaData?.orderId, apiSchemaData?.checkoutId).then((res) => {
                if (res?.data?.status === "Success") {
                  //apiSchemaData.checkoutId = res?.data?.checkoutId;
                  let razorpayLink = AHLLBilling.connectRazorpaygateway(
                    apiSchemaData?.checkoutId,
                    apiSchemaData?.customerInfo?.phone,
                    apiSchemaData?.customerInfo?.email,
                    apiSchemaData?.customerInfo?.appUserId
                  );
                  router.push(razorpayLink);
                }
              }).catch((err) => {
                console.log(err)
              })
            }


          });

        }
        else {
          alert("22")
          let razorpayLink = AHLLBilling.connectRazorpaygateway(
            apiSchemaData?.checkoutId,
            apiSchemaData?.customerInfo?.phone,
            apiSchemaData?.customerInfo?.email,
            apiSchemaData?.customerInfo?.appUserId
          );
          router.push(razorpayLink);
        }

      }
    } else {
      setAlertMessage("please enter deposit amount ");
      setOpen(true);
    }
  };

  //   const comOrderSchema = {
  //     clientId:loggedInUser?.appId,
  //     facilityInfo:apiSchemaData?.facilityInfo,
  //     medexOrderId:apiSchemaData?.depositId,
  //     merchantId:process.env.NEXT_PUBLIC_MERCHANT_ID, //"GPuff1BvjdrgN8",
  //     lineItems:tableItemData,
  //     redirectUrl: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/paymentsuccess`,
  //     referenceId: apiSchemaData?.customerInfo?.appUserId,
  //       extraInfo: partialAmount?partialAmount*100:0,
  //       finalAmount:partialAmount?partialAmount*100:0
  //   };

  //   const createPaymentOrder = async () => {
  //     if(partialAmount>0){
  //       if(visitId){

  //     depositservice.createDeposit(apiSchemaData).then((res) => {
  //       if (res?.data?.status == "Success") {
  //         apiSchemaData.depositId = res?.data?.depositId;


  //         let paymentOrder= comOrderSchema
  //         paymentOrder.medexOrderId = res?.data?.depositId



  //     AHLLBilling.paymentCheckoutCreate(paymentOrder).then((res) => {    
  //       if (res?.data?.checkoutId) {
  //         let razorpayLink = AHLLBilling.connectRazorpaygateway(
  //           res?.data?.checkoutId,
  //           apiSchemaData?.customerInfo?.phone,
  //           apiSchemaData?.customerInfo?.email,
  //           apiSchemaData?.customerInfo?.appUserId
  //         );
  //         // console.log(razorpayLink, "razorpayLink");
  //         router.push(razorpayLink);
  //       }   
  //   });  }});

  //   }else{
  //     await AHLLBilling.paymentCheckoutCreate(comOrderSchema).then((res) => {    
  //       if (res?.data?.checkoutId) {
  //         let razorpayLink = AHLLBilling.connectRazorpaygateway(
  //           res?.data?.checkoutId,
  //           apiSchemaData?.customerInfo?.phone,
  //           apiSchemaData?.customerInfo?.email,
  //           apiSchemaData?.customerInfo?.appUserId
  //         );
  //         // console.log(razorpayLink, "razorpayLink");
  //         router.push(razorpayLink);
  //       }   
  //   });
  //   }


  // console.log(comOrderSchema, "api schema in create order")
  //    }
  //     else{
  //       setAlertMessage("please enter deposit amount ");
  //           setOpen(true);
  //     }
  //   };
  const updateHandler = async () => {
    depositservice.createDeposit(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.depositId = res?.data?.depositId;
        setDepositId1(res?.data?.depositId)
        console.log(res, "apiSchemaData.depositId");
        localStorage.setItem("depositId", res?.data?.depositId);

        setAlertMessage("Update Successful");
        setOpen(true);

        router.push("../Deposits/depositDashboard");
      } else {
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  }



  const partialAmountChange = async (e: any) => {


    setpartialAmount(e.target.value);



  };
  useEffect(() => {
    getDeposit();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  console.log(depositId, `depositIddepositId`)
  return (
    <>
      <div>

        <AlertMesseages
          open={open}
          setOpen={setOpen}
          message={alertMessage}
        />

      </div>


      <BillActionCenter
        // ApiData={apiSchemaData}
        // partialAmountChange={partialAmountChange}
        // createPaymentOrder={createPaymentOrder}
        // visitId={visitId}
        // depositId={depositId}

        ApiData={apiSchemaData}
        updateHandler={updateHandler}
        //EstimateHandler={EstimateHandler}
        partialAmountChange={partialAmountChange}
        canceRefund={canceRefund}
        // partialPayHandler={partialPayHandler}
        hidecancel={hidecancel}
        setHideCancel={setHideCancel}
        tableItemData={tableItemData}
        createPaymentOrder={createPaymentOrder}

      //ReviewButtonHandler={ReviewButtonHandler}


      />
      <div className="mb-32">

        <BillCustomerInfo customerDetails={apiSchemaData} /> </div>

      <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />
      <BillAddItem
        apiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        setTableItemData={setTableItemData}
      />

      <ItemsList
        ApiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        setTableItemData={setTableItemData}
        tableItemData={tableItemData}
        setHideCancel={setHideCancel}
        hidecancel={hidecancel}
        depositId={depositId}
      />

      <DepositBillTotal
        apiSchemaData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        hidecancel={hidecancel}
        ApiData={apiSchemaData} />



      {/* <div className="float-right md:flex md:items-center md:justify-between">
      <div className=" mt-4 flex md:mt-0 md:ml-4">
      <button
          type="button"
          // onClick={updateHandler}
          
          className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          update
          </button>
      <input
    
          type="number"
          placeholder="Enter Deposit Amount : "
          // disabled={!isEditable}
          className="inline-flex m-4 ml-10 p-3 items-center mx-4 px-6 py-4 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          onChange={(e) => {
            partialAmountChange(e);
          }}
        />


          
        <button
          type="button"
          onClick={createPaymentOrder}
          className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Checkout
        </button>
      </div>
    </div> */}
    </>
  );
}

