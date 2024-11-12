import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addActiveOrder, addProductsAvailableInFacility, addProductsToOrder, addReferralDoctorsList, tagUserToOrder } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import { convertOrderObjIntoUserAndOrder } from "../../../../utilities/commons";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import CreateOrderComponent from "../../../../components/Pharmacy/Create";
import referralService from "../../../../services/referrals.service";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";

const CreateOrderPage = () => {
    const router: NextRouter = useRouter();
    const dispatch: AppDispatch = useAppDispatch();
    const pharmacyUsersService = new PharmacyUsersService();
    const pharmacyOrdersService = new PharmacyOrdersService();

    // side-effects
    useEffect(() => {
        (async() => {
            let result = await pharmacyUsersService.getAllProductsInFacility();
            if (result) {
                result = result.map((item: any) => {
                  return { key: item.item_id, label: item.item_name, value: item.item_code }
                })
                dispatch(addProductsAvailableInFacility(result));
            }
            let referrals: any = await referralService.listReferrals();
            dispatch(addReferralDoctorsList([...referrals?.data?.referrals]));
        })();

        // clean-up function
        return () => {
            dispatch(addProductsAvailableInFacility([]));
            dispatch(tagUserToOrder({}));
            dispatch(addProductsToOrder([]));
            dispatch(addActiveOrder({}));
            dispatch(addReferralDoctorsList([]));
        }
    },[]);

    async function setCurrentOrder(orderId: any) {
        let result: any = await pharmacyOrdersService.getOrders({orderId: orderId});
        dispatch(addActiveOrder(result));
        if (result.status === "new") {
            let { user, lineItems } = await convertOrderObjIntoUserAndOrder(result);
            dispatch(tagUserToOrder(user));
            dispatch(addProductsToOrder(lineItems));
        } else {
            router.push("/pharmacy/orders");
        };
    };

    useEffect(() => {
        if (router.query && router.query?.orderId) {
            setCurrentOrder(router.query.orderId);
        };
    },[router.query]);

    return (
        <CreateOrderComponent />
    )
};

export default CreateOrderPage;