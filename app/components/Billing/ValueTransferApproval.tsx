import { useState } from "react";
import CancelledItemsList from "./CancelledItemsList";
import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import { LineItemStatus, MedexOrderStatus, MedexOrderType,ApprovalStatus } from "../../models/MedexOrder";
import BillCancelAction from "./BillCancelAction";
import Message from "./Message";
import BillCustomerInfo from "./BillCustomerInfo";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import { AdditionalCancellationInfo } from "./AdditionalCancellationInfo";
import { AdditionalEMIInProgressInfo } from "./AdditionalEMIInProgressInfo";
import BillSponsorInfo from "./BillSponsorInfo";
import ordersService from "../../services/orders.service";
import Reffered from "./Reffered";
import BillCoorporate from "./BillCoorporate";
import TableList from "../fullfillments/tableItems";
import ItemsList from "./ItemsList";
import fulfillmentService from "../../services/fulfillment.service";
import ValueTransferCancelAction from "./ValueTransferActionCenter";
import CommentBoxDiscountReject from "./CommentBoxDiscountReject";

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
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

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
  const [selectedAgreement, setSelectedAgreement] = useState("");
  const [documentsRequired, setDocumentsRequired] = useState(false);
  const [billInstructions, setBillInstructions] = useState("");
  const [fulfillmentData, setFulfillmentData] = useState([]);
  const [refundableAmountForEmail, setRefundableAmountForEmail] = useState(0);
  const [approvalStatus, setApprovalStatus] = useState(false)
  const [approvalLogId, setApprovalLogId] = useState<any>()

  console.log(apiSchemaFormat, "Main Api Data With All Data ");

  const getData = async () => {
    let amountPaid = 0;
    try {
      if (router?.query?.orderId) {
        const medexOrder = await ordersService
          .getOrderByOrderId(
            objOrderId,
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
          )
          .then((res) => res.data?.order);
        const getCancelledItems = await ordersService.getCancelledLineItem(
          objOrderId
        );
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
        apiSchemaFormat.customerInfo.dobInEpoch =
          medexOrder?.customerInfo?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.customerInfo?.address;

        apiSchemaFormat.rateCardInfo.rateCardId =
          medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName =
          medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.lineItems = medexOrder?.lineItems;
        apiSchemaFormat.valueTransferInfo = medexOrder?.valueTransferInfo;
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
        apiSchemaFormat.employerInfo.documents =
          medexOrder?.employerInfo?.documents; //selectedEmployerSettings?.documents ? selectedEmployerSettings?.documents : blobUrl,
        apiSchemaFormat.employerInfo.employerAddress =
          medexOrder?.employerInfo?.employerAddress;
        apiSchemaFormat.employerInfo.employeeId =
          medexOrder?.employerInfo?.employeeId;

        // let valueTransferInfo: {
        //   lineItems: [],
        //   rejectInfo: {
        //     rejectedAt: 0,
        //    rejectedBy: "",
        //     rejectedReason: "",
        //     description: "",
        //   },   
        // }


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

  const getApprovalInfo = async () => {
    const getApprovalId = await ordersService.getApprovalLog(apiSchemaFormat?.orderId).then((res) => {
      res?.data?.approvalList?.changeLog?.map((chngLogs:any) => {
        console.log(chngLogs,"console.log(chngLogs)")
        if (chngLogs?.email === loggedInUser?.email && chngLogs?.status !== 'Pending') {
          setApprovalStatus(true)
        }
      })
      setApprovalLogId(res?.data?.approvalList?.approvalHierarchyId)

    })
  }


  const rejectDiscount = async () => {

    if (!rejectReason.length) {
      setAlertMessageStatus(true);
      return setAlertMessage("Add reject reason");
    }
    alert("wfjhqewhejfgwg")
    // ordersService.updateApproval(approvalLogId, loggedInUser.email, ApprovalStatus.REJECTED,rejectReason).then((res) => {
    //   setAlertMessageStatus(true);
    //   return setAlertMessage(res?.data?.approvalLog);
    // })

    // router.push({
    //   pathname: "../cancellation/cancellationDashboard",
    // });
  };

  const orderData = async (objOrderId: string) => {
    const data = await fulfillmentService.getFulfillmentByOrderId(objOrderId);
    setFulfillmentData(data?.data?.fullfillmentData);
  };


  useEffect(() => {
    getData();
    orderData(objOrderId);
    getApprovalInfo();
    // setApiSchemaData(apiSchemaFormat);
  }, [
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    router?.query?.orderId,
  ]);

  const getCancelledItemsData = useCallback((itemsData) => {
    if (cancelledItems.length === 0) {
      itemsData?.map((items: any) => {
        if (
          items.status === LineItemStatus.CANCEL_REQUESTED
          // items.cancelRequestRaised === true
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
      <div className="flex flex-col max-h-[44.5rem] overflow-y-auto">
        <div>
          <DailogBox
            open={open}
            setOpen={setOpen}
            titleDataValue={titleDataValue}
          />
        </div>
        <div>
          <ValueTransferCancelAction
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
        {apiSchemaData?.employerInfo?.employerId === null ||
          apiSchemaData?.employerInfo?.employerId === undefined ||
          apiSchemaData?.employerInfo?.employerId === "" ? null : (
          <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
        )}
        {apiSchemaData?.status === MedexOrderStatus.PENDING ||
          apiSchemaData?.status === MedexOrderStatus?.CLOSED ? (
          <Message
            apiSchemaData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          // creditAt={creditAt}
          // setCreditAt={setCreditAt}
          />
        ) : null}

        <div>
          <Reffered
            ApiData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          />
        </div>
        <div>
          <BillCoorporate
            apiData={apiSchemaData}
            setTableItemData={setTableItemData}
            tableItemData={tableItemData}
            setSelectedAgreement={setSelectedAgreement}
            selectedAgreement={selectedAgreement}
            setApiSchemaData={setApiSchemaData}
            documentsRequired={documentsRequired}
            setDocumentsRequired={setDocumentsRequired}
            setBillInstructions={setBillInstructions}
            billInstructions={billInstructions}

          />
        </div>
        <div>



          <div>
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
                selectedAgreement={selectedAgreement}
                mappedItems={mappedItems}
                setCheckoutHide={setCheckoutHide}
                totalRefundableAmount={totalRefundableAmount}
                setTotalRefundableAmount={setTotalRefundableAmount}
                totalRefundedAmount={totalRefundedAmount}
                setTotalRefundedAmount={setTotalRefundedAmount}
                cancelledItems={cancelledItems}
                setOpenCommentBox={setOpenCommentBox}
                setRefundableAmountForEmail={setRefundableAmountForEmail}
                VALUE_TRANSFER_APPROVAL_PENDING={MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING} // this is for applying condition for approval side,please re check it once before removing
              />
            </div>
            {apiSchemaData?.status === MedexOrderStatus.NEW ||
              apiSchemaData.status === MedexOrderStatus.OPEN ||
              apiSchemaData?.status === MedexOrderStatus.PENDING ? null : (
              <TableList
                fulfillmentData={fulfillmentData}
                orderData={orderData}
                orderId={objOrderId}
                showUpdate={true}
              />
            )}
          </div>
          <div>
            <CommentBoxDiscountReject
              open={openCommentBox}
              setOpen={setOpenCommentBox}
              setRejectReason={setRejectReason}
              rejectDiscount={rejectDiscount}
            />
          </div>
        </div>
      </div>
    </>
  );
};
export default BillCancelProgress;
