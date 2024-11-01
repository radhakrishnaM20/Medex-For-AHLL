import React, { useState, useEffect } from "react";
import { AutoComplete, Spin, List } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";

import ProductData from "../Products";
import useDebounce from "../../../../../hooks/useDebounce";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";

import "antd/dist/antd.css";
import { useAppSelector } from "../../../../../redux/hooks";
import { RootState } from "../../../../../redux/store";

const InfiniteScrollAutoComplete = (props: { disabled: boolean }) => {
  const pharmacyService = new PharmacyUsersService();
  // state variables
  const { productsInFacility } = useAppSelector((state: RootState) => state.pharmacyOrders);
  // component variables
  const [openProductModal, setOpenProductModal] = useState<boolean>(false);
  const [options, setOptions] = useState<any[]>([...productsInFacility]);
  const [value, setValue] = useState<string>("");
  const [searchString, setSearchString] = useState<string>("");

  // side-effects
  useEffect(() => {
    setSearchString("");
    setValue("");
    setOptions([...productsInFacility]);
  }, []);

  // auto-complete dropdown render using Infinite scroll component
  const dropdownRender = () => (
    <div style={{ maxHeight: "200px", overflowY: "auto" }}>
      <InfiniteScroll
        dataLength={options.length}
        next={() => ""}
        hasMore={false}
        loader={<Spin />}
      >
        <List
          size="small"
          bordered
          dataSource={options.filter((item: any) =>
            item.label.toLowerCase().includes(value.toLowerCase())
          )}
          renderItem={(item) => (
            <List.Item
              key={item.id}
              onClick={() => {
                setValue(item.label);
                setSearchString(item.label);
                setOpenProductModal(true);
              }}
              style={{ cursor: "pointer" }}
            >
              {item.label}
            </List.Item>
          )}
        />
      </InfiniteScroll>
    </div>
  );

  function handleEmpty(): void {
    setSearchString("");
    setOptions(productsInFacility);
    setValue("");
  }

  // debouncer-function
  const fetchProducts = async (searchTerm: string): Promise<void> => {
    if (searchTerm.length > 2) {
      const result = await pharmacyService.searchProductsInFacility({
        facility: "1",
        search: searchTerm,
        type: "text",
      });

      if (result && result?.items_data) {
        const optionData = result.items_data.map((item: any) => ({
          label: item.item_name,
          value: item.item_code,
        }));
        setOptions(optionData);
      }
    } else {
      setOptions([]);
    }
  };

  const debouncedFetchProducts = useDebounce<string>(fetchProducts, 300);

  const handleChange = (e: any): void => {
    setValue(e);
    // debouncedFetchProducts(e);
  };

  return (
    <>
      <AutoComplete
        className={`rounded-md sm:w-2/3 md:w-2/3 lg:w-2/3 xl:w-1/2 ${
          props.disabled ? "opacity-50" : ""
        }`}
        placeholder="Search for an item"
        options={options}
        filterOption={(inputValue, option) => {
          return (
            option.label.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
          );
        }}
        disabled={props.disabled}
        value={value}
        onChange={(e: any) => handleChange(e)}
        onSelect={(value: string, option: any) => {
          setSearchString(option.label);
          setOpenProductModal(true);
        }}
        dropdownRender={dropdownRender}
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
