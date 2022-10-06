import { useState, useEffect, useCallback } from "react";
import { log, table } from "console";
import {
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import AlertMesseages from "./AlertMesseages";
import Slider from "./slider";
import TaxModal from "./TaxModal";
import taxGroupService from "../../services/tax.service";
import { useAppSelector } from "../../redux/hooks";
import CustomAttributes from "./customAtrributesSlider";
import CorporateItemsList from "./ItemLists/CorporateItemsList";
import RetailBill from "./DiscountAprrovalPage";
import RetailItemsList from "./ItemLists/RetailItemsList";
import CustomItemsList from "./ItemLists/CustomItemsList";

let corpTaxAmountSum = 0;

const ItemsList = ({
  tableItemData,
  setTableItemData,
  ApiData,
  updateHandler,
  setApiSchemaData,
  setHideCancel,
  hidecancel,
  mappedItems,
  setMappedItems,
  disable,
  isDiscountEnabled,
  cancelledItems,
  setCancelledItems,
  cancelApproval,
}: any) => {
  const [show, setShow] = useState(false);
  const [customShow, setCustomShow] = useState(false);
  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [getDiscountMode, setDiscountMode] = useState(null);
  const [corporateTaxAmount, setCorporateTaxAmount] = useState<number>(0);
  const [customAttributes, setCustomAttributes] = useState("");
  const openTaxModal = () => {
    setopen(true);
  };
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  return (
    <>
      {ApiData.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
        <CorporateItemsList
          ApiData={ApiData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          cancelledItems={cancelledItems}
          setCancelledItems={setCancelledItems}
        />
      ) : (
        ""
      )}

      {ApiData.orderType === MedexOrderType.RETAIL ? (
        <RetailItemsList
          ApiData={ApiData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          isDiscountEnabled={isDiscountEnabled}
          cancelledItems={cancelledItems}
          setCancelledItems={setCancelledItems}
          cancelApproval={true}
        />
      ) : (
        ""
      )}

      {ApiData.orderType === MedexOrderType.CUSTOM ? (
        <CustomItemsList
          ApiData={ApiData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          updateHandler={updateHandler}
          cancelledItems={cancelledItems}
          setCancelledItems={setCancelledItems}
        />
      ) : (
        ""
      )}
    </>
  );
};
export default ItemsList;
