import { NextRouter, useRouter } from "next/router";
import { Button } from "antd";

import PharmacyIcon from "../../../../public/images/pharmacy.svg";
import { clearSlice } from "../../../../redux/slices/pharmacyorders";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../redux/store";

import "antd/dist/antd.css";
import { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../../../constants";

const DashboardHeader = () => {
  const router: NextRouter = useRouter();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [showCreate, setShowCreate] = useState<boolean>(false);

  useEffect(() => {
    if (getScopes) {
      let pharmacyScopes = getScopes.filter((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
      let ordersEnabled = pharmacyScopes[0].preferenceInfo.pharmacy;
      if (ordersEnabled) {
        setShowCreate(ordersEnabled.createOrder.isCreateOrderEnable);
      } else {
        setShowCreate(false);
      }
    }
  },[getScopes]);

    function handleCreateOrder(): void {
      dispatch(clearSlice());
      router.push("orders/create");
    };

  return (
    <div className="flex flex-col gap-4 bg-white">
      <div className="flex justify-between items-center shadow-md p-4">
        <div className="text-xl text-gray-900 font-bold flex gap-2 items-center"><PharmacyIcon width={30} height={30} />Pharmacy Orders</div>
          { showCreate && <Button onClick={() => handleCreateOrder()} className="bg-[#00897B] border-[#00897B] text-md text-white font-bold rounded-md shadow-md" style={{ height: "40px" }}>
            Create Order
          </Button>}
      </div>
    </div>
  );
};

export default DashboardHeader;
