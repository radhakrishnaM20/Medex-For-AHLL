import AllFacilitiesBillDataTable from "./AllFacilitiesBillDataTable";

function AllBillDetails() {
  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-1 items-center text-[#0081a0]">
        <img
          src="/icons/bill-list.svg"
          alt="Empty Icon"
          color="#fff"
          width={25}
          height={25}
        />
        All Bills Dashboard
      </div>
      <div className="m-2">
        <AllFacilitiesBillDataTable />
      </div>
    </>
  );
}

export default AllBillDetails;