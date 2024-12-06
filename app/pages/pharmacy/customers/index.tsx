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
            if (router.query.mobileNumber) {
                let mobile: any = router.query.mobileNumber;
                let result: any = await pharmacyUsersService.searchUserByMobileNumber(mobile);
                dispatch(tagUserToOrder(result));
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