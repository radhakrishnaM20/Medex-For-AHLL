import CustomerInfo from "./CustomerInfo";
import jsPDF from "jspdf";
import Modal from "./Modal";
import Link from "next/link";
import { useState } from "react";
import BillingDetails from "./billingDetails";
import CancelledItemsList from "./CancelledItemsList";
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
import {
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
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
import CorporateItemsList from "./ItemLists/CorporateItemsList";
import RetailItemsList from "./ItemLists/RetailItemsList";
import CustomItemsList from "./ItemLists/CustomItemsList";


const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const BillCancelProgress = () => {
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
  const [checkoutHide, setCheckoutHide] = useState(false);
  const [cancelledItems, setCancelledItems] = useState<any>([]);
  const [orderTableItems, setOrderTableItems] = useState([]);
  const [totalRefundableAmount, setTotalRefundableAmount] = useState(0);
  const [totalRefundedAmount, setTotalRefundedAmount] = useState(0);
  const [approvalAmount, setApprovalAmount] = useState(-1);
  const [hidecancel, setHideCancel] = useState(false);


  console.log(apiSchemaFormat, "Main Api Data With All Data ");

  const getData = async () => {
    let amountPaid = 0;
    try {
      if (router?.query?.orderId) {
        const medexOrder = await AHLLBilling.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => res.data?.order);
        const getCancelledItems = await AHLLBilling.getCancelledLineItem(
          objOrderId
        );

        console.log("get cancelled line items", getCancelledItems);
        amountPaid = Number(medexOrder?.amountPaid);
        localStorage.setItem("orderId", objOrderId);
        console.log(medexOrder, "apiSchemaFormat1");
        apiSchemaFormat.orderId = medexOrder?.orderId;
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaData.changelog = medexOrder?.changelog;
        apiSchemaFormat.customerInfo.medexUid =
          medexOrder?.customerInfo.medexUid;
        apiSchemaFormat.customerInfo.appUserId =
          medexOrder?.customerInfo?.appUserId;
        apiSchemaFormat.customerInfo.appUserDisplayId =
          medexOrder?.customerInfo?.appUserDisplayId;
        apiSchemaFormat.customerInfo.fullName =
          medexOrder?.customerInfo?.fullName;
        apiSchemaFormat.customerInfo.phone = medexOrder?.customerInfo?.phone;
        apiSchemaFormat.customerInfo.email = medexOrder?.customerInfo?.email;
        apiSchemaFormat.customerInfo.age = medexOrder?.customerInfo?.age;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.customerInfo?.address;

        apiSchemaFormat.rateCardInfo.rateCardId =
          medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName =
          medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.lineItems = medexOrder?.lineItems;

        apiSchemaFormat.referralInfo.referrerId =
          medexOrder?.referralInfo?.referrerId;
        apiSchemaFormat.referralInfo.referrerType =
          medexOrder?.referralInfo?.referrerType;
        apiSchemaFormat.referralInfo.referrerName =
          medexOrder?.referralInfo?.referrerName;
        apiSchemaFormat.referralInfo.referrerNameId =
          medexOrder?.referralInfo?.referrerNameId;

        setOrderTableItems(medexOrder?.lineItems);
        setTableItemData(medexOrder?.lineItems);
        getCancelledItemsData(medexOrder?.lineItems);

        let discountStatus;
        if (apiSchemaFormat?.lineItems[0]?.discountInfo) {
          discountStatus = true;
        } else {
          discountStatus = false;
        }
        setGetDiscountStatus(discountStatus);

        apiSchemaFormat.agreementInfo.agreementId =
          medexOrder?.agreementInfo?.agreementId;
        apiSchemaFormat.agreementInfo.agreementName =
          medexOrder?.agreementInfo?.agreementName;
        apiSchemaFormat.agreementInfo.sponsorshipPercent =
          medexOrder?.agreementInfo?.sponsorshipPercent;

        apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid = amountPaid;

        apiSchemaFormat.openInfo.openedAt = medexOrder?.openInfo?.openedAt;
        apiSchemaFormat.openInfo.openedBy = medexOrder?.openInfo?.openedBy;
        apiSchemaFormat.openInfo.description =
          medexOrder?.openInfo?.description;

        apiSchemaFormat.closedInfo.closedAt = medexOrder?.closedInfo?.closedAt;
        apiSchemaFormat.closedInfo.closedBy = medexOrder?.closedInfo?.closedBy;
        apiSchemaFormat.closedInfo.description =
          medexOrder?.closedInfo?.description;

        apiSchemaFormat.cancelInfo.cancelledAt =
          medexOrder?.cancelInfo?.cancelledAt;
        apiSchemaFormat.cancelInfo.cancelledBy =
          medexOrder?.cancelInfo?.cancelledBy;
        apiSchemaFormat.cancelInfo.cancelReason =
          medexOrder?.cancelInfo?.cancelReason;
        apiSchemaFormat.cancelInfo.description =
          medexOrder?.cancelInfo?.description;

        apiSchemaFormat.refundInfo = medexOrder?.refundInfo;

        apiSchemaFormat.payments = medexOrder?.payments;
        apiSchemaFormat.supportedDocuments = medexOrder?.supportedDocuments;
        apiSchemaFormat.orderType = medexOrder?.orderType;
        apiSchemaFormat.sponsorInfo = medexOrder?.sponsorInfo;

        apiSchemaFormat.employerInfo.employerId =
          medexOrder?.employerInfo?.employerId;
        apiSchemaFormat.employerInfo.employerName =
          medexOrder?.employerInfo?.employerName;
        apiSchemaFormat.employerInfo.employeeIdentityDocuments =
          medexOrder?.employerInfo?.employeeIdentityDocuments; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress =
          medexOrder?.employerInfo?.employerAddress;

        setApiSchemaData(apiSchemaFormat);

        console.log(
          apiSchemaFormat,
          medexOrder,
          "apiSchemaFormat order in order id func"
        );
      }

      console.log(amountPaid, "amount paid variable");
    } catch (error: any) {
      console.log(error.message);
    }
  };


  useEffect(() => {
    getData();

    // setApiSchemaData(apiSchemaFormat);
  }, [
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    router?.query?.orderId,
    apiSchemaData,
  ]);

  const getCancelledItemsData = useCallback((itemsData) => {
    if (cancelledItems.length === 0) {
      itemsData?.map((items: any) => {
        if (
          items.status === LineItemStatus.CANCEL_REQUESTED &&
          items.cancelRequestRaised === true
        ) {
          cancelledItems.push(items);
          console.log(cancelledItems, "cancelledItems1");
        }
      });
      console.log(cancelledItems, itemsData, "123456");
      setCancelledItems([...cancelledItems]);
    }
  }, []);

  console.log("router", router);

  return (
    <>
      <div className="flex flex-col max-h-[51rem] overflow-y-auto">
        <div>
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
            setTableItemData={setTableItemData}
            setApiSchemaData={setApiSchemaData}
            cancelledItems={cancelledItems}
            setCancelledItems={setCancelledItems}
            orderTableItems={orderTableItems}
            setOrderTableItems={setOrderTableItems}
            totalRefundableAmount={totalRefundableAmount}
            // setTotalRefundableAmount={setTotalRefundableAmount}
            totalRefundedAmount={totalRefundedAmount}
            approvalAmount={approvalAmount}
            setApprovalAmount={setApprovalAmount}
          />
        </div>
        <div>
          <BillCustomerInfo customerDetails={apiSchemaData} />
        </div>

        {/* <div>
        <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />
      </div> */}

        {/* <div style={{ marginTop: "10%" }}>
        {apiSchemaData?.orderType === MedexOrderType.RETAIL && apiSchemaData?.status !== MedexOrderStatus?.CANCELLATION_IN_PROGRESS ? (
          <BillRetail
            apiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            setTableItemData={setTableItemData}
            tableItemData={tableItemData}
          />
        ) : null}
      </div> */}

        {/* {router?.route ===
        "/billing/BillCancelProgressPage" ? null : apiSchemaData?.orderType ===
          MedexOrderType.CORPORATE_AGREEMENT ? (
        <BillCoorporate
          apiData={apiSchemaData}
          setTableItemData={setTableItemData}
          setApiSchemaData={setApiSchemaData}
          disable={true}
        />
      ) : null} */}

        {/* <div>
        {apiSchemaData?.orderType === MedexOrderType.RETAIL ||
        apiSchemaData?.rateCardInfo?.rateCardId ? (
          <BillAddItem
            apiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            tableItemData={tableItemData}
            setTableItemData={setTableItemData}
          />
        ) : null}
      </div> */}

        {apiSchemaData?.status === MedexOrderStatus.PENDING ||
        apiSchemaData?.status === MedexOrderStatus?.CLOSED ? (
          <Message
            apiSchemaData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            // creditAt={creditAt}
            // setCreditAt={setCreditAt}
          />
        ) : null}

        <div className="mb-40">
          {apiSchemaData?.status ===
          MedexOrderStatus?.CANCELLATION_IN_PROGRESS ? (
            <AdditionalCancellationInfo apiSchemaData={apiSchemaData} />
          ) : null}
          {apiSchemaData?.status ===
          MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS ? (
            <AdditionalEMIInProgressInfo apiSchemaData={apiSchemaData} />
          ) : null}
        </div>

        <div>
          <h2 className= "m-4">Cancellation Requested Items: </h2>
        </div>

        <div>
          <CancelledItemsList
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
            setTableItemData={setTableItemData}
            tableItemData={tableItemData}
            mappedItems={mappedItems}
            setMappedItems={setMappedItems}
            isDiscountEnabled={getDiscountStatus}
            cancelledItems={cancelledItems}
            setCancelledItems={setCancelledItems}
            hidecancel={false}
            cancelApproval={false}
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
            cancelledItems={cancelledItems}
          />
        </div>
        
      </div>
    </>
  );
};
export default BillCancelProgress;
