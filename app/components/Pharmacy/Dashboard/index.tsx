import { useEffect } from "react";

import DataTableComponent from "./DataTable";
import DashboardHeader from "./Header/header";
import { AppDispatch } from "../../../redux/store";
import { useAppDispatch } from "../../../redux/hooks";
import PharmacyUsersService from "../../../services/pharmacyUsers.service";
import { addProductsAvailableInFacility } from "../../../redux/slices/pharmacyorders";

const DashboardComponent = () => {
  const pharmacyService = new PharmacyUsersService();
  // state variables
  const appDispatch: AppDispatch = useAppDispatch();

  useEffect(() => {
    (async () => {
      let result = await pharmacyService.getAllProductsInFacility();
      if (result) {
        result = result.map((item: any) => {
          return { label: item.item_name, value: item.item_code }
        })
        appDispatch(addProductsAvailableInFacility(result));
      }
    })();
  },[]);

  return (
    <div className="flex flex-col gap-4 bg-background">
      <DashboardHeader />
      <div className="flex flex-col mb-4 px-4">
        <DataTableComponent />
      </div>
    </div>
  );
};

export default DashboardComponent;
