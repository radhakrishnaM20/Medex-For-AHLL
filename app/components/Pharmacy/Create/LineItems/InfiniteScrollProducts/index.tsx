import React, { useState, useEffect } from "react";

import DebounceSelect from "../../../../../common/DebounceSelect/DebounceSelect";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";
import ProductData from "../Products";

import "antd/dist/antd.css";

const InfiniteScrollAutoComplete = (props: {
  disabled: boolean;
  className?: string;
}) => {
  // state variables
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const pharmacyUsersService = new PharmacyUsersService();
  const [openProductModal, setOpenProductModal] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [value, setValue] = useState<any>(null);
  const [searchString, setSearchString] = useState<string>("");

  // side-effects
  useEffect(() => {
    setSearchString("");
    setValue(null);
  }, []);

  function handleEmpty(): void {
    setSearchString("");
    setValue(null);
  }

  const handleChange = async (e: any): Promise<any> => {
    try {
      setLoading(true);
      if (e.length > 2) {
        let result: any = await pharmacyUsersService.searchProductsByName({
          facility: decodedTokenInfo.facility.facilityId,
          search: e,
        });
        if (result && result.items_data) {
          let formattedResult = result.items_data.map((item: any) => ({
            label: `${item.item_name}`,
            key: item.item_id,
            value: item.item_id,
          }));
          return formattedResult;
        }
        return [];
      }
      return [];
    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <DebounceSelect
        value={value}
        noFoundContent={"No Items Found"}
        placeholder={"Search and Select an Item"}
        fetchOptions={handleChange}
        debounceTimeout={500}
        loading={loading}
        disabled={props.disabled}
        onChange={(newValue) => setValue(newValue)}
        onSelect={(newValue) => {
          setValue(newValue);
          setSearchString(newValue.key);
          setOpenProductModal(true);
        }}
        onClear={() => {
          setValue(null);
        }}
        className={props.className}
      />
      <ProductData
        setRefChange={handleEmpty}
        openType={"create"}
        productString={searchString}
        openProductModal={openProductModal}
        setOpenProductModal={setOpenProductModal}
      />
    </>
  );
};

export default InfiniteScrollAutoComplete;
