import React, { useState, useEffect } from "react";
import { AutoComplete, Spin, List } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";

import ProductData from "../Products";
import useDebounce from "../../../../../hooks/useDebounce";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";

import "antd/dist/antd.css";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";
import DebounceSelect from "../../CustomerData/DebounceVirtualSelect";

const InfiniteScrollAutoComplete = (props: { disabled: boolean }) => {
  const pharmacyService = new PharmacyUsersService();
  // state variables
  const { productsInFacility } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  // component variables
  const [openProductModal, setOpenProductModal] = useState<boolean>(false);
  const [options, setOptions] = useState<any[]>([...productsInFacility]);
  const [value, setValue] = useState<any>(null);
  const [searchString, setSearchString] = useState<string>("");

  // side-effects
  useEffect(() => {
    setSearchString("");
    setValue(null);
    setOptions([...productsInFacility]);
  }, []);

  function handleEmpty(): void {
    setSearchString("");
    setOptions(productsInFacility);
    setValue(null);
  }


  const handleChange = (e: any): any => {
    if (e.length > 2) {
      let filter = productsInFacility.filter((item: any) => item.label.toLowerCase().includes(e.toLowerCase()));
      return [...filter];
    }
    return [...productsInFacility]
  };

  return (
    <>
      <DebounceSelect
        value={value}
        placeholder={"Search and Select the Item"}
        fetchOptions={handleChange}
        debounceTimeout={500}
        disabled={props.disabled}
        onChange={(newValue) => setValue(newValue)}
        onSelect={(newValue) => {
          setValue(newValue);
          setSearchString(newValue.label);
          setOpenProductModal(true);
        }}
        onClear={() => {
          setOptions([...productsInFacility]);
          setValue(null);
        }}
        className="sm:w-2/3 md:w-2/3 lg:w-2/3 xl:w-1/2"
      />
      <ProductData
        type="add"
        setRefChange={handleEmpty}
        productString={searchString}
        openProductModal={openProductModal}
        setOpenProductModal={setOpenProductModal}
      />
    </>
  );
};

export default InfiniteScrollAutoComplete;
