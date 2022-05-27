// @ts-nocheck

import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import iamService from "../../services/iam.service";

import iam from "../../services/iam.service";
import { date } from "yup";
import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";

const AllComponentView = ({ disablePost, orderId, reOpenStatus }: any) => {
  const isCorporateNames = ["APLOLLO", "IBM", "TCS", "HNG"];
  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;
  let currentDateInUnix = Math.floor(new Date() / 1000);
  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [apiData, setApiData] = useState<any>([]);
  const [tableItemData, setTableItemData] = useState([]);
  const [getStatus, setGetStatus] = useState();
  const [cancelReason, setCancelReason] = useState("");
  const [patientDetails, setPatientDetails] = useState();
  const [itemPrice, setItemPrice] = useState("00");
  const [itemList, setItemList] = useState([]);
  const [paymentMode, setPaymentMode] = useState("unpaid");
  const [getPlanType, setPlanType] = useState("");
  const [planTypeId, setPlanId] = useState("");
  const [planName, setPlanName] = useState("");
  const [planNameId, setPlanNameId] = useState("");
  const [refferdId, setRefferdId] = useState(101);
  const [refferdName, setRefferdName] = useState("Self");
  const [refferdDoctor, setRefferdDocor] = useState("");
  const [refferdDoctorId, setRefferdDocorId] = useState("");
  const [facilityID, setFacilityID] = useState("");
  const [facilityName, setFacilityName] = useState("");
  const [visitId, setVisitId] = useState();
  const [finalizedDate, setFinalizedDate] = useState("");
  // const [searchValue, setSearchValue] = useState();
  const [rateCardId, setRateCardId] = useState(null);
  const [rateCardName, setRateCardName] = useState("");
  const [userInfo, setUserInfo] = useState();
  const [rateCard, setRateCard] = useState([]);
  const [orderDate, setOrderDate] = useState("");
  const [rateCardData, setRateCardData] = useState();
  // const [isCorporateName, setIsCorporateNames] = useState(isCorporateNames);
  const [stateForRateCard, setStateForRateCard] = useState(false);
  const [patientId, setPatientId] = useState();
  const [itemsOfSelectedRateCard, setItemsOfSelectedRateCard] = useState("");
  const [employerDetails, setEmployerDetails] = useState();
  const [sponsorToPay, setSponserToPay] = useState();
  const [netAmountToPay, setNetAmountToPay] = useState();
  const [sponsorToPayInVisit, setSponsorToPayInVisit] = useState(0);
  const [netAmountToPayInVisit, setNetAmountToPayInVisit] = useState(0);
  const [selectedEmployerDetails, setSelectedEmployerDetails] = useState({
    employeId: null,
    employeName: null,
  });
  const [isRetail, setIsRetail] = useState(() =>
    apiData?.employerInfo ? false : true
  );
  const [selectedEmployerSettings, setSelectedEmployerSettings] = useState<any>(
    []
  );
  const [partialAmount, setpartialAmount] = useState(0);
  console.log(selectedEmployerDetails, "isCorporateNamesText");
  const itemsDataList: any = [];

  //**************** Getting Query From The Router Params  ******************/

  const queryId: any = router.query?.visitId;
  let vistId: any;
  let objOrderId: any = router.query.orderId;

  console.log(apiData, " api data in allview");

  //**************** getting Oder By Id and Visit Id function Starts ******************/
  console.log(refferdDoctor, refferdName, "reffered doctor name");
  const getData = async () => {
    try {
      let GettingAxios;

      if (router.query.orderId) {
        GettingAxios = await AHLLBilling.getOrdersByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );

        setApiData(GettingAxios?.data?.orders);
        let apiDataItemList = GettingAxios.data.orders.lineItems;
        // setSponserToPay(
        //   GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent
        //     ? (GettingAxios?.data?.orders?.totalAmount *
        //         GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent) /
        //         100
        //     : 0
        // );
        // let transactionHistory =
        //   GettingAxios?.data?.orders?.payments.reduce(function (
        //     accumulator: any,
        //     item: any
        //   ) {
        //     return Number(accumulator) + Number(item?.paymentAmount);
        //   },
        //   0) / 100;
        // console.log("transactionHistory", transactionHistory);
        // setNetAmountToPay(
        //   GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent
        //     ? GettingAxios?.data?.orders?.totalAmount -
        //         (GettingAxios?.data?.orders?.totalAmount *
        //           GettingAxios?.data?.orders?.employerInfo
        //             ?.sponsorshipPercent) /
        //           100 -
        //         transactionHistory
        //     : GettingAxios?.data?.orders?.totalAmount - transactionHistory
        // );
        if (GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent === undefined || GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent === null) {          
          setNetAmountToPay(apiDataItemList.reduce(function (accumulator: any, item: any) {
            return (
              Number(accumulator) + Number(item?.unitPrice) * item?.quantity
            );
          }, 0))
          setSponserToPay(0);
        }
        else {
          setSponserToPay(
            GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent
              ? (GettingAxios?.data?.orders?.totalAmount *
                GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent) /
              100
              : 0
          );
          setNetAmountToPay(
            GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent
              ? GettingAxios?.data?.orders?.totalAmount -
              (GettingAxios?.data?.orders?.totalAmount *
                GettingAxios?.data?.orders?.employerInfo
                  ?.sponsorshipPercent) /
              100 -
              transactionHistory
              : GettingAxios?.data?.orders?.totalAmount - transactionHistory
          );
        }
        if (GettingAxios?.data?.orders?.payments === undefined || GettingAxios?.data?.orders?.payments == null) {
        }
        else {
          let transactionHistory =
            GettingAxios?.data?.orders?.payments.reduce(function (
              accumulator: any,
              item: any
            ) {
              return Number(accumulator) + Number(item?.paymentAmount);
            },
              0) / 100;
          console.log("transactionHistory", transactionHistory);
        }
        setRateCardId(GettingAxios?.data?.orders?.rateCardInfo?.rateCardId);
        setPatientId(GettingAxios?.data?.orders?.customerInfo?.appUserId);
        setGetStatus(GettingAxios.data.orders?.status);
        // setPlanType(GettingAxios.data.ahllOrder?.planType?.planName);
        // setVisitId(GettingAxios.data.ahllOrder.vistId);
        
        setPatientDetails(GettingAxios.data.orders.customerInfo);
        setTableItemData(apiDataItemList ? apiDataItemList : []);

        for (var i = 0; i < tableItemData.length; i++) {
          itemsDataList.push(tableItemData[i]);
        }

        //**************** Date Handler Function From reUsble Function Component starts  ******************/
        const dateHandler = await dateHandlerfunction(
          GettingAxios?.data?.ahllOrder
        );
        setOrderDate(dateHandler[0]);
        setFinalizedDate(dateHandler[1]);
        //**************** Date Handler Function From reUsble Function Component Ends  ******************/

        let apiDataPtientDetais = GettingAxios.data.orders.customerInfo;
        setItemList(apiDataItemList);
        setStateForRateCard(true);
        apiDataPtientDetais.map((patientDetails: any, idx: any) => {
          console.log(patientDetail, "PatientDetail");
          setItemPrice(
            apiDataItemList.reduce(function (accumulator: any, item: any) {
              return (
                Number(accumulator) + Number(item?.unitPrice) * item?.quantity
              );
            }, 0)
          );
        });
      }
      if (queryId) {
        vistId = queryId;

        GettingAxios = await AHLLBilling.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );

        //**************** Date Handler Function From reUsble Function Component starts  ******************/
        const dateHandler = await dateHandlerfunction(
          GettingAxios?.data?.ahllOrder
        );
        setOrderDate(dateHandler[0]);
        // setFinalizedDate(dateHandler[1]);
        //**************** Date Handler Function From reUsble Function Component Ends  ******************/

        setApiData(GettingAxios.data.ahllVisit);
        setPatientId(GettingAxios.data.ahllVisit.patientId);

        setGetStatus("open");
        setPlanType(GettingAxios.data.ahllVisit?.planType?.planName);
        setVisitId(queryId);
        let apiDataItemList = GettingAxios.data.ahllVisit.itemList;
        setTableItemData(apiDataItemList ? apiDataItemList : []);
        for (var i = 0; i < tableItemData.length; i++) {
          itemsDataList.push(tableItemData[i]);
        }

        let apiDataPtientDetais = GettingAxios.data.ahllVisit.patientDetails;
        setItemList(apiDataItemList);
        apiDataPtientDetais.map((patientDetails: any, idx: any) => {
          setPatientDetails(patientDetails);
        });

        setItemPrice(
          apiDataItemList.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.price * item?.quantity);
          }, 0)
        );
      }
    } catch (error: any) {
      console.log(error.message);
    }
  };
  console.log(netAmountToPay, "net amount to pay in order id");
  useEffect(() => {
    setSponsorToPayInVisit(
      (itemPrice *
        selectedEmployerSettings?.aggrementDetails?.sponsorShipPercent) /
        100
    );
    setNetAmountToPayInVisit(
      sponsorToPayInVisit ? itemPrice - sponsorToPayInVisit : 0
    );
  }, [itemPrice, sponsorToPayInVisit]);
  console.log(
    sponsorToPayInVisit,
    netAmountToPayInVisit,
    "payment in all view"
  );

  console.log(itemPrice, "item price for retail");
  //**************** getting Oder By Id and Visit Id function Ends ******************/

  //**************** getting User Facility ID  function Starts ******************/
  const cardDataHandler = async () => {
    const facilityIdFromLoggedInUser = await iam.getFacilityByFacilityId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setRateCard(facilityIdFromLoggedInUser?.data?.facility?.rateCards);
  };

  const callEmployerService = async () => {
    const getEmployerDetail = await iamService.getEmployers();
    setEmployerDetails(getEmployerDetail?.data?.employers);
    console.log(getEmployerDetail, "empllyer service called");
    // setEmployerDetails()
  };
  console.log(patientDetails?.fullName, "full name in order id");
  //**************** getting User Facility ID  function Ends ******************/

  //**************** getting User App User ID  function Starts ******************/
  //**************** getting User App User ID  function StEndsarts ******************/
  useEffect(() => {
    getData();
    cardDataHandler();
    callEmployerService();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  console.log(patientDetails?.appUserId, "patient id all view");
  useEffect(() => {
    // setRateCardId(tableItemData[0]?.rateCard?.rateCardId);
    setRateCardName(tableItemData[0]?.rateCard?.rateCardName);
  }, [stateForRateCard]);

  const canceRefund = () => {
    alert("cancel and refund");
  };
  console.log(getStatus, "get status");
  console.log(sponsorToPay, "sponser pay");

  //**************** Creating Main API Schema for all Comonents  Starts ******************/
  console.log(currentDate, "current date");
  let transactionStatus = false;
  if (visitId && apiData?.status) {
    transactionStatus = true;
  }
  console.log(transactionStatus, "transcation status");
  const apiSchema = {
    clientId: "",
    status: getStatus ? getStatus : "open",
    orderId: queryId ? "" : router.query?.orderId,
    customerInfo: {
      medexUid: queryId ? apiData?.patientId : apiData?.customerInfo?.medexUid,
      appUserId: queryId
        ? apiData?.patientId
        : apiData?.customerInfo?.appUserId,
      appUserDisplayId: queryId
        ? apiData?.patientId
        : apiData?.customerInfo?.appUserDisplayId,
      fullName: queryId
        ? patientDetails?.patientName
        : apiData?.customerInfo?.fullName,
      age: queryId ? patientDetails?.age : apiData?.customerInfo?.age,
      gender: queryId ? patientDetails?.gender : apiData?.customerInfo?.gender,
      email: queryId ? patientDetails?.emailId : apiData?.customerInfo?.email,
      phone: queryId ? patientDetails?.mobileNo : apiData?.customerInfo?.phone,
      address: queryId
        ? patientDetails?.address
        : apiData?.customerInfo?.address,
      uhid: queryId ? patientDetails?.uhid : apiData?.customerInfo?.uhid,
    },
    facilityInfo: {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    },
    referralInfo: {
      referrerId: refferdId,
      referrerType: "",
      referrerName: refferdName,
    },
    //patientId: apiData?.patientId,
    employerInfo: {
      employerId: selectedEmployerSettings?.employerId,
      employerName: selectedEmployerSettings?.employerName,
      employeeIdentityDocuments:
        selectedEmployerSettings?.aggrementDetails?.Uploadeddocuments,
      employerAgreementId:
        selectedEmployerSettings?.aggrementDetails?.aggrementId,
      employerAgreementName:
        selectedEmployerSettings?.aggrementDetails?.aggrementName,
      sponsorshipPercent:
        selectedEmployerSettings?.aggrementDetails?.sponsorShipPercent,
    },
    rateCardInfo: {
      rateCardId: rateCardId,
      rateCardName: rateCardName,
    },
    lineItems: tableItemData,

    // referredBy: {
    //   referredId: refferdId,
    //   referredby: refferdName,
    //   referrerDoctorId: refferdDoctorId,
    //   referrerDoctor: refferdDoctor,
    // },
    // planType: {
    //   planTypeId: planTypeId,
    //   planType: getPlanType,
    //   planNameId: planNameId,
    //   planName: planName,
    // },
    totalAmount: partialAmount || itemPrice ? itemPrice : apiData?.TotalPrice,
    //orderDate: orderDate,
    employerToPay: queryId ? sponsorToPayInVisit : sponsorToPay,
    customerToPay: queryId ? netAmountToPayInVisit : netAmountToPay,
    amountPaid: "",
    openInfo: {
      openedAt: apiData?.openInfo?.openedAt
        ? apiData?.openInfo?.openedAt
        : currentDateInUnix,
      openedBy: "",
      description: "",
    },
    closedInfo: {
      closedAt: "",
      closedBy: "",
      description: "",
    },
    cancelInfo: {
      cancelledAt: "",
      cancelledBy: "",
      cancelReason: "",
      description: "",
    },
    //discountAmount: apiData?.discountAmount ? apiData?.discountAmount : 0,
    //couponDetails: "0",
    // patientDetails: [
    //   {
    //     patientName: patientDetails?.patientName,

    //     mobileNo: patientDetails?.mobileNo,
    //     emailId: patientDetails?.emailId,
    //     address: patientDetails?.address,
    //   },
    // ],

    //cancelReason: "",
    //reOpenReason: "",
    //finalizedDate: finalizedDate,
    //visitId: apiData?.visitId ? apiData?.visitId : queryId,
    // facilityId: facilityID
    //   ? facilityID
    //   : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    //medexorderId: "",
  };
  //**************** Creating Main API Schema for all Comonents  Starts ******************/
  console.log(itemPrice, "amount passing in visit");
  console.log(patientDetails, "patient details in all vicw");
  console.log("apiSchema", apiSchema);
  console.log(selectedEmployerSettings, "selectedEmployerSettings");
  console.log(currentDateInUnix, "order in unix ");
  const objPackageList: any = [];
  tableItemData?.map((items: any) => {
    const packageschema = {
      packageId: items?.itemId,
      packageName: items?.itemName,
      amountInPaise: items?.price * items?.quantity * 100,
    };
    objPackageList.push(packageschema);
  });
  const comOrderSchema = {
    merchantId: "GPuff1BvjdrgN8",
    packageList: objPackageList,
    redirectUrl: "http://localhost:3000/billing/paymentsuccess",
    userReferenceId: queryId
      ? apiData?.patientId
      : apiData?.customerInfo?.appUserId,
    extraInfo: partialAmount ? partialAmount * 100 : 0,
  };
  console.log(apiData, "comOrderSchema");

  //**************** Updating Order Details  status Function  Starts ******************/
  const updateOrderDetails = () => {
    if (getStatus === "open") {
      if (visitId) {
        CreateOrdersData();
        alert("Created successfully");
      } else {
        UpdateOrdersData();
        alert("Updated successfully");
      }

      router.push("./openBill");
    }
    if (getStatus == "cancelled") {
      UpdateOrdersData();
      alert("Updated successfully");
      router.push("./cancelledBill");
    }
    if (getStatus == "finalized") {
      UpdateOrdersData();
      alert("Updated successfully");
      router.push("./finalisedBill");
    }
    if (getStatus == "closed") {
      createPaymentOrder();
      alert("Updated successfully");
      //router.push("./openBill");
    }
  };
  //**************** Updating Order Details status Function  Ends ******************/

  //**************** Updating Order data by  status Function  starts ******************/
  const CreateOrdersData = () => {
    AHLLBilling.createOrdersData(apiSchema).then((res) => {
      if (res?.data?.status == "Success") {
        if (getStatus == "closed") {
        } else if (getStatus == "cancelled") {
        } else if (getStatus == "cancelled") {
          alert("Updated successfully");
          router.push("./cancelledBill");
        } else if (getStatus == "finalized") {
          alert("Updated successfully");
          router.push("./finalisedBill");
        }
      } else {
        alert("something went wrong");
      }
    });
  };
  const UpdateOrdersData = () => {
    AHLLBilling.updateOrdersData(apiSchema, apiSchema.orderId).then((res) => {
      if (res?.data?.status == "Success") {
        if (getStatus == "closed") {
        } else if (getStatus == "cancelled") {
        } else if (getStatus == "cancelled") {
          alert("Updated successfully");
          router.push("./cancelledBill");
        } else if (getStatus == "finalized") {
          alert("Updated successfully");
          router.push("./finalisedBill");
        }
      } else {
        alert("something went wrong");
      }
    });
  };
  //**************** Updating Order data by  status Function  Ends ******************/

  //**************** Creating Payment OrderFunction  Starts ******************/
  const createPaymentOrder = async () => {
    AHLLBilling.createPaymentsOrder(comOrderSchema).then((res) => {
      if (res?.data?.medexOrderId) {
        apiSchema.medexorderId = res?.data?.medexOrderId;
        localStorage.setItem("orderId", apiSchema?.orderId);
        //UpdateOrdersData();
        if (res?.data?.medexOrderId) {
          let razorpayLink = AHLLBilling.connectRazorpaygateway(
            res?.data?.medexOrderId,
            queryId ? patientDetails?.mobileNo : apiData?.customerInfo?.phone,
            queryId ? patientDetails?.emailId : apiData?.customerInfo?.email,
            queryId ? apiData?.patientId : apiData?.customerInfo?.appUserId
          );
          console.log(razorpayLink, "razorpayLink");
          router.push(razorpayLink);
        }
      }
    });
  };
  //**************** Creating Payment OrderFunction  Ends ******************/
  console.log(getStatus, "status in open bill");
  const updateHandler = async () => {
    if (getStatus == "cancelled" && cancelReason == "") {
      alert("Please say the reason for cancel");
      return;
    }

    if (itemPrice === 0) {
      alert("bill amount cant be zero");
      return;
    }
    if (tableItemData !== null && tableItemData.length === 0) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    if (tableItemData === null) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    updateOrderDetails();
  };
  const partialPayHandler = async () => {
    createPaymentOrder();
  };
  const partialAmountChange = async (e) => {
    setpartialAmount(e.target.value);
  };

  return (
    <div className="overflow-x-hidden">
      <div>
        <Billinfo patientDetails={patientDetails} />
      </div>
      <div>
        <BillingDetails
          loggedInUser={loggedInUser}
          reOpenStatus={reOpenStatus}
          disablePost={disablePost}
          ApiData={apiData}
          getStatus={getStatus}
          setGetStatus={setGetStatus}
          cancelReason={setCancelReason}
          setPaymentMode={setPaymentMode}
          setPlanId={setPlanId}
          itemsOfSelectedRateCard={itemsOfSelectedRateCard}
          setItemsOfSelectedRateCard={setItemsOfSelectedRateCard}
          // userInfo={userInfo}
          getPlanType={getPlanType}
          setPlanType={setPlanType}
          setPlanName={setPlanName}
          setPlanNameId={setPlanNameId}
          setFinalizedDate={setFinalizedDate}
          finalizedDate={finalizedDate}
          rateCardName={rateCardName}
          rateCardId={rateCardId}
          setRateCardId={setRateCardId}
          setTableItemData={setTableItemData}
          setRateCardName={setRateCardName}
          rateCard={rateCard}
          isCorporateNames={isCorporateNames}
          visitId={visitId}
          orderId={orderId}
          tableItemData={tableItemData}
          setOrderDate={setOrderDate}
          orderDate={orderDate}
          employerDetails={employerDetails}
          setEmployerDetails={setEmployerDetails}
          setSelectedEmployerDetails={setSelectedEmployerDetails}
          selectedEmployerDetails={selectedEmployerDetails}
          selectedEmployerSettings={selectedEmployerSettings}
          setSelectedEmployerSettings={setSelectedEmployerSettings}
          isRetail={isRetail}
          setIsRetail={setIsRetail}
        />
        <Reffered
          disablePost={disablePost}
          setRefferdId={setRefferdId}
          setRefferdName={setRefferdName}
          setRefferdDocor={setRefferdDocor}
          setRefferdDocorId={setRefferdDocorId}
          refferdName={refferdName}
          refferdDoctor={refferdDoctor}
        />
      </div>
      <div className="mb-4">
        <ItemsList
          disablePost={disablePost}
          ApiData={apiData}
          rateCardId={rateCardId}
          rateCardName={rateCardName}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setItemList={setItemList}
          itemList={itemList}
          setItemPrice={setItemPrice}
          itemsOfSelectedRateCard={itemsOfSelectedRateCard}
          setItemsOfSelectedRateCard={setItemsOfSelectedRateCard}
          orderId={orderId}
          isRetail={isRetail}
        />
      </div>

      <div className="mb-4">
        {visitId ? null : <TransactionHistory apiData={apiData} />}
      </div>
      <div className="mb-4">
        <BillTotal
          disablePost={disablePost}
          ApiData={apiData}
          itemPrice={itemPrice}
          tableItemData={tableItemData}
          sponsorToPay={sponsorToPay}
          netAmountToPay={netAmountToPay}
          selectedEmployerSettings={selectedEmployerSettings}
          sponsorToPayInVisit={sponsorToPayInVisit}
          netAmountToPayInVisit={netAmountToPayInVisit}
        />
        {netAmountToPay <= apiData?.totalAmount || queryId ? (
          <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
            <label
              htmlFor="country"
              className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
            >
              Partial Amount :
            </label>
            <div className=" sm:mt-0 sm:col-span-1 sm:pr-5">
              <input
                onChange={(e) => partialAmountChange(e)}
                disabled={disablePost}
                type="text"
                name="partialAmount"
                className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              ></input>
            </div>
          </div>
        ) : (
          <p className="text-center font-bold">Total Payment Done</p>
        )}
      </div>
      <div className="flex justify-end">
        {getStatus === "closed" || getStatus === "cancelled" ? null : (
          <div>
            <button
              onClick={updateHandler}
              disabled={disablePost}
              style={{
                backgroundColor: disablePost ? "#6B7AA1" : "",
                pointerEvents: disablePost ? "none" : "initial",
                color: disablePost ? "lightgrey" : "",
              }}
              type="submit"
              className="inline-flex justify-center m-4 py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {visitId ? "Create" : "Update"}
            </button>

            <button
              onClick={partialPayHandler}
              disabled={disablePost}
              style={{
                backgroundColor: disablePost ? "#6B7AA1" : "",
                pointerEvents: disablePost ? "none" : "initial",
                color: disablePost ? "lightgrey" : "",
              }}
              type="submit"
              className="inline-flex justify-center m-4 py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {"Partial Pay"}
            </button>
          </div>
        )}

        {getStatus === "closed" ? (
          <button
            onClick={() => {
              window.print();
            }}
            disabled={disablePost}
            style={{
              backgroundColor: disablePost ? "#6B7AA1" : "",
              pointerEvents: disablePost ? "none" : "initial",
              color: disablePost ? "lightgrey" : "",
            }}
            type="submit"
            className="inline-flex m-4 justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Print Invoice
          </button>
        ) : null}
        {getStatus === "closed" ? (
          <button
            onClick={updateHandler}
            disabled={disablePost}
            style={{
              backgroundColor: disablePost ? "#6B7AA1" : "",
              pointerEvents: disablePost ? "none" : "initial",
              color: disablePost ? "lightgrey" : "",
            }}
            type="submit"
            className="inline-flex m-4 justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Checkout{" "}
          </button>
        ) : null}
        {getStatus === "cancelled" ? (
          <button
            onClick={canceRefund}
            disabled={disablePost}
            style={{
              backgroundColor: disablePost ? "#6B7AA1" : "",
              pointerEvents: disablePost ? "none" : "initial",
              color: disablePost ? "lightgrey" : "",
            }}
            type="submit"
            className="inline-flex m-4 justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Cancel & Refund
          </button>
        ) : null}
      </div>
    </div>
  );
};
export default AllComponentView;
