import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addActiveOrder, addAgreementsList, addDiscountToOrder, addProductsAvailableInFacility, addProductsToOrder, addReferralDoctorsList, tagUserToOrder } from "../../../../redux/slices/pharmacyorders";
import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import CreateOrderComponent from "../../../../components/Pharmacy/Create";
import referralService from "../../../../services/referrals.service";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../redux/store";
import iamService from "../../../../services/iam.service";
import { PREFERENCE_TYPES } from "../../../../constants";
import usersService from "../../../../services/users.service";
import sponsorsService from "../../../../services/sponsors.service";

const CreateOrderPage = () => {
    const router: NextRouter = useRouter();
    // state variables
    const dispatch: AppDispatch = useAppDispatch();
    const getScopes = useAppSelector((state: RootState) => state.preferences);
    const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
    // component variables 
    const pharmacyUsersService = new PharmacyUsersService();
    const pharmacyOrdersService = new PharmacyOrdersService();

    // side-effects
    useEffect(() => {
        (async() => {
            // let result = await pharmacyUsersService.getAllProductsInFacility(decodedTokenInfo.facility.facilityId);
            // if (result && result.length > 0) {
            //     result = result?.map((item: any) => {
            //       return { key: item.item_id, label: item.item_name, value: item.item_id }
            //     })
            //     dispatch(addProductsAvailableInFacility(result));
            // }
            // let referrals: any = await referralService.listReferrals();
            // dispatch(addReferralDoctorsList([...referrals?.data?.referrals]));
            if (router.query?.orderId) {
                let orderId: any = router.query?.orderId;
                let orderResult: any = await pharmacyOrdersService.getOrders({orderId: orderId});
                let customer: any = await pharmacyUsersService.searchUserByMobileNumber(orderResult?.customerInfo?.appUserInfo?.mobileNumber);
                let findCustomer: any = {...customer[0]};
                if (findCustomer.userType !== "pharmacy") {
                    findCustomer = customer.find((item: any) => item.appUserId === orderResult.customerInfo.appUserId);
                    dispatch(tagUserToOrder(findCustomer));
                } else {
                    // findCustomer = customer[0];
                    dispatch(tagUserToOrder(customer[0]));
                }
                if (orderResult?.discountInfo && Object.keys(orderResult?.discountInfo).length > 0) {

                    if (orderResult.discountInfo.planName === "Discretionary Discount") {
                        dispatch(addDiscountToOrder(orderResult.discountInfo));
                    } else {
                        let discount: any = await iamService.getDiscountPlanInfo(orderResult.discountInfo.planId);
                        dispatch(addDiscountToOrder({...discount.data.discountPlan, discountStatus: orderResult.discountInfo.discountStatus}));
                    }
                };
                if (findCustomer?.employerInfo?.employerId && findCustomer?.employerInfo?.employerId.length > 0) {
                    let agreementsInfo: any = await sponsorsService.getAgreementBySponsorId(findCustomer?.employerInfo?.employerId);
                    dispatch(addAgreementsList(agreementsInfo?.agreements));
                }
                dispatch(addActiveOrder(orderResult));
                if (orderResult.status === "new") {
                    let lineItems = [ ...orderResult.lineItems ];
                    // dispatch(tagUserToOrder(findCustomer));
                    dispatch(addProductsToOrder(lineItems));
                } else {
                    router.push("/pharmacy/orders");
                };
            } else if (router.query?.lead) {
                let leadInfo: any = await pharmacyOrdersService.getEMRLeads({leadId: router.query.lead});
                let customerInfo: any = await usersService.getUserByUHID(leadInfo.customerInfo.appUserDisplayId);
                dispatch(tagUserToOrder(customerInfo));
                dispatch(addActiveOrder(leadInfo));
            } else if (router.query?.customer) {
                const uhid: any = router.query?.customer;
                let customerInfo: any = await pharmacyUsersService.searchUserByMobileNumber(uhid);
                if (customerInfo && customerInfo.length > 0) {
                    dispatch(tagUserToOrder(customerInfo[0]));
                }
            }
        })();

    },[router.query]);
    
    useEffect(() => {
        
        // clean-up function
        return () => {
            dispatch(addProductsAvailableInFacility([]));
            dispatch(tagUserToOrder({}));
            dispatch(addProductsToOrder([]));
            dispatch(addActiveOrder({}));
            dispatch(addReferralDoctorsList([]));
            dispatch(addDiscountToOrder({}));
        }
    },[]);

    useEffect(() => {
        if (getScopes) {
            if (getScopes) {
                let pharmacyScopes = getScopes?.filter((item: any) => item?.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
                let ordersEnabled = pharmacyScopes[0]?.preferenceInfo?.pharmacy;
                if (ordersEnabled) {
                    if (!ordersEnabled?.createOrder?.isCreateOrderEnable) {                    
                        router.back();
                    }
                } else {
                    router.back();
                }
            }
        }
    },[getScopes]);

    return (
        <CreateOrderComponent />
    )
};

export default CreateOrderPage;