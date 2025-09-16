import { useState } from "react";
import CancelledItemsList from "./CancelledItemsList";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import {
  LineItemStatus,
  MedexOrderStatus,
} from "../../models/MedexOrder";
import BillCancelAction from "./BillCancelAction";
import BillCustomerInfo from "./BillCustomerInfo";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import { AdditionalCancellationInfo } from "./AdditionalCancellationInfo";
import { AdditionalEMIInProgressInfo } from "./AdditionalEMIInProgressInfo";
import BillSponsorInfo from "./BillSponsorInfo";
import ordersService from "../../services/orders.service";
import TableList from "../fullfillments/tableItems";
import fulfillmentService from "../../services/fulfillment.service";
import PostBillDiscountDetails from "./PostBillDiscountDetails";
import BillTotalForApproval from "./BillTotalForApproval";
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

  const [showActionCenter, setShowActionCenter] = useState(false);

  const [discretionaryPercentage, setDiscretionaryPercentage] =
    useState<any>(0);

  const [discretionaryDiscountable, setDiscretionaryDiscountable] =
    useState<any>(0);

    const [discretionaryDiscountApprovers, setDiscretionaryDiscountApprovers] =
    useState([]);

  const [serviceWiseDiscount, setServiceWiseDiscount] = useState({ serviceWiseType: null, discountMode: null });
