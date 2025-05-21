import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import DashboardComponent from "../../../components/Pharmacy/Dashboard";
import { PREFERENCE_TYPES } from "../../../constants";
import { useAppSelector } from "../../../redux/hooks";
import { RootState } from "../../../redux/store";

const PharmacyOrdersPage = () => {
    const router: NextRouter = useRouter();
    const getScopes = useAppSelector((state: RootState) => state.preferences);

    useEffect(() => {
        if (getScopes) {
            let pharmacyScopes = getScopes.filter((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
            let ordersEnabled = pharmacyScopes[0].preferenceInfo.pharmacy;
            if (ordersEnabled) {
                if (ordersEnabled.ordersDashboard.isOrdersDashboardEnable) {
                    router.push("/pharmacy/orders");
                } else {
                    router.back();
                }
            } else {
                router.back();
            }
        }
    },[]);


    return (
        <DashboardComponent />
    )
};

export default PharmacyOrdersPage;