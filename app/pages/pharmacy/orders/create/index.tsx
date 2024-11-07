import { useEffect } from "react";
import CreateOrderComponent from "../../../../components/Pharmacy/Create";
import { useAppDispatch } from "../../../../redux/hooks";
import { AppDispatch } from "../../../../redux/store";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import { addProductsAvailableInFacility } from "../../../../redux/slices/pharmacyorders";

const CreateOrderPage = () => {
    const dispatch: AppDispatch = useAppDispatch();
    const pharmacyUsersService = new PharmacyUsersService();

    useEffect(() => {
        (async() => {
            let result = await pharmacyUsersService.getAllProductsInFacility();
            if (result) {
                result = result.map((item: any) => {
                  return { label: item.item_name, value: item.item_code }
                })
                dispatch(addProductsAvailableInFacility(result));
              }
        })();

        return () => {
            dispatch(addProductsAvailableInFacility([]));
        }
    },[]);


    return (
        <CreateOrderComponent />
    )
};

export default CreateOrderPage;