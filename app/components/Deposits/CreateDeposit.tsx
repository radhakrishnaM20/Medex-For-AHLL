import BillAddItem from "../Billing/BillAddItem";
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import ItemsList from "../Billing/ItemsList";
import Reffered from "../Billing/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal"

export default function Example() {
  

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

