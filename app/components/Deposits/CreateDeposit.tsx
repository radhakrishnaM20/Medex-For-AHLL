import BillCustomerInfo from "../Billing/BillCustomerInfo";
import ItemsList from "../Billing/ItemsList";
import Reffered from "../Deposits/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ahllbillingService from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { depositsSchema } from "../../schemaFiles/depositSchema";
import BillAddItem from "../Deposits/BillAddItem"
export default function Deposits() {
  const [depositDetails, setDepositDetails] = useState([]);
  const [apiSchemaData, setApiSchemaData] = useState("");
  const [tableItemData, setTableItemData] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo

  );

  const router = useRouter();
  const visitId: any = router?.query?.visitId;
  const depositSchemaFormat = depositsSchema;
  const facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
  const getDeposit = async () => {
    if (visitId) {
      const medexDeposit = await ahllbillingService.getPDetailsByVisit(
        visitId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      


      console.log(medexDeposit?.data?.ahllVisit, `medexdeposit`);
      (depositSchemaFormat.depositId = ""),
        (depositSchemaFormat.clientId = ""),
        (depositSchemaFormat.customerInfo.medexUid =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.medexUid),
        (depositSchemaFormat.customerInfo.appUserId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserId),
        (depositSchemaFormat.customerInfo.appUserDisplayId =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.appUserDisplayId),
        (depositSchemaFormat.customerInfo.fullName =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.patientName),
        (depositSchemaFormat.customerInfo.age =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.age),
        (depositSchemaFormat.customerInfo.gender =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.gender),
        (depositSchemaFormat.customerInfo.email =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.email),
        (depositSchemaFormat.customerInfo.phone =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.mobileNo),
        (depositSchemaFormat.customerInfo.address =
          medexDeposit?.data?.ahllVisit?.patientDetails?.[0]?.address),
        (depositSchemaFormat.depositStatus = ""),
        (depositSchemaFormat.referralInfo.referrerTypeId = ""),
        (depositSchemaFormat.referralInfo.referrerType = ""),
        (depositSchemaFormat.referralInfo.referrerId = ""),
        (depositSchemaFormat.referralInfo.referrerName = ""),
        (depositSchemaFormat.skus = []),
        (depositSchemaFormat.amount = ""),
        (depositSchemaFormat.payments = []),
        (depositSchemaFormat.convertedInfo.convertedAt = ""),
        (depositSchemaFormat.convertedInfo.convertedBy = ""),
        (depositSchemaFormat.convertedInfo.description = ""),
        (depositSchemaFormat.cancelInfo.cancelledAt = ""),
        (depositSchemaFormat.cancelInfo.cancelledBy = ""),
        (depositSchemaFormat.cancelInfo.description = "");

      console.log(depositSchemaFormat, "depositschema format");
      setApiSchemaData(depositSchemaFormat);
    }
  };

  // setTableItemData(medexOrder?.lineItems);

  console.log(apiSchemaData, `apiSchemaData`);

  useEffect(() => {
    getDeposit();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  return (
    <>
      <BillCustomerInfo customerDetails={apiSchemaData} />
      <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData}/>
      <BillAddItem
          apiData={apiSchemaData} setApiSchemaData={setApiSchemaData}
          tableItemData={tableItemData}
          setTableItemData={setTableItemData}

        /> 
      {/* <ItemsList />
      <DepositBillTotal /> */}

      <button
        type="button"
        className="float-right inline-flex m-4 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Checkout
      </button>
    </>
  );
}
