//
import CustomerInfo from "./CustomerInfo";
import jsPDF from "jspdf";
import Modal from "../Billing/Modal";
import Link from 'next/link';
import { useState } from 'react'
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import iamService from "../../services/iam.service";
import Router from "next/router";



import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";
import { EstimationInvoicePdf, EstimationInvoice } from "../InvoiceTemplates/templates"

import BillRetail from "./BillRetail";
import BillCoorporate from "./BillCoorporate";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import BillAddItem from "./BillAddItem";
import BillActionCenter from "./BillActionCenter";
import Message from "./Message";
import BillCustomerInfo from "./BillCustomerInfo";
import { ChevronRightIcon } from "@heroicons/react/outline";
import { CreditCardOutline } from "heroicons-react";
import DailogBox from "./DailogBox";
import { parse } from "node:path/win32";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const AllComponentView = () => {
  const router = useRouter();
  const [apiSchemaData, setApiSchemaData] = useState();
  const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
  const [partialAmount, setpartialAmount] = useState(0);
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("")
  const [open, setOpen] = useState(false);
  const [totalAmount,setTotalAmoiunt]=useState(0)





  const queryId: any = router.query?.visitId;
  let vistId: any;
  let objOrderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "loggedInUser");

  const apiSchemaFormat = {
    clientId: loggedInUser?.appId,
    status: '',
    orderId: queryId ? null : router.query?.orderId,
    customerInfo: {
      medexUid: '',
      appUserId: '',
      appUserDisplayId: '',
      fullName: '',
      age: '',
      gender: '',
      email: '',
      phone: '',
      address: '',
    },
    facilityInfo: {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    },
    referralInfo: {
      referrerId: '',
      referrerType: '',
      referrerName: '',
      referrerNameId: '',
    },

    employerInfo: {
      employerId: '',
      employerName: '',
      employeeIdentityDocuments: '', //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
      employerAddress: '',
    },
    rateCardInfo: {
      rateCardId: '',
      rateCardName: '',
    },
    agreementInfo: {
      agreementId: '',
      agreementName: ',',
      sponsorshipPercent: '',

    },
    lineItems: [],

    totalAmount: 0,

    employerToPay: 0,
    customerToPay: 0,
    amountPaid: 0,
    openInfo: {
      openedAt: '',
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
    payments: [],
    supportedDocuments: [],
    orderType: ''
  };

  console.log(apiSchemaFormat, "Main Api Data With All Data ")

  const getData = async () => {
    let amountPaid=0
    try {
      if (router.query.orderId) {
        const medexOrder = await AHLLBilling.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => res.data?.order);
        amountPaid=   Number(medexOrder?.amountPaid)
        localStorage.setItem("orderId", objOrderId);
        console.log(medexOrder,"apiSchemaFormat1");
        apiSchemaFormat.orderId = medexOrder?.orderId;
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaFormat.customerInfo.medexUid = medexOrder?.customerInfo.medexUid;
        apiSchemaFormat.customerInfo.appUserId = medexOrder?.customerInfo?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId = medexOrder?.customerInfo?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName = medexOrder?.customerInfo?.fullName;
        apiSchemaFormat.customerInfo.phone = medexOrder?.customerInfo?.phone;
        apiSchemaFormat.customerInfo.email = medexOrder?.customerInfo?.email;
        apiSchemaFormat.customerInfo.age = medexOrder?.customerInfo?.age;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address = medexOrder?.customerInfo?.address;

        apiSchemaFormat.rateCardInfo.rateCardId = medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName = medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.referralInfo.referrerId = medexOrder?.referralInfo?.referrerId;
        apiSchemaFormat.referralInfo.referrerType = medexOrder?.referralInfo?.referrerType;
        apiSchemaFormat.referralInfo.referrerName = medexOrder?.referralInfo?.referrerName;
        apiSchemaFormat.referralInfo.referrerNameId = medexOrder?.referralInfo?.referrerNameId;

        apiSchemaFormat.employerInfo.employerId = medexOrder?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName = medexOrder?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.employeeIdentityDocuments = medexOrder?.employerInfo?.employeeIdentityDocuments; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress = medexOrder?.employerInfo?.employerAddress;

        apiSchemaFormat.agreementInfo.agreementId = medexOrder?.agreementInfo?.agreementId;
        apiSchemaFormat.agreementInfo.agreementName = medexOrder?.agreementInfo?.agreementName;
        apiSchemaFormat.agreementInfo.sponsorshipPercent = medexOrder?.agreementInfo?.sponsorshipPercent;
        apiSchemaFormat.lineItems = medexOrder?.lineItems;

        apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid =amountPaid;
        

        apiSchemaFormat.openInfo.openedAt = medexOrder?.openInfo?.openedAt;
        apiSchemaFormat.openInfo.openedBy = medexOrder?.openInfo?.openedBy;
        apiSchemaFormat.openInfo.description = medexOrder?.openInfo?.description;

        apiSchemaFormat.closedInfo.closedAt = medexOrder?.closedInfo?.closedAt;
        apiSchemaFormat.closedInfo.closedBy = medexOrder?.closedInfo?.closedBy;
        apiSchemaFormat.closedInfo.description = medexOrder?.closedInfo?.description;

        apiSchemaFormat.cancelInfo.cancelledAt = medexOrder?.cancelInfo?.cancelledAt;
        apiSchemaFormat.cancelInfo.cancelledBy = medexOrder?.cancelInfo?.cancelledBy;
        apiSchemaFormat.cancelInfo.cancelReason = medexOrder?.cancelInfo?.cancelReason;
        apiSchemaFormat.cancelInfo.description = medexOrder?.cancelInfo?.description;

        apiSchemaFormat.payments = medexOrder?.payments;
        apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
        apiSchemaFormat.orderType = medexOrder?.orderType;

        setTableItemData(medexOrder?.lineItems);
        setApiSchemaData(apiSchemaFormat);
        console.log(apiSchemaFormat,medexOrder,"apiSchemaFormat order in order id func");
      }
      console.log(amountPaid,"amount paid variable")
      if (queryId) {
        vistId = queryId;
        const medexOrder = await AHLLBilling.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        //**************** Date Handler Function From reUsble Function Component starts  ******************/
        const dateHandler = await dateHandlerfunction(
          medexOrder?.data.orders
        );
        console.log(medexOrder?.data?.ahllVisit, "edexOrder?.data?.ahllVisit")
        apiSchemaFormat.customerInfo.medexUid = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUid;
        apiSchemaFormat.customerInfo.appUserId = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.patientName;
        apiSchemaFormat.customerInfo.phone = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo;
        apiSchemaFormat.customerInfo.email = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.emailId;
        apiSchemaFormat.customerInfo.age = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.age;
        apiSchemaFormat.customerInfo.gender = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
        apiSchemaFormat.customerInfo.address = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address;

        apiSchemaFormat.rateCardInfo.rateCardId = "";
        apiSchemaFormat.rateCardInfo.rateCardName = "";

        apiSchemaFormat.referralInfo.referrerId = "";
        apiSchemaFormat.referralInfo.referrerType = "";
        apiSchemaFormat.referralInfo.referrerName = "";
        apiSchemaFormat.referralInfo.referrerNameId = "";

        apiSchemaFormat.employerInfo.employerId = medexOrder?.data?.ahllVisit?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName = medexOrder?.data?.ahllVisit?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.employeeIdentityDocuments = medexOrder?.data?.ahllVisit?.employerInfo?.employeeIdentityDocuments; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress = medexOrder?.data?.ahllVisit?.employerInfo?.employerAddress;

        apiSchemaFormat.agreementInfo.agreementId = "";
        apiSchemaFormat.agreementInfo.agreementName = "";
        apiSchemaFormat.agreementInfo.sponsorshipPercent = "";
        apiSchemaFormat.lineItems = [];

        apiSchemaFormat.totalAmount = 0;
        apiSchemaFormat.employerToPay = 0;
        apiSchemaFormat.customerToPay = 0;
        apiSchemaFormat.amountPaid = 0;

        apiSchemaFormat.openInfo.openedAt = "";
        apiSchemaFormat.openInfo.openedBy = "";
        apiSchemaFormat.openInfo.description = "";

        apiSchemaFormat.closedInfo.closedAt = "";
        apiSchemaFormat.closedInfo.closedBy = "";
        apiSchemaFormat.closedInfo.description = "";

        apiSchemaFormat.cancelInfo.cancelledAt = "";
        apiSchemaFormat.cancelInfo.cancelledBy = "";
        apiSchemaFormat.cancelInfo.cancelReason = "";
        apiSchemaFormat.cancelInfo.description = "";

        apiSchemaFormat.payments = [];
        apiSchemaFormat.supportedDocuments = [];
        apiSchemaFormat.orderType = medexOrder?.data?.ahllVisit?.orderType;
        apiSchemaFormat.status =''; //MedexOrderStatus.OPEN;

        setApiSchemaData(apiSchemaFormat);
        console.log(apiSchemaData, "apiSchemaData");
      }
    } catch (error: any) {
      console.log(error.message);
    }
  };

  console.log(apiSchemaData,"api schema data first")

  //====================================Create order ===============================
  const CreateOrdersData = () => {
    alert("calling create function")
    console.log(apiSchemaData,"api schema in create order")
    AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        console.log(apiSchemaData.orderId, "apiSchemaData.orderId");
        localStorage.setItem("orderId", apiSchemaData.orderId);
        if (apiSchemaData?.status == "closed") {
        } else if (apiSchemaData?.status == "cancelled") {
        } else if (apiSchemaData?.status == "cancelled") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        } else if (apiSchemaData?.status == "finalized") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
      } else {
        // alert("something went wrong");
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };


  //=====================================update order by orderId===============================
  let paidAmount = apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
    return (
      Number(accumulator) +
      Number(item?.paymentAmount)
    );
  }, 0)
  
  let dueAmount = apiSchemaData?.totalAmount - apiSchemaData?.employerToPay - ((paidAmount ? paidAmount : 0) / 100) - (tableItemData?.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0)) > 0 ? (apiSchemaData?.totalAmount - apiSchemaData?.employerToPay - ((paidAmount ? paidAmount : 0) / 100) - (tableItemData.reduce(function (accumulator: any, item: any) {
    return (
      item?.isCancelled ? (Number(accumulator) +
        Number(item?.unitPrice) * (item?.quantity ? item?.quantity : 1)) : (Number(accumulator) +
          Number(0))
    )
  }, 0))) : 0;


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
      ? apiSchemaData?.patientId
      : apiSchemaData?.customerInfo?.appUserId,
    extraInfo: partialAmount ? partialAmount * 100 : dueAmount ? dueAmount * 100 : 0,
  };


  const updateOpenOrder = () => {
    alert("calling update function")
    AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        if (apiSchemaData?.status == "closed") {
        } else if (apiSchemaData?.status == "cancelled") {
        } else if (apiSchemaData?.status == "cancelled") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        } else if (apiSchemaData?.status == "finalized") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./openBill");
        }
      } else {
        // alert("something went wrong");
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };

  const UpdateOrdersData = () => {
    AHLLBilling.updateOrdersData(apiSchemaData, apiSchemaData.orderId).then((res) => {
      if (res?.data?.status == "Success") {
        if (apiSchemaData?.status == "closed") {
        } else if (apiSchemaData?.status == "cancelled") {
        } else if (apiSchemaData?.status == "cancelled") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./cancelledBill");
        } else if (apiSchemaData?.status == "finalized") {
          // alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          router.push("./finalisedBill");
        }
      } else {
        // alert("something went wrong");
        setTitleDatavalue("something went wrong");
        setOpen(true);
      }
    });
  };


  const createPaymentOrder = async () => {
    queryId ? CreateOrdersData() : "";
    console.log(apiSchemaData,"api schema in create order")
    AHLLBilling.createPaymentsOrder(comOrderSchema).then((res) => {
      if (res?.data?.medexOrderId) {
        apiSchemaData.medexorderId = res?.data?.medexOrderId;
        localStorage.setItem("orderId", apiSchemaData?.orderId);
        //UpdateOrdersData();
        if (res?.data?.medexOrderId) {
          let razorpayLink = AHLLBilling.connectRazorpaygateway(
            res?.data?.medexOrderId,
            queryId ? apiSchemaData?.customerInfo?.phone : apiSchemaData?.customerInfo?.phone,
            queryId ? apiSchemaData?.customerInfo : apiSchemaData?.customerInfo?.email,
            queryId ? apiSchemaData?.patientId : apiSchemaData?.customerInfo?.appUserId
          );
          // console.log(razorpayLink, "razorpayLink");
          router.push(razorpayLink);
        }
      }
    });
  };


  //=====================================update order ===================
  const updateOrderDetails = () => {
    
    if(apiSchemaData?.status===""){
      apiSchemaData.status="open"
    }
    if (apiSchemaData.status === "open") {
      if (router?.query?.visitId) {
        CreateOrdersData();
        // alert("Created successfully");
        setTitleDatavalue("Created Successfully");
        setOpen(true);
      } else {
        // UpdateOrdersData();
        updateOpenOrder();
        // alert("Updated successfully");
        setTitleDatavalue("Updated Successfully");
        setOpen(true);
      }
      // setTitleDatavalue("Updated Successfully");
      // setOpen(true);

      // router.push("./openBill");


    }
    if (apiSchemaData?.status == "cancelled") {
      UpdateOrdersData();
      // alert("Updated successfully");
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == "finalized") {
      UpdateOrdersData();
      // alert("Updated successfully");
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == "closed") {
      createPaymentOrder();
      // alert("Updated successfully");
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      //router.push("./openBill");
    }

  };

  const updateHandler = async () => {
    console.log(apiSchemaData,"apiSchemaData in update handler")
    if (apiSchemaData?.status == "cancelled" && cancelReason == "") {
      alert("Please say the reason for cancel");
      return;
    }

    // if (queryId && apiSchemaData?.totalAmount === 0) {
    //   alert("bill amount cant be zero");
    //   return;
    // }
    if (tableItemData !== null && tableItemData?.length === 0) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    if (tableItemData === null) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    updateOrderDetails();
  }


  const partialPayHandler = async () => {
    // createPaymentOrder();
  };
  const partialAmountChange = async (e: any) => {
    setpartialAmount(e.target.value);
    
  };
  const canceRefund = () => {
    Router.push({
      pathname: "creditNote",
      query: { orderId },
    });
  };

  useEffect(() => {
    getData();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId])


  return (
    <>
      <div>
         <div>
          <DailogBox open={open} setOpen={setOpen} titleDataValue={titleDataValue} />
        </div>
        <div >
          <BillActionCenter ApiData={apiSchemaData} updateHandler={updateHandler}
            partialAmountChange={partialAmountChange} canceRefund={canceRefund}
            partialPayHandler={partialPayHandler}  hidecancel={hidecancel}setHideCancel={setHideCancel}/>
        </div>
        <div>
          <BillCustomerInfo customerDetails={apiSchemaData} />
        </div>
        <div>
          <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData}
          />
        </div>
        <div>
          {apiSchemaData?.orderType === MedexOrderType.RETAIL ?
            <BillRetail
              apiData={apiSchemaData} setApiSchemaData={setApiSchemaData} setTableItemData={setTableItemData} tableItemData={tableItemData} />
            : null
          }
        </div>
        <div>
        {apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ?
        <BillCoorporate apiData={apiSchemaData} setTableItemData={setTableItemData} setApiSchemaData={setApiSchemaData}
        />
        : null
      }
        </div>
        <div>
        {apiSchemaData?.orderType === MedexOrderType.RETAIL || apiSchemaData?.rateCardInfo?.rateCardId ? (
        <BillAddItem
        apiData={apiSchemaData} setApiSchemaData={setApiSchemaData}
          tableItemData={tableItemData}
          setTableItemData={setTableItemData}
         
        />
      ) : null}
        </div>
        <div>
          {
            (apiSchemaData?.status===MedexOrderStatus.PENDING || apiSchemaData?.status===MedexOrderStatus?.CLOSED)  ?
            <Message apiSchemaData={apiSchemaData} setApiSchemaData={setApiSchemaData} 
          creditAt={creditAt} setCreditAt={setCreditAt} />:null}
        </div>
        <div>
        <ItemsList
        ApiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        setTableItemData={setTableItemData}
        tableItemData={tableItemData}
        
      />
        </div>
        <div>
        <BillTotal
        apiSchemaData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        hidecancel={hidecancel}


      />
        </div>
      </div>
    </>
  );
}
export default AllComponentView;
