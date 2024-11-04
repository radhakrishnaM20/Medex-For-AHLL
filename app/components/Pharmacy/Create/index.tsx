import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import { addProductsToOrder, addReferralDoctorsList, tagUserToOrder } from "../../../redux/slices/pharmacyorders";
import { useAppDispatch } from "../../../redux/hooks";
import CustomerDataComponent from "./CustomerData";
import { AppDispatch } from "../../../redux/store";
import LineItemsComponent from "./LineItems";
import referralService from "../../../services/referrals.service";

const CreateOrderComponent = () => {
    const router: NextRouter  = useRouter();
    const dispatch: AppDispatch = useAppDispatch();
    const { query } = router;



    useEffect(() => {
        console.log(query);
        (async() => {
            let result: any = await referralService.listReferrals();
            dispatch(addReferralDoctorsList([...result?.data?.referrals]));
        })();

        // clean up function
        return () => {
            dispatch(tagUserToOrder({}));
            dispatch(addProductsToOrder([]));
            dispatch(addReferralDoctorsList([]));
        };
    },[]);

    return (
        <div className="bg-background overflow-y-scroll h-full scrollbar-hide">
        <div className="rounded-md shadow-md h-max bg-white m-4">
            <CustomerDataComponent />
            <LineItemsComponent />
        </div>
        </div>
    );
};

export default CreateOrderComponent;