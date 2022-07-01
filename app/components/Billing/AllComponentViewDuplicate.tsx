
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

const AllComponentView = () => {
    const router = useRouter();
    const[apiSchemaData,setApiSchemaData]=useState();
    const queryId: any = router.query?.visitId;
    let vistId: any;
    let objOrderId: any = router.query.orderId;
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
console.log(loggedInUser,"loggedInUser");

const apiSchemaFormat = {
    clientId: loggedInUser?.appId,
    status:'',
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
      employeeIdentityDocuments:'', //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
      employerAddress: '',
    },
    rateCardInfo: {
      rateCardId: '',
      rateCardName: '',
    },
    agreementInfo: {
      agreementId: '',
      agreementName:',',
      sponsorshipPercent: '',

    },
    lineItems: [],

    referredBy: {
      referredId: '',
      referredby: '',
      referrerDoctorId: '',
      referrerDoctor: '',
    },
    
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
    payments:[],
    supportedDocuments: [],
    orderType: ''
  };
  
  console.log(apiSchemaFormat, "Main Api Data With All Data ")

const getData = async () => {
    try {
        if (router.query.orderId) {
           const  medexOrder = await AHLLBilling.getOrderByOrderId(
                objOrderId,
                loggedInUser?.decodedTokenInfo?.facility?.facilityId
            ).then((res) => res.data?.order);
            localStorage.setItem("orderId", objOrderId);
            apiSchemaFormat.customerInfo.medexUid=medexOrder?.[0]?.customerInfo.medexUid;
            apiSchemaFormat.customerInfo.appUserId=medexOrder?.[0]?.customerInfo?.[0]?.appUserId;
            apiSchemaFormat.customerInfo.appUserDisplayId=medexOrder?.[0]?.customerInfo?.[0]?.appUserDisplayId;
            apiSchemaFormat.customerInfo.fullName=medexOrder?.[0]?.customerInfo?.[0]?.fullName;
            apiSchemaFormat.customerInfo.phone=medexOrder?.[0]?.customerInfo?.[0]?.phone;
            apiSchemaFormat.customerInfo.email=medexOrder?.[0]?.customerInfo?.[0]?.email;
            apiSchemaFormat.customerInfo.age=medexOrder?.[0]?.customerInfo?.[0]?.age;
            apiSchemaFormat.customerInfo.gender=medexOrder?.[0]?.customerInfo?.[0]?.gender;
            apiSchemaFormat.customerInfo.address=medexOrder?.[0]?.customerInfo?.[0]?.address;
            apiSchemaFormat.status=medexOrder?.[0]?.status;
            setApiSchemaData(apiSchemaFormat);
        }
        if (queryId) {
            vistId = queryId;
          const  medexOrder = await AHLLBilling.getPDetailsByVisit(
                queryId,
                loggedInUser?.decodedTokenInfo?.facility?.facilityId
            );
            //**************** Date Handler Function From reUsble Function Component starts  ******************/
            const dateHandler = await dateHandlerfunction(
                medexOrder?.data.orders
            );
            console.log(medexOrder?.data?.ahllVisit,"edexOrder?.data?.ahllVisit")
            apiSchemaFormat.customerInfo.medexUid=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUid;
            apiSchemaFormat.customerInfo.appUserId=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserId;
            apiSchemaFormat.customerInfo.appUserDisplayId=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId;
            apiSchemaFormat.customerInfo.fullName=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.patientName;
            apiSchemaFormat.customerInfo.phone=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo;
            apiSchemaFormat.customerInfo.email=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.emailId;
            apiSchemaFormat.customerInfo.age=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.age;
            apiSchemaFormat.customerInfo.gender=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
            apiSchemaFormat.customerInfo.address=medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address;
            apiSchemaFormat.status=MedexOrderStatus.OPEN;
            setApiSchemaData(apiSchemaFormat);
        }
    } catch (error: any) {
        console.log(error.message);
    }
};



useEffect(() => {
    getData();
}, [loggedInUser?.decodedTokenInfo?.facility?.facilityId])

    console.log(apiSchemaData,"apiSchemaData");
    
    return (
        <>
<div>
<BillCustomerInfo customerDetails={apiSchemaData} />
</div>
        </>
    )
}
export default AllComponentView;
