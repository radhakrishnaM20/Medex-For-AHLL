import React from "react";
import RegenerateBill from "../../components/RegenerateBill/RegenerateBill";

function regenerateBill() {
  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
        <img
          src="/icons/invoice-circulation.svg"
          alt="Empty Icon"
          width={25}
          height={25}
          color={"#0081a0"}
        />
        Regenrate Invoice Dashboard
      </div>
      <RegenerateBill />
    </>
  );
}

export default regenerateBill;
