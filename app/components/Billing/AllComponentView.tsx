// @ts-nocheck

import Billinfo from "./Billinfo";
import jsPDF from "jspdf";
import Modal from "../Billing/Modal";


import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import iamService from "../../services/iam.service";
import Router from "next/router";

import iam from "../../services/iam.service";
import { date } from "yup";
import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";
import EstimationInvoice from "../InvoiceTemplates/templates"

const AllComponentView = ({ disablePost, orderId, reOpenStatus }: any) => {
  const isCorporateNames = ["APLOLLO", "IBM", "TCS", "HNG"];
  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;
  const dateStr = currentDate;
  const date = new Date(dateStr);
  const timestampInMs = date.getTime();
  const unixTimestamp = Math.floor(timestampInMs / 1000);
  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [showModal, setShowModal] = useState(false);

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
  const [facilityName, setFacilityName] = useState(loggedInUser?.decodedTokenInfo?.facility?.facilityName);
  const [visitId, setVisitId] = useState();
  const [finalizedDate, setFinalizedDate] = useState("");
  // const [searchValue, setSearchValue] = useState();
  const [rateCardId, setRateCardId] = useState(null);
  const [rateCardName, setRateCardName] = useState("");
  const [userInfo, setUserInfo] = useState();
  const [rateCard, setRateCard] = useState([]);
  const [orderDate, setOrderDate] = useState("");
  const [rateCardData, setRateCardData] = useState();
  const [agreementLineItems, setAgreementLineItems] = useState();
  const [stateForRateCard, setStateForRateCard] = useState(false);
  const [patientId, setPatientId] = useState();
  const [itemsOfSelectedRateCard, setItemsOfSelectedRateCard] = useState("");
  const [employerDetails, setEmployerDetails] = useState();
  const [sponsorToPay, setSponserToPay] = useState(0);
  const [netAmountToPay, setNetAmountToPay] = useState(0);
  const [sponsorToPayInVisit, setSponsorToPayInVisit] = useState(0);
  const [netAmountToPayInVisit, setNetAmountToPayInVisit] = useState(0);
  const [transactionHistoryPayment, setTransactionHistoryPayment] = useState(0);
  const [corporateStatusFlag, setcorporateStatusFlag] = useState<boolean>();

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

  function createMarkup(data) {
    return {__html: '<div><div><input type="text"/><h1>${data}</div></div>'};
  }

  const openmodal = async () => {
    if(tableItemData.length > 0) {
      setShowModal(true);
    }
    else{
      alert("please select a rate card")
    }
    
  };

  //**************** Getting Query From The Router Params  ******************/
  console.log(getStatus, "status of ordr");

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
        let settinSponsorToPay = GettingAxios?.data?.orders?.employerInfo
          ?.sponsorshipPercent
          ? (GettingAxios?.data?.orders?.totalAmount *
              GettingAxios?.data?.orders?.employerInfo?.sponsorshipPercent) /
            100
          : 0;
        setSponserToPay(Math.round(settinSponsorToPay));
        setcorporateStatusFlag(
          GettingAxios?.data?.orders?.employerInfo?.employerAgreementId
            ? true
            : false
        );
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
  //getting transactionHistoyrPayment
  const getTrasactionHistoryPayment = () => {
    let transactionHistory = apiData?.payments
      ? apiData?.payments?.reduce(function (accumulator: any, item: any) {
          return Number(accumulator) + Number(item?.paymentAmount);
        }, 0) / 100
      : 0;
    setTransactionHistoryPayment(transactionHistory);
    let netAmountToPay = apiData?.employerInfo?.sponsorshipPercent
      ? Number(apiData?.totalAmount) -
        (Number(apiData?.totalAmount) *
          Number(apiData?.employerInfo?.sponsorshipPercent)) /
          100 -
        Number(transactionHistory)
      : Number(apiData?.totalAmount) - Number(transactionHistory);
    setNetAmountToPay(Math.round(netAmountToPay));
  };

  console.log(netAmountToPay, "net amount to pay");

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
    setRateCardName(tableItemData[0]?.rateCard?.rateCardName);
  }, [stateForRateCard]);

  useEffect(() => {
    let settingSponsorToPayInVisit = itemPrice
      ? (itemPrice * selectedEmployerSettings?.sponsorshipPercent) / 100
      : 0;
    setSponsorToPayInVisit(
      settingSponsorToPayInVisit ? Math.round(settingSponsorToPayInVisit) : 0
    );
    let settingNetAmountInVisit = sponsorToPayInVisit
      ? itemPrice - sponsorToPayInVisit
      : itemPrice;
    setNetAmountToPayInVisit(Math.round(settingNetAmountInVisit));
  }, [itemPrice, sponsorToPayInVisit]);

  console.log(itemPrice, "item price in visit");
  useEffect(() => {
    getTrasactionHistoryPayment();
  }, [apiData]);
  const canceRefund = () => {
    Router.push({
      pathname: "creditNote",
      query: { orderId },
    });
  };

  //**************** Creating Main API Schema for all Comonents  Starts ******************/
  let transactionStatus = false;
  if (visitId && apiData?.status) {
    transactionStatus = true;
  }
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
      employerId: selectedEmployerSettings?.employerInfo?.employerId,
      employerName: selectedEmployerSettings?.employerInfo?.employerName,
      employeeIdentityDocuments: selectedEmployerSettings?.documents,
      employerAgreementId: selectedEmployerSettings?.agreementId,
      employerAgreementName: selectedEmployerSettings?.agreementName,
      sponsorshipPercent: selectedEmployerSettings?.sponsorshipPercent,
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
    amountPaid: Number(transactionHistoryPayment) + Number(partialAmount),
    openInfo: {
      openedAt: queryId ? unixTimestamp : apiData?.openInfo?.openedAt,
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
  console.log(apiSchema, "api schema passing");
  //**************** Creating Main API Schema for all Comonents  Starts ******************/
  console.log(itemPrice, "amount passing in visit");
  console.log(patientDetails, "patient details in all vicw");
  console.log("apiSchema", apiSchema);
  console.log(selectedEmployerSettings, "selectedEmployerSettings");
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
    redirectUrl: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/paymentsuccess`,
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
      console.log(JSON.stringify(res), "res");
      if (res?.data?.status == "Success") {
        apiSchema.orderId = res?.data?.orderId;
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
    queryId ? CreateOrdersData() : "";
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
    if (e.target.value > netAmountToPay) {
      alert("you are paying more than the bill amount");

      e.target.value = netAmountToPay || netAmountToPayInVisit;
    }
    //   if (e.target.value > netAmountToPayInVisit) {
    //     alert("you are paying more than the bill amount");
    //     e.target.value = netAmountToPayInVisit;
    //   }
  };
  console.log(netAmountToPayInVisit, "net amount to pay in visit");
  const itemData =  tableItemData.map((itemData: any,idx:any) =>(

		`
		
    <tr key=${idx} class="min-height-20 center">
    <td>${idx+1}</td>
    <td>${itemData.itemName}</td>
    <td>${itemData?.itemDescription}</td>
    <td>${itemData?.itemCode}</td>
    <td>${itemData?.quantity}</td>
    <td>${itemData?.unitPrice}</td>
    <td>${itemData?.price}</td>
    <td>0.00</td>
    <td>0.00</td>
    <td>0.00</td>
    <td> 0.00
         </td>
    <td>0.00</td>
    <td>${itemData?.price}</td>
    
    
</tr>
    
    `
	  )) 

console.log(orderDate , `tableItemDAta`)
  const invoiceGenerator = () => {
    const itemData =  tableItemData.map((itemData: any,idx:any) =>(

      `
      <tr key=${idx} style="width:100%; "  >
      <td style=" font-size:10px; text-align:center; font-family: Tahoma, sans-serif; overflow: hidden; height:30px; 
      white-space: nowrap;  margin: 0.7em; font-weight:normal; padding-right:5em ">${idx+1}</td>
      <td style=" font-size:10px; text-align:center; font-family: Tahoma, sans-serif; font-weight:normal; margin: 0.7em; padding-right:5em; height:30px;" >${itemData?.group?.groupName}</td> 
      <td style=" font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal;  margin: overflow: hidden; height:30px;
       0.7em; padding-right:5em; width:30px; "  >${itemData?.itemName}</td>
      <td style=" font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal; margin: overflow: hidden; height:30px;
       0.7em; padding-right:-4em" >${itemData?.unitPrice}</td>
      <td style=" font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal; margin: 0.7em; text-align:center; padding-right:4em; height:30px;" >${itemData?.quantity}</td>
      <td style="font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal; margin: 0.7em; padding-right:4em; height:30px;" >${itemData?.price}</td>
      </tr>
      
      `
      )) 
  

    const content = EstimationInvoice(patientDetails, tableItemData,itemPrice,itemData, sponsorToPay, netAmountToPayInVisit, orderDate, refferdName, loggedInUser?.decodedTokenInfo?.facility?.facilityName) ;
    
    //const content = atob(bs64);

    let doc = new jsPDF("p", "pt","a4");
    doc.setProperties({
      title: 'Estimation Bill',
           
      creator: 'AhLL'
     });
    
        doc.html(content, {
      
      x: 28,
      y: 18,
      html2canvas: {
          scale: 0.95,
      },
      
      callback: (pdf) => {
        
        //doc.output("dataurlnewwindow");
        doc.save("estimationBill")
      },
    });
  
      // alert("please Select a Item")
    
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
          currentDate={currentDate}
          agreementLineItems={agreementLineItems}
          setAgreementLineItems={setAgreementLineItems}
          corporateStatusFlag={corporateStatusFlag}
          setcorporateStatusFlag={setcorporateStatusFlag}
          setItemPrice={setItemPrice}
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
          setpartialAmount={setpartialAmount}
          agreementLineItems={agreementLineItems}
          setAgreementLineItems={setAgreementLineItems}
          corporateStatusFlag={corporateStatusFlag}
        />
      </div>

      <div className="mb-4">
        {visitId ? null : <TransactionHistory apiData={apiData} />}
      </div>
      <div className="mb-4">
        <BillTotal
          disablePost={disablePost}
          ApiData={apiData}
          itemPrice={Number(itemPrice)}
          tableItemData={tableItemData}
          sponsorToPay={Number(sponsorToPay)}
          netAmountToPay={Number(netAmountToPay)}
          selectedEmployerSettings={selectedEmployerSettings}
          sponsorToPayInVisit={Number(sponsorToPayInVisit)}
          netAmountToPayInVisit={Number(netAmountToPayInVisit)}
          transactionHistoryPayment={Number(transactionHistoryPayment)}
        />
        {netAmountToPay <= 0 ? null : (
          <div className="sm:grid sm:grid-cols-3 sm:gap-1 sm:items-start  sm:pt-5">
            <label
              htmlFor="country"
              className="block text-sm text-right font-small text-gray-700 sm:mt-px sm:pt-2"
            >
              Pay Amount :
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
              {visitId ? "Save" : "Update"}
            </button>
            
            {visitId ?
            <button
            onClick={openmodal}
            className="inline-flex justify-center m-4 py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"

          >
            estimate</button>
            
             
             : ""}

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
              {"Check Out"}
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
        {/* {getStatus === "closed" ? (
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
        ) : null} */}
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
        <Modal
            title="AddItem"
            onClose={() => setShowModal(false)}
            show={showModal} 
          >
            <iframe srcDoc={ EstimationInvoice(patientDetails, tableItemData,itemPrice,itemData, sponsorToPay, netAmountToPayInVisit, orderDate, refferdName, loggedInUser?.decodedTokenInfo?.facility?.facilityName) } height="550px" width="100%"/>
            
           
           <button onClick={invoiceGenerator}>download</button>
            
          </Modal>
      </div>
    </div>
  );
};
export default AllComponentView;
