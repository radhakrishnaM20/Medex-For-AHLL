import React, { useState, useEffect } from "react";

import DebounceSelect from "../../../../../common/DebounceSelect/DebounceSelect";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";
import ProductData from "../Products";

import "antd/dist/antd.css";

const InfiniteScrollAutoComplete = (props: { disabled: boolean, className?: string }) => {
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
    return [...productsInFacility];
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
          setSearchString(newValue.key);
          setOpenProductModal(true);
        }}
        onClear={() => {
          setOptions([...productsInFacility]);
          setValue(null);
        }}
        className={props.className}
      />
      <ProductData
        setRefChange={handleEmpty}
        productString={searchString}
        openProductModal={openProductModal}
        setOpenProductModal={setOpenProductModal}
      />
    </>
  );
};

export default InfiniteScrollAutoComplete;
