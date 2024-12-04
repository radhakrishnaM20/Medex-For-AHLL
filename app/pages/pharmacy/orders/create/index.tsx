import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addActiveOrder, addDiscountToOrder, addProductsAvailableInFacility, addProductsToOrder, addReferralDoctorsList, tagUserToOrder } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import CreateOrderComponent from "../../../../components/Pharmacy/Create";
import referralService from "../../../../services/referrals.service";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../redux/store";
import iamService from "../../../../services/iam.service";

const CreateOrderPage = () => {
    const router: NextRouter = useRouter();
    const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
    const dispatch: AppDispatch = useAppDispatch();
    const pharmacyUsersService = new PharmacyUsersService();
    const pharmacyOrdersService = new PharmacyOrdersService();

    // side-effects
    useEffect(() => {
        (async() => {
            let result = await pharmacyUsersService.getAllProductsInFacility(decodedTokenInfo.facility.facilityDisplayId);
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
                let customer: any = await pharmacyUsersService.searchUserByMobileNumber(orderResult.customerInfo.phoneNumber);
                if (Object.keys(orderResult.discountInfo).length > 0) {
                    if (orderResult.discountInfo.planName === "Discretionary Discount") {
                        dispatch(addDiscountToOrder(orderResult.discountInfo));
                    } else {
                        let discount: any = await iamService.getDiscountPlanInfo(orderResult.discountInfo.planId);
                        dispatch(addDiscountToOrder({...discount.data.discountPlan, discountStatus: orderResult.discountInfo.discountStatus}));
                    }
                };
                dispatch(addActiveOrder(orderResult));
                if (orderResult.status === "new") {
                    let lineItems = [ ...orderResult.lineItems ];
                    dispatch(tagUserToOrder(customer));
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
            dispatch(addDiscountToOrder({}));
        }
    },[router]);

    return (
        <CreateOrderComponent />
    )
};

export default CreateOrderPage;