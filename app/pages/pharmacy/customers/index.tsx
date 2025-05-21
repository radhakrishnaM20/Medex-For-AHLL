import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import CustomerDashboard from "../../../components/Pharmacy/Customer/CustomerDashboard";
import PharmacyUsersService from "../../../services/pharmacyUsers.service";
import { tagUserToOrder } from "../../../redux/slices/pharmacyorders";
import { useAppDispatch } from "../../../redux/hooks";
import { AppDispatch } from "../../../redux/store";

const PharmacyCustomerInfo = () => {
    const router: NextRouter = useRouter();
    const dispatch: AppDispatch = useAppDispatch();
    const pharmacyUsersService = new PharmacyUsersService();

    useEffect(() => {
        (async () => {
            if (router.query.prismUHID) {
                let mobile: any = router.query.prismUHID;
                let result: any = await pharmacyUsersService.searchUserByMobileNumber(mobile);
                dispatch(tagUserToOrder(result[0]));
            } else if (router.query.appUserId) {
                let mobile: any = router.query.appUserId;
                let result: any = await pharmacyUsersService.searchUserByMobileNumber(mobile);
                dispatch(tagUserToOrder(result[0]));
            }
        })();

        return() => {
            dispatch(tagUserToOrder({}));
        }
    },[router.query]);

    return (
        <CustomerDashboard />
    );
};

export default PharmacyCustomerInfo;