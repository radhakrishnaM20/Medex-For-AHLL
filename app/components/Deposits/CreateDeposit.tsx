import BillAddItem from "../Billing/BillAddItem";
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import ItemsList from "../Billing/ItemsList";
import Reffered from "../Billing/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal"
import { useRouter } from "next/router";
import { useEffect, useState} from "react";
import ahllbillingService from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";


export default function Deposits() {

  const [depositDetails, setDepositDetails] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter()
  const visitId: any = router?.query?.visitId
  

  const depositCustomerDetails = async (e: any) => {
    const list = await ahllbillingService.getPDetailsByVisit(visitId,loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    console.log(list , "depositdetails");
    setDepositDetails(list?.data?.ahllVisit?.patientDetails);
    
  };
  useEffect(() => {
    // depositCustomerDetails()
  },[] )
 
  
  // if (queryId) {
  //   vistId = queryId;
  //   const medexOrder = await AHLLBilling.getPDetailsByVisit(
  //     queryId,
  //     loggedInUser?.decodedTokenInfo?.facility?.facilityId
  //   );

  return (
    <>
      <BillCustomerInfo />
      <Reffered />
      <BillAddItem />
      <ItemsList />
      <DepositBillTotal />

      <button
        type="button"
        className="float-right inline-flex m-4 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Checkout
      </button>

    </>
  );
}

