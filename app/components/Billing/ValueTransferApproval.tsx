import { useState } from "react";
import CancelledItemsList from "./CancelledItemsList";
import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import { LineItemStatus, MedexOrderStatus, MedexOrderType, ApprovalStatus } from "../../models/MedexOrder";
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
import { Button, Collapse } from "antd";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const { Panel } = Collapse;
const BillCancelProgress = () => {
  const router = useRouter();
  const queryId: any = router.query?.visitId;
  let vistId: any;
  let objOrderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const apiSchemaFormat: any = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.appId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    });

  const [discountApprover, setDiscountApprover] = useState();
  const [discretionaryDiscountApprovers, setDiscretionaryDiscountApprovers] =
    useState([]);

  const [discretionaryPercentage, setDiscretionaryPercentage] =
    useState<any>(0);

  const [discretionaryDiscountable, setDiscretionaryDiscountable] =
    useState<any>(0);

  const [serviceWiseDiscount, setServiceWiseDiscount] = useState({ serviceWiseType: null, discountMode: null });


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
  const [checkOutButtonDisbale, setCheckOutButtonDisbale] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dueAmountForEmail, setDueAmountForEmail] = useState(0)
  const [shown, setShown] = useState(false);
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
        apiSchemaFormat.orderId = medexOrder?.orderId;
        apiSchemaFormat.visitId = medexOrder?.visitId;
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaData.changelog = medexOrder?.changelog;
        apiSchemaFormat.customerInfo.medexUID =
          medexOrder?.customerInfo.medexUID;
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
        apiSchemaFormat.visitDisplayId = medexOrder.visitDisplayId;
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
        setMappedItems(() => apiSchemaFormat?.lineItems);
        setApiSchemaData(apiSchemaFormat);

      }

    } catch (error: any) {
      // console.log(error.message);
    }
  };

  const getApprovalInfo = async () => {
    const getApprovalId = await ordersService.getApprovalLog(apiSchemaFormat?.orderId).then((res) => {
      res?.data?.approvalList?.changeLog?.map((chngLogs: any) => {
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
        }
      });
      setCancelledItems([...cancelledItems]);
    }
  }, []);

  function renderHeader(data: any) {
    function routeToCustomerPage() {
      router.push(`/customer/${data?.customerInfo?.medexUID}`);
    }
    return (
      <div className="">
        <span className="">Customer Info: </span>
        <Button type="text" onClick={() => routeToCustomerPage()} className="h-max p-0 m-0 text-blue-500 underline font-semibold">{data?.customerInfo?.appUserDisplayId}</Button>
      </div>
    )
  }

  function renderSponsorInfo() {
    return (
      <div className="flex items-center">
        <span>Sponsor Info: </span>
        <span className="text-md font-semibold">&nbsp;{apiSchemaData?.employerInfo?.employerName}</span>
      </div>
    )
  }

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
        <div className="bg-white sticky top-0" style={{ zIndex: 6 }}>
          <div className="p-2">
          <ValueTransferCancelAction
            ApiData={apiSchemaData}
          // tableItemData={tableItemData}
          // setTableItemData={setTableItemData}
          // setApiSchemaData={setApiSchemaData}
          // cancelledItems={cancelledItems}
          // setCancelledItems={setCancelledItems}
          // orderTableItems={orderTableItems}
          // setOrderTableItems={setOrderTableItems}
          // totalRefundableAmount={totalRefundableAmount}
          // // setTotalRefundableAmount={setTotalRefundableAmount}
          // totalRefundedAmount={totalRefundedAmount}
          // approvalAmount={approvalAmount}
          // setApprovalAmount={setApprovalAmount}
          />
        </div>
        </div>
        <div
          className={`grid px-2 gap-1 ${
            apiSchemaData?.employerInfo?.employerId
              ? "grid-cols-1"
              : "grid-cols-1"
          }`}
        >
          {/* Customer */}
          <Collapse
            defaultActiveKey={["0"]}
            className="mt-1 customCollapse"
          >
            <Panel
              header={renderHeader(apiSchemaData)}
              key="1"
              className="bg-white"
            >
              <BillCustomerInfo customerDetails={apiSchemaData} />
            </Panel>
          </Collapse>

          {/* Sponsor (only if present) */}
          {apiSchemaData?.employerInfo?.employerId ? (
            <Collapse
              defaultActiveKey={["0"]}
              className="mb-1 customCollapse sponsorInfo"
            >
              <Panel
                header={renderSponsorInfo()}
                key="1"
                className="bg-white"
              >
                <BillSponsorInfo sponsorInfo={apiSchemaData?.employerInfo} />
              </Panel>
            </Collapse>
          ) : null}
        </div>
        {apiSchemaData?.status === MedexOrderStatus.PENDING ||
          apiSchemaData?.status === MedexOrderStatus?.CLOSED ? (
          <Message
            apiSchemaData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          />
        ) : null}

        <div className="px-2">
          <Reffered
            ApiData={apiSchemaData}
            parentType={"orders"}
            setApiSchemaData={setApiSchemaData}
          />
        </div>
        <div className="px-2">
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
                setCheckOutButtonDisbale={setCheckOutButtonDisbale}
                setLoading={setLoading}
                setShown={setShown}
                serviceWiseDiscount={serviceWiseDiscount}
                discretionaryPercentage={discretionaryPercentage}
                setDiscretionaryPercentage={setDiscretionaryPercentage}
                discretionaryDiscountable={discretionaryDiscountable}
                setDiscretionaryDiscountable={setDiscretionaryDiscountable}
                discountApprover={discountApprover}
                discretionaryDiscountApprovers={discretionaryDiscountApprovers}
                setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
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
                setDueAmountForEmail={setDueAmountForEmail}
                VALUE_TRANSFER_APPROVAL_PENDING={MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING} // this is for applying condition for approval side,please re check it once before removing
                setCheckOutButtonDisbale={setCheckOutButtonDisbale}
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
