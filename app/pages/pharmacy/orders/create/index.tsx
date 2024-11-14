import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addActiveOrder, addProductsAvailableInFacility, addProductsToOrder, addReferralDoctorsList, tagUserToOrder } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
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
            if (router.query?.orderId) {
                let orderId: any = router.query?.orderId;
                let orderResult: any = await pharmacyOrdersService.getOrders({orderId: orderId});
                dispatch(addActiveOrder(orderResult));
                if (orderResult.status === "new") {
                    let user = {...orderResult.customerInfo};
                    let lineItems = [ ...orderResult.lineItems ];
                    dispatch(tagUserToOrder(user));
                    dispatch(addProductsToOrder(lineItems));
                } else {
                    router.push("/pharmacy/orders");
                };
            }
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

    return (
        <CreateOrderComponent />
    )
};

export default CreateOrderPage;