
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

import { date } from "yup";
import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";
import { EstimationInvoicePdf, EstimationInvoice } from "../InvoiceTemplates/templates"
import BillInfo from "./BillInfo";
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

    totalAmount: '',

    employerToPay: '',
    customerToPay: '',
    amountPaid: '',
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
    try {
      if (router.query.orderId) {
        const medexOrder = await AHLLBilling.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => res.data?.order);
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
        apiSchemaFormat.amountPaid = medexOrder?.amountPaid;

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
        console.log(apiSchemaFormat,"apiSchemaFormat order");
      }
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

        apiSchemaFormat.totalAmount = "0";
        apiSchemaFormat.employerToPay = "0";
        apiSchemaFormat.customerToPay = "0";
        apiSchemaFormat.amountPaid = "0";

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

  const updateHandler = async () => {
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
          <BillActionCenter ApiData={apiSchemaData} updateHandler={updateHandler}
            partialAmountChange={partialAmountChange} canceRefund={canceRefund}
            partialPayHandler={partialPayHandler} />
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
        setTableItemData={setTableItemData}
        tableItemData={tableItemData}
      />
        </div>
        <div>
        <BillTotal
        apiSchemaData={apiSchemaData}
        tableItemData={tableItemData}
      />
        </div>
      </div>
    </>
  );
}
export default AllComponentView;
