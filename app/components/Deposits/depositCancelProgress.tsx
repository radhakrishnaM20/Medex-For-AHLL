//

import { useState } from "react";
import ItemsList from "./ItemsList";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import Reffered from "./Reffered";
import BillCancelAction from "./DepositCancelAction";
import DepositBillTotal from "./DepositBillTotal";
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import DailogBox from "../Billing/DailogBox";
import { depositsSchema } from "../../schemaFiles/depositSchema";
import depositservice from "../../services/deposit.service";
import BillSponsorInfo from "../Billing/BillSponsorInfo";
import ordersService from "../../services/orders.service";

const initialValues = {
  clientType: "",
  refundMode: "",
  accountName: "",
  accountNo: "",
  ifsc: "",
};

const DepositCancelProgress = () => {
  const router = useRouter();
 
  let objOrderId: any = router.query.depositId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(objOrderId, "loggedInUser");

  const apiSchemaFormat = depositsSchema;
  (apiSchemaFormat.clientId = loggedInUser?.appId),
    (apiSchemaFormat.depositId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    });

  const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
  const [creditAt, setCreditAt] = useState(initialValues);
  const [tableItemData, setTableItemData] = useState([]);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false); 
  const [approvalLogId, setApprovalLogId] = useState<any>()

  console.log(apiSchemaFormat, "Main Api Data With All Data ");

  const getData = async () => {
    let amountPaid = 0;
    try {
      if (router.query.depositId) {
        const medexOrder = await depositservice
          .getDepositsByDepositId(
            objOrderId
            // loggedInUser?.decodedTokenInfo?.facility?.facilityId
          )
          .then((res) => res.data?.depositData);
        amountPaid = Number(medexOrder?.amountPaid);
        console.log(medexOrder, "apiSchemaFormat1");
        apiSchemaFormat.depositId = medexOrder?.depositId;
        apiSchemaFormat.depositStatus = medexOrder?.depositStatus;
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

        // apiSchemaFormat.rateCardInfo.rateCardId = medexOrder?.rateCardInfo?.rateCardId;
        // apiSchemaFormat.rateCardInfo.rateCardName = medexOrder?.rateCardInfo?.rateCardName;

        apiSchemaFormat.referralInfo.referralId =
          medexOrder?.referralInfo?.referralId;
        apiSchemaFormat.referralInfo.referralType =
          medexOrder?.referralInfo?.referralType;
        apiSchemaFormat.referralInfo.referralName =
          medexOrder?.referralInfo?.referralName;
        apiSchemaFormat.referralInfo.clientId =
          medexOrder?.referralInfo?.clientId;
        apiSchemaFormat.referralInfo.referralTypeId =
          medexOrder?.referralInfo?.referralTypeId;
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
          medexOrder?.referralInfo?.contactInfo.phoneNumber;
        apiSchemaFormat.referralInfo.contactInfo.email =
          medexOrder?.referralInfo?.contactInfo.email;
        apiSchemaFormat.referralInfo.contactInfo.phoneNumber =
          medexOrder?.referralInfo?.contactI

        apiSchemaFormat.skus = medexOrder?.skus;

        // apiSchemaFormat.totalAmount = medexOrder?.totalAmount;
        // apiSchemaFormat.employerToPay = medexOrder?.employerToPay;
        // apiSchemaFormat.customerToPay = medexOrder?.customerToPay;
        // apiSchemaFormat.amountPaid = amountPaid;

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
        apiSchemaFormat.cancelInfo.description =
          medexOrder?.cancelInfo?.description;
        (apiSchemaData.totalAmount = medexOrder?.totalAmount),
          (apiSchemaData.paidAmount = medexOrder?.paidAmount),
          (apiSchemaFormat.rejectInfo = medexOrder?.rejectInfo);

        setTableItemData(medexOrder?.skus);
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

  console.log(apiSchemaData, "api schema data first");

  const getApprovalInfo = async () => {
    const getApprovalId = await ordersService.getApprovalLog(apiSchemaFormat?.depositId).then((res) => {
      console.log(res?.data?.approvalList?.approvalHierarchyId, "approval info in app")
      setApprovalLogId(res?.data?.approvalList?.approvalHierarchyId)
    })
}

  useEffect(() => {
    getData();
    getApprovalInfo()
    setApiSchemaData(apiSchemaFormat);
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  return (
    <>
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
          approvalLogId={approvalLogId}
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
      <div>
        <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />
      </div>

      {/* <div>
        {
          (apiSchemaData?.status === MedexOrderStatus.PENDING || apiSchemaData?.status === MedexOrderStatus?.CLOSED) ?
            <Message apiSchemaData={apiSchemaData} setApiSchemaData={setApiSchemaData}
              creditAt={creditAt} setCreditAt={setCreditAt} /> : null}
      </div> */}
      <div>
        <ItemsList
          ApiData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
        />
      </div>
      <div>
        <DepositBillTotal
          apiSchemaData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          tableItemData={tableItemData}
          hidecancel={false}
        />
      </div>
    </>
  );
};
export default DepositCancelProgress;
