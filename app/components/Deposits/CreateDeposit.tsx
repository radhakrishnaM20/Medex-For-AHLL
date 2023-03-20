//@ts-nocheck
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import ItemsList from "../Deposits/ItemsList";
import Reffered from "../Deposits/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import { depositsSchema } from "../../schemaFiles/depositSchema";
import BillAddItem from "../Deposits/BillAddItem";
import depositservice from "../../services/deposit.service";
import AlertMesseages from "../Billing/AlertMesseages";
import BillActionCenter from "../Deposits/BillActionCenter";
import BillSponsorInfo from "../Billing/BillSponsorInfo";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import checkoutService from "../../services/checkout.service";

export default function CreateDeposit() {
  const [depositDetails, setDepositDetails] = useState([]);
  const [apiSchemaData, setApiSchemaData] = useState({});
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [partialAmount, setpartialAmount] = useState(0);
  const [alertMessage, setAlertMessage] = useState("");
  const [depositId1, setDepositId1] = useState();
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);
  const [depositTotal, setDepositTotal] = useState(0);
  const [emailConfiguration, setEmailConfiguration] = useState({});
  const [depositSkus, setDepositSkus] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter();
  const visitId: any = router?.query?.visitId;
  const depositId: any = router?.query?.depositId;
  const depositSchemaFormat = depositsSchema;

  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
  depositSchemaFormat.clientId = loggedInUser?.appId;
  const getDeposit = async () => {
    if (visitId) {
      const medexDeposit = await ordersService.getPDetailsByVisit(
        visitId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      console.log(medexDeposit, `medexDepositmedexDeposit`),
        (depositSchemaFormat.depositId = ""),
        depositSchemaFormat.depositDisplayId = "",
        (depositSchemaFormat.customerInfo.medexUID =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.medexUID),
        (depositSchemaFormat.customerInfo.appUserId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserId),
        (depositSchemaFormat.customerInfo.appUserDisplayId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId),
        (depositSchemaFormat.customerInfo.fullName =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.patientName),
        (depositSchemaFormat.customerInfo.dobInEpoch =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.dobInEpoch),
        (depositSchemaFormat.customerInfo.gender =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.gender),
        (depositSchemaFormat.customerInfo.email = medexDeposit?.data?.ahllVisit
          ?.patientDetails?.[0]?.email
          ? medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.email
          : medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.emailId),
        (depositSchemaFormat.customerInfo.phone =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo),
        (depositSchemaFormat.customerInfo.address =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.address),
        (depositSchemaFormat.customerInfo.appUserInfo = medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserInfo),

        (depositSchemaFormat.referralInfo.referralId = ""),
        (depositSchemaFormat.referralInfo.referralType = ""),
        (depositSchemaFormat.referralInfo.clientId = ""),
        (depositSchemaFormat.referralInfo.referralTypeId = ""),
        (depositSchemaFormat.referralInfo.referralName = ""),
        (depositSchemaFormat.referralInfo.contactInfo.address = ""),
        (depositSchemaFormat.referralInfo.contactInfo.email = ""),
        (depositSchemaFormat.referralInfo.contactInfo.phoneNumber = ""),

        (depositSchemaFormat.skus = []),
        (depositSchemaFormat.depositStatus = ""),
        // (depositSchemaFormat.serviceAmount = ""),
        // (depositSchemaFormat.payments = []),
        // depositSchemaFormat.amount = 0 ,
        (depositSchemaFormat.serviceAmount = 0),
        (depositSchemaFormat.amount = 0),
        (depositSchemaFormat.cancelInfo.cancelledAt = ""),
        (depositSchemaFormat.cancelInfo.cancelledBy = ""),
        (depositSchemaFormat.cancelInfo.description = "");
      depositSchemaFormat.checkoutId = null

      depositSchemaFormat.employerInfo.employerId =
        medexDeposit?.data?.ahllVisit?.employerInfo?.employerId;
      depositSchemaFormat.employerInfo.employerName =
        medexDeposit?.data?.ahllVisit?.employerInfo?.employerName;
      depositSchemaFormat.employerInfo.documents =
        medexDeposit?.data?.ahllVisit?.employerInfo?.documents;
      // (depositSchemaFormat.employerInfo.employerAddress = medexDeposit?.data?.ahllVisit?.employerInfo?.employerAddress)
      depositSchemaFormat.employerInfo.employeeId =
        medexDeposit?.data?.ahllVisit?.employerInfo?.employeeId;

      // (depositSchemaFormat.convertedInfo = []);
      depositSchemaFormat.facilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };

      console.log(depositSchemaFormat, "depositschema format");
      setEmailConfiguration(await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.AHLL_APPROVAL_AUTHORITIES))

      setApiSchemaData(depositSchemaFormat);
    }


    if (depositId) {
      const medexDeposit: any = await depositservice
        .getDepositsByDepositId(depositId)
        .then((res) => {
          localStorage.setItem("depositId", depositId);
          //   setDepositId1(depositId)
          console.log(res?.data?.depositData, `Deposit data api call`);

          (depositSchemaFormat.depositId = depositId),
            depositSchemaFormat.depositDisplayId = res?.data?.depositData?.depositDisplayId,
            (depositSchemaFormat.clientId = ""),
            (depositSchemaFormat.depositStatus =
              res?.data?.depositData?.depositStatus),
            (depositSchemaFormat.customerInfo.medexUID =
              res?.data?.depositData?.customerInfo?.medexUID),
            (depositSchemaFormat.customerInfo.appUserId =
              res?.data?.depositData?.customerInfo?.appUserId),
            (depositSchemaFormat.customerInfo.appUserDisplayId =
              res?.data?.depositData?.customerInfo?.appUserDisplayId),
            (depositSchemaFormat.customerInfo.fullName =
              res?.data?.depositData?.customerInfo?.fullName),
            (depositSchemaFormat.customerInfo.dobInEpoch =
              res?.data?.depositData?.customerInfo?.dobInEpoch),
            (depositSchemaFormat.customerInfo.gender =
              res?.data?.depositData?.customerInfo?.gender),
            (depositSchemaFormat.customerInfo.email =
              res?.data?.depositData?.customerInfo?.email),
            (depositSchemaFormat.customerInfo.phone = res?.data?.depositData
              ?.customerInfo?.mobileNo
              ? res?.data?.depositData?.customerInfo?.mobileNo
              : res?.data?.depositData?.customerInfo?.phone),
            (depositSchemaFormat.customerInfo.address =
              res?.data?.depositData?.customerInfo?.address),
            (depositSchemaFormat.customerInfo.appUserInfo =
              res?.data?.depositData?.customerInfo?.appUserInfo),

            (depositSchemaFormat.referralInfo.referralId =
              res?.data?.depositData?.referralInfo?.referralId),
            (depositSchemaFormat.referralInfo.referralType =
              res?.data?.depositData?.referralInfo?.referralType),
            (depositSchemaFormat.referralInfo.referralTypeId =
              res?.data?.depositData?.referralInfo?.referralTypeId),
            (depositSchemaFormat.referralInfo.referralName =
              res?.data?.depositData?.referralInfo?.referralName),
            (depositSchemaFormat.referralInfo.clientId =
              res?.data?.depositData?.referralInfo?.clientId),
            (depositSchemaFormat.referralInfo.contactInfo.address =
              res?.data?.depositData?.referralInfo?.contactInfo?.address),
            (depositSchemaFormat.referralInfo.contactInfo.email =
              res?.data?.depositData?.referralInfo?.contactInfo?.email),
            (depositSchemaFormat.referralInfo.contactInfo.phoneNumber =
              res?.data?.depositData?.referralInfo?.contactInfo?.phoneNumber),

            (depositSchemaFormat.skus = res?.data?.depositData?.skus),

            (depositSchemaFormat.employerInfo.documents = res?.data?.depositData?.employerInfo?.documents),
            (depositSchemaFormat.employerInfo.employerId = res?.data?.depositData?.employerInfo?.employerId),
            (depositSchemaFormat.employerInfo.employeeId = res?.data?.depositData?.employerInfo?.employeeId),
            (depositSchemaFormat.employerInfo.employerName = res?.data?.depositData?.employerInfo?.employerName),
            (depositSchemaFormat.employerInfo.employerAddress = res?.data?.depositData?.employerInfo?.employerAddress),



            (depositSchemaFormat.serviceAmount =
              res?.data?.depositData?.serviceAmount),
            (depositSchemaFormat.payments = res?.data?.depositData?.payments),

            depositSchemaFormat.convertedInfo = res?.data?.depositData?.convertedInfo;
          // (depositSchemaFormat.convertedInfo.convertedAt =
          //   res?.data?.depositData?.metaData?.convertedAt),
          // (depositSchemaFormat.convertedInfo.convertedBy =
          //   res?.data?.depositData?.metaData?.convertedBy),
          // (depositSchemaFormat.convertedInfo.description = ""),

          (depositSchemaFormat.cancelInfo.cancelledAt =
            res?.data?.depositData?.cancelInfo?.cancelledAt),
            (depositSchemaFormat.cancelInfo.cancelledBy =
              res?.data?.depositData?.cancelInfo?.cancelledBy),
            (depositSchemaFormat.cancelInfo.description = "");
          depositSchemaFormat.facilityInfo = {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName:
              loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          };
          depositSchemaFormat.amount = res?.data?.depositData?.amount;
          depositSchemaFormat.checkoutId = null
          console.log(res?.data?.depositData, "depositschema format");
          setTableItemData(res?.data?.depositData?.skus);
          setApiSchemaData(depositSchemaFormat);
          // depositSkus.push(res?.data?.depositData?.skus);
          setDepositSkus(res?.data?.depositData?.skus);
          // console.log(callingPreference?.data?.preferences,'preference response')
        });

      setEmailConfiguration(await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.AHLL_APPROVAL_AUTHORITIES))
    }
  };
  console.log(apiSchemaData, `depositschema format123`);

  const canceRefund = () => {
    Router.push({
      pathname: "creditNote",
      query: { orderId },
    });
  };
  const CreateDepositsData = () => {
    console.log(apiSchemaData, "api schema in create order");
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

  console.log(tableItemData, "BeforePayMent")
  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    orderRefId: apiSchemaData?.depositId ? apiSchemaData?.depositId : "",
    lineItems: tableItemData,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${apiSchemaData?.depositId}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${apiSchemaData?.depositId}`,
    webhookUrl: depositservice.successCallback(),
    customerInfo: {
      customerId: apiSchemaData?.customerInfo?.appUserId,
      firstName:
        apiSchemaData?.customerInfo?.fullName?.split(" ").length > 0
          ? apiSchemaData?.customerInfo?.fullName?.split(" ")[0]
          : apiSchemaData?.customerInfo?.fullName,
      lastName:
        apiSchemaData?.customerInfo?.fullName?.split(" ").length > 1
          ? apiSchemaData?.customerInfo?.fullName?.split(" ")[1]
          : apiSchemaData?.customerInfo?.fullName,
      email: apiSchemaData?.customerInfo?.email,
      phoneNumber: apiSchemaData?.customerInfo?.phone,
    },
    checkoutAmount: partialAmount
      ? Math.round(partialAmount * 100)
      : Math.round(partialAmount) * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment: false,
    totalDisocuntAmount: 0,
    totalGstAmount: 0,
  };

  console.log(paymentOrderCreate, `paymentOrderCreate`);

  const createPaymentOrder = async () => {
    if (partialAmount > 0) {
      if (partialAmount > 0 && partialAmount <= apiSchemaData?.totalAmount) {
        if ((tableItemData?.[0]?.itemType === "package" &&
          tableItemData?.[0]?.isFullAmountApplicable === true &&
          (Number(tableItemData?.[0]?.netValue) * Number(tableItemData?.[0]?.quantity)) ==
          Number(partialAmount)) || tableItemData?.[0]?.itemType === "item" ||
          tableItemData?.[0]?.itemType === "sku" || tableItemData?.[0]?.itemType === "service" ||
          tableItemData?.[0]?.itemType === "custom" || tableItemData?.[0]?.itemType === "consultation" ||
          (tableItemData?.[0]?.itemType === "package" && tableItemData?.[0]?.isFullAmountApplicable !== true)
        ) {
          if (visitId) {
            console.log(paymentOrderCreate, `apiSchemaData`);
            depositservice.createDeposit(apiSchemaData).then((res) => {

              // let depositId = res?.data?.depositId;
              paymentOrderCreate.orderRefId = res?.data?.depositId;
              //apiSchemaData.depositId = res?.data?.depositId;
              paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${res?.data?.depositId}`
              paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/Deposits/createDeposit?depositId=${res?.data?.depositId}`
              paymentOrderCreate.checkoutAmount = partialAmount
                ? Math.round(partialAmount * 100)
                : 0;

              console.log(paymentOrderCreate, "checkoutId 111");
              checkoutService.paymentCheckoutCreate(paymentOrderCreate).then(
                (res) => {
                  if (res?.data?.status === "Success") {
                    console.log(res?.data, "paymentcheckout")
                    apiSchemaData.checkoutId = res?.data?.order?.checkoutId;
                    let razorpayLink = checkoutService.connectRazorpaygateway(
                      res?.data?.checkoutId,
                      apiSchemaData?.customerInfo?.phone,
                      apiSchemaData?.customerInfo?.email,
                      apiSchemaData?.customerInfo?.appUserId,
                      apiSchemaData?.customerInfo?.appUserId,
                    );
                    router.push(razorpayLink);
                  }
                }
              );
              return
            });
          }
          else if (depositId && partialAmount > (apiSchemaData?.amountPaid - apiSchemaData?.amount)) {
            setAlertMessage("You cannot deposit more than " + (apiSchemaData?.amountPaid - apiSchemaData?.amount));
            setOpen(true);
            return
          }
          else {
            if (!apiSchemaData?.checkoutId) {
              checkoutService.paymentCheckoutCreate(paymentOrderCreate).then(
                (res) => {
                  if (res?.data?.status === "Success") {
                    apiSchemaData.checkoutId = res?.data?.order?.checkoutId;
                    let razorpayLink = checkoutService.connectRazorpaygateway(
                      res?.data?.checkoutId,
                      apiSchemaData?.customerInfo?.phone,
                      apiSchemaData?.customerInfo?.email,
                      apiSchemaData?.customerInfo?.appUserId,
                      apiSchemaData?.customerInfo?.appUserId
                    );
                    router.push(razorpayLink);
                  }
                })
            }
          }
        }
        else {
          setAlertMessage("You cannot deposit less than " + apiSchemaData?.totalAmount);
          setOpen(true);
        }

      }
      else {
        setAlertMessage("You cannot deposit more than " + apiSchemaData?.totalAmount);
        setOpen(true);
      }
    }
    else {
      setAlertMessage("Please enter Deposit amount");
      setOpen(true);
    }
  };
  const updateHandler = async () => {
    depositservice.createDeposit(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.depositId = res?.data?.depositId;
        setDepositId1(res?.data?.depositId);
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
  };
  console.log(apiSchemaData, "apiSchemaDataapiSchemaData11");
  const partialAmountChange = async (e: any) => {
    setpartialAmount(e.target.value);
  };
  useEffect(() => {
    getDeposit();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  console.log(depositId, depositSkus, `depositIddepositId`);
  return (
    <>
      <div>
        <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
      </div>
      <BillActionCenter
        // ApiData={apiSchemaData}
        // partialAmountChange={partialAmountChange}
        // createPaymentOrder={createPaymentOrder}
        // visitId={visitId}
        // depositId={depositId}

        ApiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        updateHandler={updateHandler}
        //EstimateHandler={EstimateHandler}
        partialAmountChange={partialAmountChange}
        canceRefund={canceRefund}
        // partialPayHandler={partialPayHandler}
        hidecancel={hidecancel}
        setHideCancel={setHideCancel}
        tableItemData={tableItemData}
        createPaymentOrder={createPaymentOrder}
        emailConfiguration={emailConfiguration}

      //ReviewButtonHandler={ReviewButtonHandler}
      />
      <BillCustomerInfo customerDetails={apiSchemaData} />

      {/* {apiSchemaData?.employerInfo?.employerId === null ||
      apiSchemaData?.employerInfo?.employerId === undefined ||
      apiSchemaData?.employerInfo?.employerId === "" ? null : (
        <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
      )} */}

      <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />

      <BillAddItem
        apiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        setTableItemData={setTableItemData}
        depositSkus={depositSkus}
        setDepositSkus={setDepositSkus}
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
        ApiData={apiSchemaData}
        selectedOrderItems={selectedOrderItems}
        depositTotal={depositTotal}
        depositSkus={depositSkus}
      />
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
