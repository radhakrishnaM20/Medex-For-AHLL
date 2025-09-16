import BillDataTable from "./BillDatatable";

function OpenBill() {
  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-green-50 shadow-md flex gap-1 items-center text-green-900">
        <img
          src="/icons/billing-svgrepo.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        Billing Dashboard
      </div>
      <div className="m-2">
        <BillDataTable />
      </div>
    </>
  );
}

export default OpenBill;