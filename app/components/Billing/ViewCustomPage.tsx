//@ts-nocheck
import CustomerInfo from "./CustomerInfo";
import jsPDF from "jspdf";
import Modal from "../Billing/Modal";
import Link from "next/link";
import { useState } from "react";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import creditNoteService from "../../services/creditNote.service";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import ahllbillingPrefernceService from "../../services/preferenceService";
import { DiscountType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import Router from "next/router";
import { v4 as uuidv4 } from "uuid";

import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";
import { EstimationInvoicePdf, EstimationInvoice } from "../InvoiceTemplates/templates";
import { MedexOrderStatus, MedexOrderType, LineItemStatus } from "../../models/MedexOrder";
import BillAddItem, { SearchItemFrom } from "./BillAddItem";
import BillActionCenter from "./BillActionCenter";
import Message from "./Message";
import BillCustomerInfo from "./BillCustomerInfo";
import { ChevronRightIcon } from "@heroicons/react/outline";
import { CreditCardOutline } from "heroicons-react";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import { parse } from "node:path/win32";
import moment from "moment";
import AlertMesseages from "./AlertMesseages";
import Loader from "./Loader";
import { CustomCancelApprovalInfo } from "./CustomCancelApprovalInfo";
import DownloadPopupEstimate from "../Utility/DownloadPopupEstimate";
import CreditNotePopup from "../Utility/CreditNotePopup";
import BillSponsorInfo from "./BillSponsorInfo";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import QantityPopup from "./QuantityPopup";
import CustomItemsList from "./ItemLists/CustomItemsList";
import * as Handlebars from "handlebars";
import emailService from "../../services/sendemail.service";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const ViewCustomPage = () => {
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let vistId: any;
  let objOrderId: any = router.query.orderId;

  const loggedInUser: any = useAppSelector((state: any) => state.loggedInUserInfo);
  console.log(loggedInUser, "loggedInUser");

  const exchangeToken = localStorage.getItem("exchangeToken");

  const apiSchemaFormat = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.appId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    });
  const [checkoutHide, setCheckoutHide] = useState(false);
  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
  const [partialAmount, setpartialAmount] = useState(0);
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [mappedItems, setMappedItems] = useState<any>();
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [showEstimatePopup, setShowEstimatePopup] = useState(false);
  const [creditNotePopup, setCreditNotePopup] = useState(false);
  const [creditNoteId, setCreditNoteId] = useState<any>();
  const [totalAmount, setTotalAmoiunt] = useState(0);
  const [estimateOrderId, setEstimateOrderId] = useState("");
  const [cancelledItems, setCancelledItems] = useState<any>([]);
  const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);
  const [totalRefundedAmount, setTotalRefundedAmount] = useState(0);

  const [quantity, setQuantity] = useState();
  const [orderId, setOrderId] = useState("");
  const [qtyAlert, setQtyAlert] = useState(false);

  let estimateRoutingStatus = false;

  var creditNoteID;

  console.log(apiSchemaFormat, "Main Api Data With All Data ");

  const approveCustomOrder = () => {
    // apiSchemaData.status = MedexOrderStatus.CUSTOM_APPROVED
    apiSchemaData.status = MedexOrderStatus.OPEN;
    // setApiSchemaData(apiSchemaData);
    console.log(apiSchemaData, "api datain approve custom");
    updateOpenOrder();
    setTimeout(() => {
      getData();
    }, 2000);
  };

  const getData = async () => {
    let amountPaid = 0;
    try {
      if (router.query.orderId) {
        const medexOrder = await AHLLBilling.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => res.data?.order);
        amountPaid = Number(medexOrder?.amountPaid);
        localStorage.setItem("orderId", objOrderId);
        paymentOrderCreate.medexOrderId = objOrderId;
        console.log(medexOrder, "apiSchemaFormat1");
        apiSchemaData.changelog = medexOrder?.changelog;
        (apiSchemaFormat.orderDisplayId = medexOrder?.orderDisplayId), (apiSchemaFormat.orderId = medexOrder?.orderId);
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaFormat.checkoutId = medexOrder?.checkoutId;
        apiSchemaFormat.customerInfo.medexUid = medexOrder?.customerInfo.medexUid;
        apiSchemaFormat.customerInfo.appUserId = medexOrder?.customerInfo?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId = medexOrder?.customerInfo?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName = medexOrder?.customerInfo?.fullName;
        apiSchemaFormat.customerInfo.phone = medexOrder?.customerInfo?.phone;
        apiSchemaFormat.customerInfo.email = medexOrder?.customerInfo?.email;
        apiSchemaFormat.customerInfo.dobInEpoch = medexOrder?.customerInfo?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address = medexOrder?.customerInfo?.address;
        apiSchemaFormat.rejectInfo.rejectedAt = medexOrder?.rejectInfo?.rejectedAt;
        apiSchemaFormat.rejectInfo.rejectedReason = medexOrder?.rejectInfo?.rejectedReason;
        apiSchemaFormat.rejectInfo.rejectedBy = medexOrder?.rejectInfo?.rejectedBy;

        apiSchemaFormat.rateCardInfo.rateCardId = medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName = medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.referralInfo.referrerId = medexOrder?.referralInfo?.referrerId;
        apiSchemaFormat.referralInfo.referrerType = medexOrder?.referralInfo?.referrerType;
        apiSchemaFormat.referralInfo.referrerName = medexOrder?.referralInfo?.referrerName;
        apiSchemaFormat.referralInfo.referrerNameId = medexOrder?.referralInfo?.referrerNameId;

        // apiSchemaFormat.employerInfo =
        //   medexOrder?.data?.ahllVisit?.employerInfo;

        apiSchemaFormat.employerInfo.employerId = medexOrder?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName = medexOrder?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.documents = medexOrder?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress = medexOrder?.employerInfo?.employerAddress;
        apiSchemaFormat.employerInfo.employeeId = medexOrder?.employerInfo?.employeeId;

        apiSchemaFormat.agreementInfo.agreementId = medexOrder?.agreementInfo?.agreementId;
        apiSchemaFormat.agreementInfo.agreementName = medexOrder?.agreementInfo?.agreementName;
        apiSchemaFormat.agreementInfo.sponsorshipPercent = medexOrder?.agreementInfo?.sponsorshipPercent;
        apiSchemaFormat.lineItems = medexOrder?.lineItems;

        apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid = amountPaid;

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

        apiSchemaFormat.refundInfo = medexOrder?.refundInfo;

        apiSchemaFormat.payments = medexOrder?.payments;
        apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
        apiSchemaFormat.orderType = medexOrder?.orderType;

        //  apiSchemaFormat.maxCustomPrice = 0;
        apiSchemaFormat.customPriceRemarks = medexOrder?.customPriceRemarks;

        setTableItemData(medexOrder?.lineItems);
        //apiSchemaData.push(apiSchemaFormat)
        setApiSchemaData(apiSchemaFormat);
        const callingPreference = await ahllbillingPrefernceService.getPreferences();

        callingPreference?.data?.preferences?.map((res) => {
          if (res?.preferenceType === "BILLING") {
            let getDiscStatus =
              res?.preferenceInfo?.isDiscountEnabled && medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
                ? true
                : false;
            setGetDiscountStatus(getDiscStatus ? true : false);
          }
        });
      }
      console.log("checking custom price remarks", apiSchemaFormat);
      console.log(amountPaid, "amount paid variable");
      if (queryId) {
        vistId = queryId;
        const medexOrder = await AHLLBilling.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        //**************** Date Handler Function From reUsble Function Component starts  ******************/
        const dateHandler = await dateHandlerfunction(medexOrder?.data.orders);
        console.log(medexOrder?.data?.ahllVisit, "medexOrder for visit");

        if (
          medexOrder?.data?.ahllVisit?.registrationInfo &&
          medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFeeStatus === "PENDING_PAYMENT"
        ) {
          let lineItemsSchema = {
            aggrementInfo: {
              aggrementId: "",
              aggrementName: "",
            },
            cancelRequestRaised: "",
            cancellationInfo: {
              approvedAmount: 0,
              approverId: "",
              isApproved: "",
              processedAt: "",
              remarks: "",
            },
            discountInfo: {
              discount: 0,
              discountType: "",
              isDiscountApplicable: "",
            },
            group: {
              groupId: "",
              groupName: "",
            },
            inclusions: [],
            itemCode: "",
            itemDescription: "Registration",
            itemId: `regFee|${uuidv4()}`,
            itemName: "Registration_Fee",
            itemType: "Registration",
            maxCustomPrice: 0,
            netValue: Number(medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee),
            orderId: "",
            price: Number(medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee),
            quantity: 1,
            rateCardInfo: {
              rateCardId: "",
              rateCardName: "",
            },
            remarks: "",
            sponsorshipInfo: {
              sponsorship: 0,
              sponsorshipType: "",
            },
            status: medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFeeStatus,
            statusLog: [],
            subGroup: {
              subGroupId: "",
              subGroupName: "",
            },
            targetFacilityInfo: {
              facilityId: "",
              facilityName: "",
            },
            taxAfterDiscount: 0,
            taxAmount: 0,
            taxGroupInfo: {
              taxGroupId: "",
              taxGroupName: "",
            },
            totalAfterDiscount: Number(medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee),
            unitPrice: Number(medexOrder?.data?.ahllVisit?.registrationInfo?.registrationFee),
          };
          console.log(lineItemsSchema, "testLineItemsSchema");

          tableItemData.push(lineItemsSchema);
          setTableItemData([...tableItemData]);
        }
        console.log(tableItemData, "itemDataTbale");
        apiSchemaFormat.orderDisplayId = "";
        apiSchemaFormat.customerInfo.medexUid = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.medexUid;
        apiSchemaData.changelog = [];
        apiSchemaFormat.customerInfo.appUserId = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId =
          medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.patientName;
        apiSchemaFormat.customerInfo.phone = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo;
        apiSchemaFormat.customerInfo.email = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.emailId;
        apiSchemaFormat.customerInfo.dobInEpoch = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.gender;
        apiSchemaFormat.customerInfo.address = medexOrder?.data?.ahllVisit?.patientDetails?.[0]?.address;

        apiSchemaFormat.rateCardInfo.rateCardId = "";
        apiSchemaFormat.rateCardInfo.rateCardName = "";

        apiSchemaFormat.referralInfo.referrerId = "";
        apiSchemaFormat.referralInfo.referrerType = "";
        apiSchemaFormat.referralInfo.referrerName = "";
        apiSchemaFormat.referralInfo.referrerNameId = "";

        apiSchemaFormat.employerInfo = medexOrder?.data?.ahllVisit?.employerInfo;

        let refundInfoSchema = {
          refundMode: "",
          refundAmount: 0,
          // refundedAmount: 0,
          bankDetails: {
            accountName: "",
            accountNo: "",
            ifsc: "",
            supportingDocuments: [],
          },
          upiDetails: {
            upiId: "",
          },
        };
        apiSchemaFormat.refundInfo = refundInfoSchema;

        apiSchemaFormat.employerInfo.employerId = medexOrder?.data?.ahllVisit?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName = medexOrder?.data?.ahllVisit?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.documents = medexOrder?.data?.ahllVisit?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress = medexOrder?.data?.ahllVisit?.employerInfo?.employerAddress;
        apiSchemaFormat.employerInfo.employeeId = medexOrder?.data?.ahllVisit?.employerInfo?.employeeId;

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
        apiSchemaFormat.status = "New Visit"; // MedexOrderStatus.OPEN;

        apiSchemaFormat.customPriceRemarks = "";

        // setTableItemData([]);
        //apiSchemaData.push(apiSchemaFormat)
        setApiSchemaData(apiSchemaFormat);

        const callingPreference = await ahllbillingPrefernceService.getPreferences();
        callingPreference?.data?.preferences?.map((res) => {
          if (res?.preferenceType === "BILLING") {
            let getDiscStatus =
              res?.preferenceInfo?.isDiscountEnabled && medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT
                ? true
                : false;
            setGetDiscountStatus(getDiscStatus ? true : false);
            console.log(
              getDiscStatus,
              res?.preferenceInfo?.isDiscountEnabled && medexOrder?.orderType !== MedexOrderType.CORPORATE_AGREEMENT,
              "disc status"
            );
          }
        });
      }
      console.log("calling preference");
      getCreditNoteByPatientId();
    } catch (error: any) {
      console.log(error.message);
    }
  };

  //====================================Create order ===============================
  const CreateOrdersData = () => {
    let openDate = moment(new Date()).unix();
    apiSchemaData.openInfo.openedAt = openDate;
    apiSchemaData.orderType = MedexOrderType.CUSTOM;
    apiSchemaData.status = MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS;
    apiSchemaData.lineItems = tableItemData;
    setApiSchemaData(apiSchemaData);

    console.log(apiSchemaData, "api schema in create order");
    AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        setOrderId(res?.data?.orderId);
        setEstimateOrderId(res?.data?.orderId);
        const source = `<!DOCTYPE html>
    <html>
    <script>
        function approve(url) {
            window.open(url);
        }
        function reject(url) {
            window.open(url);
        }
    </script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">  
    <body>
        <p style="font-size: 20px;>Dear Authoriser, approval is required for the following Custom Order. Kindly do the needful. </p>
        <br />
        <div class="customerInfo">
            <h5 style="font-size:16px">Customer Details:</h5>
            <div style="display:flex; flex-wrap: nowrap;">
              <div style="width: 24%; padding-left: 10px; text-align: start;">
                <p>Customer Info </p>
              </div>
              <div style="width: 24%; padding-left: 10px; text-align: start;">
               <p>: {{customerName}}, {{customerGender}} </p>
              </div>
              <div style="width: 24%; padding-left: 10px; text-align: start;">
                <p>Customer Identifier(UHID) </p>
              </div>
              <div style="width: 24%; padding-left: 10px; text-align: start;">
                <p>: {{customerUhid}} </p>
              </div>
            </div>
            <div style="display:flex; flex-wrap: nowrap;">
              <div style="width: 24%; padding-left: 10px; text-align: start;">
                <p>Contact Info </p>
              </div>
              <div style="width: 24%; padding-left: 10px; text-align: start;">
               <p>: {{customerMobile}}, {{customerEmail}} </p>
              </div>
              <div style="width: 24%; padding-left: 10px; text-align: start;">
                <p>Address </p>
              </div>
              <div style="width: 24%; padding-left: 10px; text-align: start;">
                <p>: {{customerAdress}} </p>
              </div>
            </div>
            <hr>
            <h5 style="font-size:16px">Additonal Information:</h5>
            <div style="display:flex; flex-wrap: nowrap;">
              <div style="width: 24%; padding-left: 10px; text-align: start;">
                <p>Remarks </p>
              </div>
              <div style="width: 24%; padding-left: 10px; text-align: start;">
               <p>: {{orderInfo.remarks}} </p>
              </div>
            </div>  
            <hr>
            <table style="width:100%; margin-top:20px;">
                <thead>
                    <tr>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Maximum Unit Price</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Gross Value</th>
                        <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
                    </tr>
                </thead>
                <tbody>
                 {{#each orderInfo.lineItems}}
                    <tr>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">1</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{maxCustomPrice}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{grossValue}}</td>
                        <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
                    </tr>
                    {{/each}}
                </tbody>
            </table>
            <div style="display: flex; margin-top:20px;">
              <div style="padding:5px 0 5px 10px;width: 50%;border: 1px solid #dddddd;">Total Amount</div>
              <div style="padding:5px 0 5px 10px;width: 50%;border: 1px solid #dddddd;">INR {{orderInfo.totalAmount}}</div>
            </div>
        <div style="float: right; margin-right:10px; margin-top:20px">
          <a href='http://localhost:3000/approvalTemplates/updateCustomOrderApprovalEmail.html?orderId={{orderInfo.orderID}}&emailId=hemichand.y@hng.co.in' text="Approve" style="background-color: #4caf50;
         border: none;
          color: white;
          padding: 10px 25px;
          text-align: center;
          text-decoration: none;
          display: inline-block;
          font-size: 16px;
          border-radius: 10px;
          margin: 4px 2px;
          cursor: pointer;">Approve</a>
          <button onclick="return reject('http://localhost:3000/approval/orderReject.html')" text="Reject" style="background-color: #f44336;
          border: none;
          color: white;
          padding: 10px 25px;
          text-align: center;
          text-decoration: none;
          display: inline-block;
          border-radius: 10px;
          font-size: 16px;
          margin: 4px 2px;
          cursor: pointer;">Reject</button>
        </div>
    </body>
    
    </html>`;

        var data: any = {
          customerName: apiSchemaData?.customerInfo?.fullName,
          customerAge: apiSchemaData?.customerInfo?.age,
          customerGender: apiSchemaData?.customerInfo?.gender,
          customerUhid: apiSchemaData?.customerInfo?.appUserDisplayId,
          customerMobile: apiSchemaData?.customerInfo?.phone,
          customerEmail: apiSchemaData?.customerInfo?.email,
          customerAdress: apiSchemaData?.customerInfo?.address,

          orderInfo: {
            orderID: apiSchemaData?.orderId,
            orderType: apiSchemaData?.orderType,
            orderStatus: apiSchemaData?.status,
            remarks: apiSchemaData?.customPriceRemarks,
            lineItems: [],
            totalAmount: apiSchemaData?.totalAmount,
          },
        };
        if (apiSchemaData?.lineItems.length > 0) {
          apiSchemaData?.lineItems?.map((lineItemsData: any) => {
            data?.orderInfo?.lineItems.push(lineItemsData);
          });
        }

        var template: any = Handlebars.compile(source);
        let finalTemplateData: any = template(data);

        let emailBody = {
          emails: [
            {
              userReferenceId: apiSchemaData?.customerInfo?.medexUid,
              templateId: "ahll_order_cancellation_approval",
              email: "hemichand.y@hng.co.in",
              subject: "costumpage Email",
              content: String(finalTemplateData),
            },
          ],
        };

        emailService.sendEmailtoPateint(emailBody);
        //localStorage.setItem("orderId", apiSchemaData.orderId);
        if (estimateRoutingStatus) {
          setShowEstimatePopup(true);
          // router.push({
          //   pathname: "/print/estimatePdf",
          //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          // });
        }
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
          alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          // router.push("./openBill");
        } else if (apiSchemaData?.status == "finalized") {
          alert("Updated successfully");
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
          // router.push("./openBill");
        }
      } else {
        // alert("something went wrong");
        setTitleDatavalue("Something went wrong");
        setOpen(true);
      }
    });
  };
  console.log(apiSchemaData?.orderId, `apiSchemaData?.orderId`);

  //=====================================update order by orderId===============================
  let paidAmount = apiSchemaData?.payments
    ? apiSchemaData?.payments?.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + Number(item?.paymentAmount);
      }, 0)
    : 0;

  let cancelledAmount = tableItemData?.reduce(function (accumulator: any, item: any) {
    return item?.status === LineItemStatus.CANCEL_REQUESTED || item?.status === LineItemStatus.CANCELLED
      ? Number(accumulator) + Number(item?.netValue)
      : Number(accumulator) + Number(0);
  }, 0);

  const dueAmount =
    tableItemData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.totalAfterDiscount);
    }, 0) -
    Number(paidAmount) / 100 -
    cancelledAmount;
  const objPackageList: any = [];
  tableItemData?.map((items: any) => {
    const packageschema = {
      itemId: items?.itemId,
      itemName: items?.itemName,
      unitPrice: items?.unitPrice,
      quantity: items?.quantity,
    };
    objPackageList.push(packageschema);
  });

  const paymentOrderCreate = {
    clientId: apiSchemaData?.clientId,
    facilityInfo: apiSchemaData?.facilityInfo,
    orderRefId: apiSchemaData?.orderId ? apiSchemaData?.orderId : "",
    lineItems: tableItemData, //objPackageList,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`,
    webhookUrl: AHLLBilling.ordersWebhookURL(),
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
    checkoutAmount: tableItemData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.totalAfterDiscount * 100);
    }, 0),
    checkoutStatus: "initiated",
    isAllowPartialPayment: true,
    totalDisocuntAmount: tableItemData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.totalAfterDiscount);
    }, 0),
    totalGstAmount: tableItemData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.taxAmount);
    }, 0),
  };
  console.log(paymentOrderCreate, apiSchemaData, `paymentOrderCreate`);

  const updateOpenOrder = () => {
    // alert("calling update function")
    AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
        apiSchemaData.orderId = res?.data?.orderId;
        setOrderId(res?.data?.orderId);
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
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
        if (estimateRoutingStatus) {
          setEstimateOrderId(res?.data?.orderId);
          // setShowPopupEstimate(true)
          setShowEstimatePopup(true);
          console.log("jncjd");
          // router.push({
          //   pathname: "/print/estimatePdf",
          //   query: { orderId: res?.data?.orderId, authToken: exchangeToken },
          // });
          //window.open(`/print/estimatePdf?orderId=${res?.data?.orderId}`)
          window.close();
        }
        getData();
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
        if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
        } else if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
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
    let openDate = moment(new Date()).unix();
    if (queryId) {
      apiSchemaData.openInfo.openedAt = openDate;
      apiSchemaData.status = MedexOrderStatus.OPEN;
      apiSchemaData.orderType = MedexOrderType.CORPORATE_AGREEMENT;
      apiSchemaData.lineItems = tableItemData;
      apiSchemaData.customerToPay = apiSchemaData?.totalAmount - apiSchemaData?.employerToPay;
      setApiSchemaData(apiSchemaData);

      AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
        let orderId = res?.data?.orderId;
        paymentOrderCreate.orderRefId = orderId;
        (paymentOrderCreate.successCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`),
          (paymentOrderCreate.failureCallback = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`),
          (paymentOrderCreate.checkoutAmount = apiSchemaData.totalAfterDiscount * 100);
        console.log(apiSchemaData?.checkoutId, "checkoutId ");
        console.log(paymentOrderCreate, "paymentOrderCreate");
        if (!apiSchemaData?.checkoutId) {
          AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
            if (res?.data?.status === "Success") {
              console.log(res, "OrderCreate res");

              apiSchemaData.checkoutId = res?.data?.checkoutId;

              AHLLBilling.updateCheckoutIdByOrderId(orderId, apiSchemaData.checkoutId)
                .then((res) => {
                  if (res?.data?.status === "Success") {
                    apiSchemaData.checkoutId = res?.data?.checkoutId;
                    let razorpayLink = AHLLBilling.connectRazorpaygateway(
                      apiSchemaData?.checkoutId,
                      apiSchemaData?.customerInfo?.phone,
                      apiSchemaData?.customerInfo?.email,
                      apiSchemaData?.customerInfo?.appUserId
                    );
                    router.push(razorpayLink);
                  }
                })
                .catch((err) => {
                  console.log(err);
                });
            }
          });
        }
      });
    } else {
      if (!apiSchemaData?.checkoutId) {
        console.log(paymentOrderCreate, "paymentOrderCreate123");
        AHLLBilling.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
          if (res?.data?.status === "Success") {
            console.log(res, "OrderCreate res");
            apiSchemaData.checkoutId = res?.data?.checkoutId;

            AHLLBilling.updateCheckoutIdByOrderId(apiSchemaData?.orderId, apiSchemaData?.checkoutId)
              .then((res) => {
                if (res?.data?.status === "Success") {
                  console.log(res, `updateCheckoutIdByOrderId`);
                  apiSchemaData.checkoutId = res?.data?.order?.checkoutId;
                  let razorpayLink = AHLLBilling.connectRazorpaygateway(
                    apiSchemaData?.checkoutId,
                    apiSchemaData?.customerInfo?.phone,
                    apiSchemaData?.customerInfo?.email,
                    apiSchemaData?.customerInfo?.appUserId
                  );
                  router.push(razorpayLink);
                }
              })
              .catch((err) => {
                console.log(err);
              });
          }
        });
      } else if (apiSchemaData?.status === MedexOrderStatus.OPEN && apiSchemaData?.checkoutId) {
        updateOpenOrder();
        paymentOrderCreate.checkoutAmount =
          partialAmount > 0 ? Math.round(partialAmount * 100) : Math.round(apiSchemaData?.totalAfterDiscount) * 100;
        AHLLBilling.updateCheckOutByCheckoutId(apiSchemaData?.checkoutId, paymentOrderCreate)
          .then((res) => {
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
          })
          .catch((err) => {
            console.log(err);
          });
      } else {
        let razorpayLink = AHLLBilling.connectRazorpaygateway(
          apiSchemaData?.checkoutId,
          apiSchemaData?.customerInfo?.phone,
          apiSchemaData?.customerInfo?.email,
          apiSchemaData?.customerInfo?.appUserId
        );
        router.push(razorpayLink);
      }
    }
  };
  //=====================================update order ===================
  const updateOrderDetails = async () => {
    if (apiSchemaData?.status === MedexOrderStatus.NEW) {
      apiSchemaData.status = MedexOrderStatus.OPEN;
    }

    if (apiSchemaData.status === MedexOrderStatus.OPEN || apiSchemaData.status === MedexOrderStatus.PENDING) {
      if (router?.query?.visitId) {
        CreateOrdersData();
        console.log(orderId, "ApiSchemaData 111");
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Created Successfully");
          setOpen(true);
          // router.push(
          //   `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${apiSchemaData?.orderId}`
          // );
        }
      } else {
        // UpdateOrdersData();
        updateOpenOrder();
        // alert("Updated successfully");
        if (!estimateRoutingStatus) {
          setTitleDatavalue("Updated Successfully");
          setOpen(true);
        }
      }
      // setTitleDatavalue("Updated Successfully");
      // setOpen(true);

      // router.push("./openBill");
    }
    if (apiSchemaData?.status == MedexOrderStatus.CANCELLED) {
      UpdateOrdersData();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == "finalized") {
      UpdateOrdersData();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      router.push("./openBill");
    }
    if (apiSchemaData?.status == MedexOrderStatus.CLOSED) {
      createPaymentOrder();
      setTitleDatavalue("Updated Successfully");
      setOpen(true);
      //router.push("./openBill");
    }

    // const source = `<!DOCTYPE html>
    // <html>
    // <script>
    //     function approve(url) {
    //         window.open(url);
    //     }
    //     function reject(url) {
    //         window.open(url);
    //     }
    // </script>
    // <meta name="viewport" content="width=device-width, initial-scale=1.0">
    // <body>
    //     <p class="subject">Dear Authoriser, approval is required for the following Custom Order. Kindly do the needful. </p>
    //     <br />
    //     <div class="customerInfo">
    //         <h5 style="font-size:16px">Customer Details:</h5>
    //         <div style="display:flex; flex-wrap: nowrap;">
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //             <p>Customer Info </p>
    //           </div>
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //            <p>: {{customerName}}, {{customerGender}} </p>
    //           </div>
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //             <p>Customer Identifier(UHID) </p>
    //           </div>
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //             <p>: {{customerUhid}} </p>
    //           </div>
    //         </div>
    //         <div style="display:flex; flex-wrap: nowrap;">
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //             <p>Contact Info </p>
    //           </div>
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //            <p>: {{customerMobile}}, {{customerEmail}} </p>
    //           </div>
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //             <p>Address </p>
    //           </div>
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //             <p>: {{customerAdress}} </p>
    //           </div>
    //         </div>
    //         <hr>
    //         <h5 style="font-size:16px">Additonal Information:</h5>
    //         <div style="display:flex; flex-wrap: nowrap;">
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //             <p>Remarks </p>
    //           </div>
    //           <div style="width: 24%; padding-left: 10px; text-align: start;">
    //            <p>: {{orderInfo.remarks}} </p>
    //           </div>
    //         </div>
    //         <hr>
    //         <table style="width:100%; margin-top:20px;">
    //             <thead>
    //                 <tr>
    //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">S.No</th>
    //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Item Details</th>
    //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Maximum Unit Price</th>
    //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Unit Price</th>
    //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Quantity</th>
    //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Gross Value</th>
    //                     <th style="border: 1px solid #dddddd;text-align: left;padding: 8px;">Net Value</th>
    //                 </tr>
    //             </thead>
    //             <tbody>
    //              {{#each orderInfo.lineItems}}
    //                 <tr>
    //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">1</td>
    //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{itemName}}</td>
    //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{maxCustomPrice}}</td>
    //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{unitPrice}}</td>
    //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{quantity}}</td>
    //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{grossValue}}</td>
    //                     <td style="border: 1px solid #dddddd;text-align: left;padding: 8px;">{{totalAfterDiscount}}</td>
    //                 </tr>
    //                 {{/each}}
    //             </tbody>
    //         </table>
    //         <div style="display: flex; margin-top:20px;">
    //           <div style="padding:5px 0 5px 10px;width: 50%;border: 1px solid #dddddd;">Total Amount</div>
    //           <div style="padding:5px 0 5px 10px;width: 50%;border: 1px solid #dddddd;">INR {{orderInfo.totalAmount}}</div>
    //         </div>
    //     <div style="float: right; margin-right:10px; margin-top:20px">
    //       <a href='http://localhost:3000/approvalTemplates/updateCustomOrderApproval.html?orderId={{orderInfo.orderID}}&emailId=hemichand.y@hng.co.in' text="Approve" style="background-color: #4caf50;
    //      border: none;
    //       color: white;
    //       padding: 10px 25px;
    //       text-align: center;
    //       text-decoration: none;
    //       display: inline-block;
    //       font-size: 16px;
    //       border-radius: 10px;
    //       margin: 4px 2px;
    //       cursor: pointer;">Approve</a>
    //       <button onclick="return reject('http://localhost:3000/approval/orderReject.html')" text="Reject" style="background-color: #f44336;
    //       border: none;
    //       color: white;
    //       padding: 10px 25px;
    //       text-align: center;
    //       text-decoration: none;
    //       display: inline-block;
    //       border-radius: 10px;
    //       font-size: 16px;
    //       margin: 4px 2px;
    //       cursor: pointer;">Reject</button>
    //     </div>
    // </body>

    // </html>`;

    // var data: any = {
    //   customerName: apiSchemaData?.customerInfo?.fullName,
    //   customerAge: apiSchemaData?.customerInfo?.age,
    //   customerGender: apiSchemaData?.customerInfo?.gender,
    //   customerUhid: apiSchemaData?.customerInfo?.appUserDisplayId,
    //   customerMobile: apiSchemaData?.customerInfo?.phone,
    //   customerEmail: apiSchemaData?.customerInfo?.email,
    //   customerAdress: apiSchemaData?.customerInfo?.address,

    //   orderInfo: {
    //     orderID: apiSchemaData?.orderId,
    //     orderType: apiSchemaData?.orderType,
    //     orderStatus: apiSchemaData?.status,
    //     remarks: apiSchemaData?.customPriceRemarks,
    //     lineItems: [],
    //     totalAmount: apiSchemaData?.totalAmount,
    //   },
    // };
    // if (apiSchemaData?.lineItems.length > 0) {
    //   apiSchemaData?.lineItems?.map((lineItemsData: any) => {
    //     data?.orderInfo?.lineItems.push(lineItemsData);
    //   });
    // }

    // var template: any = Handlebars.compile(source);
    // let finalTemplateData: any = template(data);

    // let emailBody = {
    //   emails: [
    //     {
    //       userReferenceId: apiSchemaData?.customerInfo?.medexUid,
    //       templateId: "ahll_order_cancellation_approval",
    //       email: "hemichand.y@hng.co.in",
    //       subject: "costumpage Email",
    //       content: String(finalTemplateData),
    //     },
    //   ],
    // };

    // await emailService.sendEmailtoPateint(emailBody);
  };
  const updateHandler = async () => {
    let count = 0;
    apiSchemaData.lineItems = tableItemData;
    console.log(apiSchemaData, "apiSchemaData in update handler");
    if (apiSchemaData?.status == MedexOrderStatus.CANCELLED && cancelReason == "") {
      setAlertMessageStatus(true);
      setAlertMessage("Please say the reason for cancel");
      return;
    }
    if (tableItemData !== null && tableItemData?.length === 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add Services against the order ...!");
      return;
    }
    if (tableItemData === null) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add Services against the order ...!");
      return;
    }
    tableItemData.forEach((item) => {
      if (item?.unitPrice === 0) {
        count++;
      }
    });

    if (count > 0) {
      setAlertMessageStatus(true);
      setAlertMessage("Please add price to item");
      return;
    }

    if (apiSchemaData?.customPriceRemarks === "") {
      setAlertMessageStatus(true);
      setAlertMessage("Please enter remarks!!");
      return;
    }

    // if(!customPriceRemarks){
    //   setAlertMessageStatus(true);
    //   setAlertMessage("Please Enter Remarks");
    //   return;
    // }
    // console.log(apiSchemaData, "ApischemaData");
    // window.open(`localhost:3000/print/creditNote?${apiSchemaData?.orderId}`);
    updateOrderDetails();
  };
  console.log("Custom Remarks111", apiSchemaData);

  const EstimateHandler = () => {
    estimateRoutingStatus = true;
    updateHandler();
  };

  const partialPayHandler = async () => {
    if (apiSchemaData?.totalAmount >= partialAmount) {
      if (!tableItemData.length) {
        setAlertMessageStatus(true);
        setAlertMessage("Please add services against the order ...!");
      } else {
        setLoading(true);
        createPaymentOrder();
      }
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("paid amount is greater then total amount...!");
    }
  };
  const partialAmountChange = async (e: any) => {
    setpartialAmount(e.target.value);
  };
  console.log(apiSchemaData, "SchemaData hakshkda");

  const getCreditNoteByPatientId = async () => {
    const creditnote = await creditNoteService.getCreditnoteByPatientId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      apiSchemaData?.customerInfo?.appUserId
    );

    creditnote?.data?.CreditNote?.map((creditNoteData: any) => {
      if (router?.query?.orderId === creditNoteData?.orderId) {
        console.log(creditNoteData, "creditNoteData");
        setCreditNoteId(creditNoteData?.creditNoteId);
      }
      creditNoteID = creditNoteData?.creditNoteId;
    });
    //setCreditNotePopup(true);
  };

  const canceRefund = () => {
    //let orderId = apiSchemaData?.orderId;
    setCreditNotePopup(true);
    console.log("printcreditnote");
    // Router.push({
    //   pathname: "creditNote",
    //   query: { orderId },
    // });
  };

  useEffect(() => {
    getData();
    setApiSchemaData(apiSchemaFormat);
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, router.query]);

  useEffect(() => {
    if (router?.query?.visitId && orderId) {
      console.log("calling condition");
      router.push(`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/viewCustomPage?orderId=${orderId}`);
      router.query.orderId = orderId;
      router.query.visitId = null;
    }
  }, [orderId]);

  const onItemSelected = async (items: any) => {
    //const maxCustomPrice = items.skuPrice;
    // items.skuPrice = maxCustomPrice;
    console.log(items, "items123");
    let compareId: any;
    let indx = 0;
    let itemStatus: boolean = false;
    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
          compareId = res?.itemId;
          if (
            res?.itemId === items?.sku?.skuId &&
            res?.rateCardInfo?.rateCardId === items?.rateCardId &&
            apiSchemaData?.orderType === MedexOrderType.RETAIL
          ) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            setQtyAlert(true);
            setQuantity(res);
          } else if (res?.itemId === items?.sku?.skuId && apiSchemaData?.orderType !== MedexOrderType.RETAIL) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            setQtyAlert(true);
            setQuantity(res);
          } else if (res?.itemId === items?.skuId && apiSchemaData?.orderType === MedexOrderType.CUSTOM) {
            itemStatus = true;
            setAlertMessageStatus(true);
            setAlertMessage("Are you sure want to Add Another Item");
            setQtyAlert(true);
            setQuantity(res);
          }
        })
      : null;

    if (!itemStatus) {
      const group: any = {
        groupId: items?.skuGroup?.skuGroupId ? items?.skuGroup?.skuGroupId : items?.itemInfo?.group?.groupId,
        groupName: items?.skuGroup?.skuGroupName ? items?.skuGroup?.skuGroupName : items?.itemInfo?.group?.groupName,
      };

      const subGroup = {
        subGroupId: items?.skuSubGroup?.skuSubGroupId
          ? items?.skuSubGroup?.skuSubGroupId
          : items?.itemInfo?.subGroup?.subGroupId,
        subGroupName: items?.skuSubGroup?.skuSubGroupName
          ? items?.skuSubGroup?.skuSubGroupName
          : items?.itemInfo?.subGroup?.subGroupName,
      };

      const discountApplicableInfo = {
        isDiscountApplicable: items?.sku?.isDiscountApplicable,
        discountPercent: !apiSchemaData?.discountInfo?.planId ? items?.sku?.discountPercent : 0,
        // discountType: items?.sku?.discountInfo?.discountType,
        // maxDiscountCap: items?.sku?.discountInfo?.maxDiscountCap,
      };

      const discountInfo = {
        isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
        discountType: items?.discountInfo?.discountType,
        maxDiscountCap: items?.discountInfo?.maxDiscountCap,
      };
      const targetFacilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };
      let lineItemsSchema = {
        customAttributes: items?.customAttributes,
        rateCardInfo: {
          rateCardId: items?.rateCardId ? items?.rateCardId : items?.planId,
          rateCardName: items?.rateCardName ? items?.rateCardName : items?.planName,
        },
        itemId: items?.skuId ? items?.skuId : items?.sku?.skuId,
        itemName: items?.skuName
          ? items?.skuName
          : items?.sku?.skuName
          ? items?.sku?.skuName
          : items?.doctorInfo?.doctorName,
        itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
        itemDescription: items?.skuDescription ? items?.skuDescription : items?.sku?.skuDescription,
        itemType: items?.skuType ? items?.skuType : items?.sku?.skuType,
        serviceType: items?.serviceType,
        sampleTypeInfo: {
          sampleTypeId: items?.sampleTypeInfo?.sampleTypeId,
          sampleTypeName: items?.sampleTypeInfo?.sampleTypeName,
        },
        departmentInfo: {
          departmentId: items?.departmentInfo?.departmentId,
          departmentName: items?.departmentInfo?.departmentName,
        },
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        inclusions: items?.inclusions ? items?.inclusions : [],
        unitPrice:
          items?.sku?.skuPrice ||
          (items?.newVisitTariff &&
            apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
            items?.visitCharge &&
            apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
            ? Number(items?.sku?.skuPrice)
              ? Number(items?.sku?.skuPrice)
              : items?.visitCharge
            : Number(items?.skuPrice),
        quantity: items?.skuQuantity ? items?.skuQuantity : items?.sku?.itemQuantity,
        price:
          Number(items?.skuPrice) * (items?.quantity ? items?.quantity : 1)
            ? Number(items?.skuPrice) * (items?.quantity ? items?.quantity : 1)
            : items?.sku?.skuPrice
            ? items?.sku?.skuPrice * (items?.sku?.quantity ? items?.sku?.quantity : 1)
            : items?.visitCharge * 1,

        maxCustomPrice: items?.skuPrice,
        taxInfo: items?.itemInfo?.taxGroup?.taxGroupId
          ? items?.itemInfo?.taxGroup?.taxGroupId
          : items?.taxGroup?.taxGroupId,
        group: group,
        subGroup: subGroup,
        taxGroupInfo: {
          taxGroupId: items?.sku?.taxGroup?.taxGroupId ? items?.sku?.taxGroup?.taxGroupId : items?.taxGroup?.taxGroupId,
          taxGroupName: items?.sku?.taxGroup?.taxGroupName
            ? items?.sku?.taxGroup?.taxGroupName
            : items?.taxGroup?.taxGroupName,
        },

        discountInfo: discountApplicableInfo,
        contrast: items?.contrast,
        filmsRequired: items?.filmsRequired,
        filmsUsed: items?.filmsUsed,
        targetFacilityInfo: targetFacilityInfo,
        remarks: "",
      };

      apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
      apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;
      setApiSchemaData(apiSchemaData);

      // console.log(lineItem, "line items data in custom");
      tableItemData.push(lineItemsSchema);
      console.log(lineItemsSchema, "tableItemData while adding");
    }
    setTableItemData([...tableItemData]);

    return tableItemData;
  };

  return (
    <>
      {" "}
      <div className="flex flex-col max-h-[49rem] overflow-y-auto">
        <div>
          <DailogBox open={open} setOpen={setOpen} titleDataValue={titleDataValue} />
        </div>
        <div>
          {alertMessageStatus ? (
            <AlertMesseages
              open={alertMessageStatus}
              setOpen={setAlertMessageStatus}
              message={alertMessage}
              tableItemData={tableItemData}
              setTableItemData={setTableItemData}
              apiSchemaData={apiSchemaData}
              quantity={quantity}
            />
          ) : null}
        </div>
        <div>
          {qtyAlert ? (
            <QantityPopup
              open={alertMessageStatus}
              setOpen={setAlertMessageStatus}
              message={alertMessage}
              tableItemData={tableItemData}
              setTableItemData={setTableItemData}
              apiSchemaData={apiSchemaData}
              quantity={quantity}
            />
          ) : null}
        </div>
        <div>
          <CreditNotePopup creditNoteID={creditNoteId} open={creditNotePopup} setOpen={setCreditNotePopup} />
        </div>
        <div>
          <DownloadPopupEstimate orderID={estimateOrderId} open={showEstimatePopup} setOpen={setShowEstimatePopup} />
        </div>
        <div className="flex border-b">
          <BillActionCenter
            ApiData={apiSchemaData}
            updateHandler={updateHandler}
            EstimateHandler={EstimateHandler}
            partialAmountChange={partialAmountChange}
            canceRefund={canceRefund}
            partialPayHandler={partialPayHandler}
            hidecancel={hidecancel}
            setHideCancel={setHideCancel}
            tableItemData={tableItemData}
            setApiSchemaData={setApiSchemaData}
            approveCustomOrder={approveCustomOrder}
            checkoutHide={checkoutHide}
            cancelledItems={cancelledItems}
            setCancelledItems={setCancelledItems}
            totalRefundedAmount={totalRefundedAmount}
            setTotalRefundedAmount={setTotalRefundedAmount}
          />
          {loading ? <Loader loading={loading} /> : null}
        </div>
        <div>
          <BillCustomerInfo customerDetails={apiSchemaData} />
        </div>

        {apiSchemaData?.employerInfo?.employerId === null ||
        apiSchemaData?.employerInfo?.employerId === undefined ||
        apiSchemaData?.employerInfo?.employerId === "" ? null : (
          <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
        )}
        <div>
          <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />
        </div>
        {apiSchemaData?.rejectInfo?.rejectedReason ? (
          <div style={{ marginTop: "0%" }}>
            <CustomCancelApprovalInfo
              apiSchemaData={apiSchemaData}
              // setApiSchemaData={setApiSchemaData}
            />
          </div>
        ) : null}

        <div>
          {/* {apiSchemaData?.orderType === MedexOrderType.RETAIL || apiSchemaData?.rateCardInfo?.rateCardId ? ( */}
          {apiSchemaData.status === MedexOrderStatus.NEW ? (
            <BillAddItem
              searchItemFrom={SearchItemFrom.SKU}
              rateCardId={apiSchemaData?.rateCardInfo?.rateCardId}
              onItemSelected={onItemSelected}
            />
          ) : null}
        </div>
        {/* <div>
        {
          ((apiSchemaData?.orderType === MedexOrderType.RETAIL && apiSchemaData?.status === MedexOrderStatus.PENDING) || (apiSchemaData?.orderType === MedexOrderType.CORPORATE_AGREEMENT  && apiSchemaData?.status === MedexOrderStatus?.CLOSED)) ?
            <Message apiSchemaData={apiSchemaData} setApiSchemaData={setApiSchemaData}
              creditAt={creditAt} setCreditAt={setCreditAt} /> : null}
      </div> */}

        <div>
          <ItemsList
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            setTableItemData={setTableItemData}
            tableItemData={tableItemData}
            setHideCancel={setHideCancel}
            hidecancel={hidecancel}
            mappedItems={mappedItems}
            setMappedItems={setMappedItems}
            updateHandler={updateHandler}
            cancelledItems={cancelledItems}
            setCancelledItems={setCancelledItems}
          />
        </div>

        <div>
          <BillTotal
            apiSchemaData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            tableItemData={tableItemData}
            hidecancel={hidecancel}
            ApiData={apiSchemaData}
            mappedItems={mappedItems}
            isDiscountEnabled={getDiscountStatus}
            setCheckoutHide={setCheckoutHide}
            totalRefundableAmount={totalRefundableAmount}
            setTotalRefundableAmount={setTotalRefundableAmount}
            totalRefundedAmount={totalRefundedAmount}
            setTotalRefundedAmount={setTotalRefundedAmount}
            cancelledItems={cancelledItems}
          />
        </div>

        {/* <div>
        {alertMessageStatus ? (
          <AlertMesseages
            open={alertMessageStatus}
            setOpen={setAlertMessageStatus}
            message={alertMessage}
            quantity={quantity}
            tableItemData={tableItemData}
          />
        ) : null}
      </div> */}
      </div>
    </>
  );
};
export default ViewCustomPage;
