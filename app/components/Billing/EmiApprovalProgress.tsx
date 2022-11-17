import CustomerInfo from "./CustomerInfo";
import jsPDF from "jspdf";
import Modal from "./Modal";
import Link from "next/link";
import { useState } from "react";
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
import {
  EstimationInvoicePdf,
  EstimationInvoice,
} from "../InvoiceTemplates/templates";

import BillRetail from "./BillRetail";
import BillCoorporate from "./BillCoorporate";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import BillAddItem from "./BillAddItem";
import BillCancelAction from "./BillCancelAction";
import Message from "./Message";
import BillCustomerInfo from "./BillCustomerInfo";
import { ChevronRightIcon } from "@heroicons/react/outline";
import { CreditCardOutline } from "heroicons-react";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import { parse } from "node:path/win32";
import moment from "moment";
import { AdditionalCancellationInfo } from "./AdditionalCancellationInfo";
import { AdditionalEMIInProgressInfo } from "./AdditionalEMIInProgressInfo";
import BillSponsorInfo from "./BillSponsorInfo";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const EmiApprovalProgress = () => {
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let vistId: any;
  let objOrderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "loggedInUser");

  const apiSchemaFormat: any = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.appId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    });

  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  // const [creditAt, setCreditAt] = useState(initialValues);
  const [tableItemData, setTableItemData] = useState([]);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [mappedItems, setMappedItems] = useState<any>();
  const [checkOutHide, setCheckoutHide] = useState();
  const [totalRefundableAmount, setTotalRefundableAmount] = useState();
  const [totalRefundedAmount, setTotalRefundedAmount] = useState(0);

  console.log(apiSchemaFormat, "Main Api Data With All Data ");

  const getDataforApproval = async () => {
    let amountPaid = 0;
    try {
      if (router.query.orderId) {
        // const medexOrder =
        await AHLLBilling.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => {
          // alert('Hi');
          amountPaid = Number(res.data?.order?.amountPaid);
          localStorage.setItem("orderId", objOrderId);
          console.log(res.data?.order, "apiSchemaFormat123");
          apiSchemaFormat.orderId = res.data?.order?.orderId;
          apiSchemaFormat.status = res.data?.order?.status;

          apiSchemaFormat.customerInfo.medexUid =
            res.data?.order?.customerInfo.medexUid;

          apiSchemaFormat.customerInfo.appUserId =
            res.data?.order?.customerInfo?.appUserId;

          apiSchemaFormat.customerInfo.appUserDisplayId =
            res.data?.order?.customerInfo?.appUserDisplayId;

          apiSchemaFormat.customerInfo.fullName =
            res.data?.order?.customerInfo?.fullName;

          apiSchemaFormat.customerInfo.phone =
            res.data?.order?.customerInfo?.phone;
          apiSchemaFormat.customerInfo.email =
            res.data?.order?.customerInfo?.email;
          apiSchemaFormat.customerInfo.dobInEpoch = res.data?.order?.customerInfo?.dobInEpoch;
          apiSchemaFormat.customerInfo.gender =
            res.data?.order?.customerInfo?.gender;
          apiSchemaFormat.customerInfo.address =
            res.data?.order?.customerInfo?.address;

          apiSchemaFormat.sponsorInfo.sponsorName =
            res.data?.order?.sponsorInfo?.sponsorName;
          // alert('Hi-second');
          apiSchemaFormat.sponsorInfo.instructions =
            res.data?.order?.sponsorInfo?.instructions;

          apiSchemaFormat.sponsorInfo.raisedAt =
            res.data?.order?.sponsorInfo?.raisedAt;
          apiSchemaFormat.sponsorInfo.sponsorAmount =
            res.data?.order?.sponsorInfo?.sponsorAmount;
            apiSchemaFormat.sponsorInfo.emiDocuments =  res.data?.order?.sponsorInfo?.emiDocuments

          apiSchemaFormat.rateCardInfo.rateCardId =
            res.data?.order?.rateCardInfo?.rateCardId;
          apiSchemaFormat.rateCardInfo.rateCardName =
            res.data?.order?.rateCardInfo?.rateCardName;

          apiSchemaFormat.referralInfo.referrerId =
            res.data?.order?.referralInfo?.referrerId;
          apiSchemaFormat.referralInfo.referrerType =
            res.data?.order?.referralInfo?.referrerType;
          apiSchemaFormat.referralInfo.referrerName =
            res.data?.order?.referralInfo?.referrerName;
          apiSchemaFormat.referralInfo.referrerNameId =
            res.data?.order?.referralInfo?.referrerNameId;
          // alert('Hi-third');

          setTableItemData(res.data?.order?.lineItems);

          apiSchemaFormat.agreementInfo.agreementId =
            res.data?.order?.agreementInfo?.agreementId;

          apiSchemaFormat.agreementInfo.agreementName =
            res.data?.order?.agreementInfo?.agreementName;

          apiSchemaFormat.agreementInfo.sponsorshipPercent =
            res.data?.order?.agreementInfo?.sponsorshipPercent;

          apiSchemaFormat.lineItems = res.data?.order?.lineItems;

          // alert('Hi-fourth');
          apiSchemaFormat.totalAmount = res.data?.order?.totalAmount;
          apiSchemaFormat.employerToPay = res.data?.order?.employerToPay;
          apiSchemaFormat.customerToPay = res.data?.order?.customerToPay;
          apiSchemaFormat.amountPaid = amountPaid;

          apiSchemaFormat.openInfo.openedAt =
            res.data?.order?.openInfo?.openedAt;
          apiSchemaFormat.openInfo.openedBy =
            res.data?.order?.openInfo?.openedBy;
          apiSchemaFormat.openInfo.description =
            res.data?.order?.openInfo?.description;

          apiSchemaFormat.closedInfo.closedAt =
            res.data?.order?.closedInfo?.closedAt;
          apiSchemaFormat.closedInfo.closedBy =
            res.data?.order?.closedInfo?.closedBy;
          apiSchemaFormat.closedInfo.description =
            res.data?.order?.closedInfo?.description;

          // alert('Hi-fifth');
          apiSchemaFormat.cancelInfo.cancelledAt =
            res.data?.order?.cancelInfo?.cancelledAt;
          apiSchemaFormat.cancelInfo.cancelledBy =
            res.data?.order?.cancelInfo?.cancelledBy;
          apiSchemaFormat.cancelInfo.cancelReason =
            res.data?.order?.cancelInfo?.cancelReason;
          apiSchemaFormat.cancelInfo.description =
            res.data?.order?.cancelInfo?.description;

          apiSchemaFormat.refundInfo = res.data?.order?.refundInfo;

          apiSchemaFormat.payments = res.data?.order?.payments;
          apiSchemaFormat.supportedDocuments =
            res.data?.order?.supportedDocuments;
          apiSchemaFormat.orderType = res.data?.order?.orderType;

          console.log(amountPaid, "amount paid variable");
          let discountStatus;
          if (apiSchemaFormat?.lineItems[0]?.discountInfo) {
            discountStatus = true;
          } else {
            discountStatus = false;
          }
          setGetDiscountStatus(discountStatus);

          // alert('Hi-sixth');

          apiSchemaFormat.employerInfo.employerId =
            res.data?.order?.employerInfo?.employerId;

          apiSchemaFormat.employerInfo.employerName =
            res.data?.order?.employerInfo?.employerName;

          // alert(`${apiSchemaFormat.employerInfo.employerId}-${apiSchemaFormat.employerInfo.employerName}`);
          apiSchemaFormat.employerInfo.employeeIdentityDocuments =
            res.data?.order?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
          apiSchemaFormat.employerInfo.employerAddress =
            res.data?.order?.employerInfo?.employerAddress;

          setApiSchemaData(apiSchemaFormat);

          console.log(
            apiSchemaFormat,
            res.data?.order,
            tableItemData,
            "apiSchemaFormat order in order id func"
          );
        });
      }
    } catch (error: any) {
      console.log(error.message);
    }
  };

  console.log(apiSchemaData, "api schema data first");

  useEffect(() => {
    getDataforApproval();

    // setApiSchemaData(apiSchemaFormat);
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, router.query]);

  console.log("router", router);

  return (
    <>
    <div className="flex flex-col max-h-[47rem] overflow-y-auto">
      <div >
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>
      <div>
        <BillCancelAction
          ApiData={apiSchemaData}
          tableItemData={tableItemData}
          setApiSchemaData={setApiSchemaData}
        />
      </div>
      <div>
        <BillCustomerInfo customerDetails={apiSchemaData} />
      </div>


      {apiSchemaData?.employerInfo?.employerId === null ||
      apiSchemaData?.employerInfo?.employerId === undefined ||
      apiSchemaData?.employerInfo?.employerId === "" ? null : (
        <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
      )}
      <div className="mb-24">
        <AdditionalEMIInProgressInfo apiSchemaData={apiSchemaData} />
      </div>
      {/* {apiSchemaData?.status ===
            MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS ? (
            
          ) : null} */}

      <div>
        <ItemsList
          ApiData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          isDiscountEnabled={getDiscountStatus}
        />
      </div>
      <div>
        <BillTotal
          apiSchemaData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          tableItemData={tableItemData}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          hidecancel={false}
          isDiscountEnabled={getDiscountStatus}
          setCheckoutHide={setCheckoutHide}
          totalRefundableAmount={totalRefundableAmount}
          setTotalRefundableAmount={setTotalRefundableAmount}
          totalRefundedAmount={totalRefundedAmount}
          setTotalRefundedAmount={setTotalRefundedAmount}
        />
      </div>
    </div>
    </>
  );
};
export default EmiApprovalProgress;
