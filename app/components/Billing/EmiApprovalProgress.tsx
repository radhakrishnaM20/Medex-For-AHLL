
import { useState } from "react";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import BillCancelAction from "./BillCancelAction";
import BillCustomerInfo from "./BillCustomerInfo";
import DailogBox from "./DailogBox";
import { ordersSchema } from "../../schemaFiles/orders";
import { AdditionalEMIInProgressInfo } from "./AdditionalEMIInProgressInfo";
import BillSponsorInfo from "./BillSponsorInfo";
import { Button, Collapse } from "antd";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};
const { Panel } = Collapse;
const EmiApprovalProgress = () => { 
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
  const [approvalLogId, setApprovalLogId] = useState<any>()

  const getDataforApproval = async () => {
    let amountPaid = 0;
    try {
      if (router.query.orderId) {
        // const medexOrder =
        await ordersService.getOrderByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ).then((res) => {
          // alert('Hi');
          amountPaid = Number(res.data?.order?.amountPaid);
          localStorage.setItem("orderId", objOrderId);
          apiSchemaFormat.orderId = res.data?.order?.orderId;
          apiSchemaFormat.status = res.data?.order?.status;

          apiSchemaFormat.customerInfo.medexUID =
            res.data?.order?.customerInfo.medexUID;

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

          // apiSchemaFormat.sponsorInfo.raisedAt =
          //   res.data?.order?.sponsorInfo?.raisedAt;
          // apiSchemaFormat.sponsorInfo.sponsorAmount =
          //   res.data?.order?.sponsorInfo?.sponsorAmount;
          //   apiSchemaFormat.sponsorInfo.emiDocuments =  res.data?.order?.sponsorInfo?.emiDocuments

          apiSchemaFormat.rateCardInfo.rateCardId =
            res.data?.order?.rateCardInfo?.rateCardId;
          apiSchemaFormat.rateCardInfo.rateCardName =
            res.data?.order?.rateCardInfo?.rateCardName;

            apiSchemaFormat.referralInfo.referralId =
            res.data?.order?.referralInfo?.referralId;
          apiSchemaFormat.referralInfo.referralType =
          res.data?.order?.referralInfo?.referralType;
          apiSchemaFormat.referralInfo.referralName =
          res.data?.order?.referralInfo?.referralName;
          apiSchemaFormat.referralInfo.clientId =
          res.data?.order?.referralInfo?.clientId;
          apiSchemaFormat.referralInfo.referralType =
          res?.data?.referralInfo?.referralType;
          apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
          res.data?.order?.referralInfo?.contactInfo.phoneNumber;
          apiSchemaFormat.referralInfo.contactInfo.email =
          res.data?.order?.referralInfo?.contactInfo.email;
          apiSchemaFormat.referralInfo.contactInfo.address =
          res.data?.order?.referralInfo?.contactInfo?.address;
  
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
        });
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

  useEffect(() => {
    getDataforApproval();
    getApprovalInfo()

    // setApiSchemaData(apiSchemaFormat);
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, router.query]);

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
          approvalLogId = {approvalLogId}
        />
      </div>
      <div
          className={`grid gap-1 ${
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