const [shown, setShown] = useState(false);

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
  const [approvalLogId, setApprovalLogId] = useState<any>()
  const [fulfillmentData, setFulfillmentData] = useState([]);



  const queryParams = new URLSearchParams(window.location.search);
  const isApprovalRequested = queryParams.get('commanApproval') === 'true';
  const [showButtons, setShowButtons] = useState(!isApprovalRequested);

  useEffect(() => {
    setShowButtons(!isApprovalRequested);
  }, [isApprovalRequested]);

  // console.log("showButtons11111", showButtons)

  const getData = async () => {
    let amountPaid = 0;
    try {
      if (router?.query?.orderId) {
        const medexOrder = await ordersService.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => res.data?.order);
        // const getCancelledItems = await ordersService.getCancelledLineItem(
        //   objOrderId
        // );
        amountPaid = Number(medexOrder?.amountPaid);
        localStorage.setItem("orderId", objOrderId);
        apiSchemaFormat.orderId = medexOrder?.orderId;
        apiSchemaFormat.status = medexOrder?.status;
        apiSchemaFormat.changelog = medexOrder?.changelog;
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
        apiSchemaFormat.customerInfo.dobInEpoch = medexOrder?.customerInfo?.dobInEpoch;
        apiSchemaFormat.customerInfo.gender = medexOrder?.customerInfo?.gender;
        apiSchemaFormat.customerInfo.address =
          medexOrder?.customerInfo?.address;

        apiSchemaFormat.rateCardInfo.rateCardId =
          medexOrder?.rateCardInfo?.rateCardId;
        apiSchemaFormat.rateCardInfo.rateCardName =
          medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.lineItems = medexOrder?.lineItems;

        apiSchemaFormat.referralInfo.referralId =
          medexOrder?.referralInfo?.referralId;
        apiSchemaFormat.referralInfo.referralType =
          medexOrder?.referralInfo?.referralType;
        apiSchemaFormat.referralInfo.referralName =
          medexOrder?.referralInfo?.referralName;
        apiSchemaFormat.referralInfo.clientId =
          medexOrder?.referralInfo?.clientId;
        apiSchemaFormat.referralInfo.referralType =
          medexOrder?.referralInfo?.referralType;
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
          medexOrder?.referralInfo?.contactInfo.phoneNumber;
        apiSchemaFormat.referralInfo.contactInfo.email =
          medexOrder?.referralInfo?.contactInfo.email;
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
          medexOrder?.referralInfo?.contactInfo?.phoneNumber;
        apiSchemaFormat.postBillDiscount = medexOrder?.postBillDiscount
        apiSchemaFormat.cancelRefBillNo = medexOrder?.cancelRefBillNo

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
        apiSchemaFormat.totalAfterDiscount = medexOrder?.totalAfterDiscount;
        apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        apiSchemaFormat.amountPaid = amountPaid;
        apiSchemaFormat.refundableAmount = medexOrder?.refundableAmount
        apiSchemaFormat.dueAmount = medexOrder?.dueAmount;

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
        apiSchemaFormat.orderBillId = medexOrder?.orderBillId;
        apiSchemaFormat.refundPatientDepositInfo = medexOrder?.refundPatientDepositInfo;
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

        setApiSchemaData({ ...apiSchemaFormat });
      }
    } catch (error: any) {
      // console.log(error.message);
    }
  };

  const getApprovalInfo = async () => {
    const getApprovalId = await ordersService.getApprovalLog(apiSchemaFormat?.orderId).then((res) => {
      setApprovalLogId(res?.data?.approvalList?.approvalHierarchyId)
    })
  }

  const orderData = async (objOrderId: any) => {
    const data = await fulfillmentService.getFulfillmentByOrderId(objOrderId);
    setFulfillmentData(data?.data?.fullfillmentData);
  };

  useEffect(() => {
    getData();
    getApprovalInfo();
    orderData(objOrderId)
  }, [
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    router?.query?.orderId,

  ]);

  // console.log(apiSchemaData?.refundInfo, "refundInforefundInforefundInforefundInfo-123");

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
        <Button onClick={() => routeToCustomerPage()} type="text" className="h-max p-0 m-0 text-blue-500 underline font-semibold">{data?.customerInfo?.appUserDisplayId}</Button>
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
              totalRefundedAmount={totalRefundedAmount}
              approvalAmount={approvalAmount}
              setApprovalAmount={setApprovalAmount}
              approvalLogId={approvalLogId}
              commanApproval={showButtons}
            />
          </div>
        </div>
        <div
          className={`grid gap-1 pb-2 px-2 ${apiSchemaData?.employerInfo?.employerId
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
        {/* {apiSchemaData?.status === MedexOrderStatus.PENDING ||
          apiSchemaData?.status === MedexOrderStatus?.CLOSED ? (
          <Message
            apiSchemaData={apiSchemaData}
            setApiSchemaData={setApiSchemaData}
          // creditAt={creditAt}
          // setCreditAt={setCreditAt}
          />
        ) : null} */}

        <div className="">

          <AdditionalCancellationInfo apiSchemaData={apiSchemaData} />

          {apiSchemaData?.status ===
            MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS && apiSchemaData?.refundInfo ? (
            <AdditionalEMIInProgressInfo apiSchemaData={apiSchemaData} />
          ) : null}
        </div>
        {/* <br /> */}
        <div>
          <h2 className="m-0 p-2 font-semibold text-base">Cancellation Requested Items: </h2>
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
            setShown={setShown}
            setServiceWiseDiscount={setServiceWiseDiscount}
            serviceWiseDiscount={serviceWiseDiscount}
            discretionaryPercentage={discretionaryPercentage}
            setDiscretionaryPercentage={setDiscretionaryPercentage}
            discretionaryDiscountable={discretionaryDiscountable}
            setDiscretionaryDiscountable={setDiscretionaryDiscountable}
            discretionaryDiscountApprovers={discretionaryDiscountApprovers}
            setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
          />
        </div>
        {apiSchemaData?.postBillDiscount?.discountInfo?.discountValue > 0 ?
          <PostBillDiscountDetails
            apiSchemaData={apiSchemaData}
          />
          : null
        }
        <div>
          <BillTotalForApproval apiData={apiSchemaData} isDiscountEnabled={getDiscountStatus} />

          {/* <BillTotal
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
          /> */}
        </div>
        <div>
          <TableList
            fulfillmentData={fulfillmentData}
            orderData={orderData}
            orderId={objOrderId}
            showUpdate={false}
          />
        </div>

      </div>
    </>
  );
};
export default BillCancelProgress;
