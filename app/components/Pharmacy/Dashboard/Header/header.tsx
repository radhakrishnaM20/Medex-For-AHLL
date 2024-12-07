import { NextRouter, useRouter } from "next/router";
import { Button } from "antd";

import PharmacyIcon from "../../../../public/images/pharmacy.svg";
import { clearSlice } from "../../../../redux/slices/pharmacyorders";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";

import "antd/dist/antd.css";
import OrderChartsComponent from "./Charts";

const DashboardHeader = () => {
    const dispatch: AppDispatch = useAppDispatch();
    const router: NextRouter = useRouter();

    function handleCreateOrder(): void {
      dispatch(clearSlice());
      router.push("orders/create");
    };

  return (
    <div className="flex flex-col gap-4 bg-white">
      <div className="flex justify-between items-center shadow-md p-4">
        <div className="text-xl text-gray-900 font-bold flex gap-2 items-center"><PharmacyIcon width={30} height={30} />Pharmacy Orders</div>
        <div>
          <Button onClick={() => handleCreateOrder()} className="bg-[#00897B] border-[#00897B] text-md text-white font-bold rounded-md shadow-md" style={{ height: "40px" }}>
            Create Order
          </Button>
          {/* <OrderChartsComponent /> */}
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
