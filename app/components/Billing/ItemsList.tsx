import { useState, useEffect, useCallback } from "react";
import { MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import CorporateItemsList from "./ItemLists/CorporateItemsList";
import RetailItemsList from "./ItemLists/RetailItemsList";
import CustomItemsList from "./ItemLists/CustomItemsList";
import iamService from "../../services/iam.service";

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
  setItemSelectedForValueTransfer,
  cancelApproval,
  approvalsList,
  setApprovalsList,
  setActionDisabled,
  actionDisabled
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


  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  useEffect(() => {
    let localSponshipAmount = 0;
    (async () => {
      if (tableItemData?.length > 0) {
        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

        tableItemData?.map((data: any) => {
          const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
            data,
            taxGroups
          );
          console.log(taxAmount, taxAfterDiscount, `taxAmount1111`)
          const netValue =
            Number((taxAfterDiscount ? taxAfterDiscount : taxAmount ? taxAmount : 0) + (data?.price ? data.price : 0));
          const netValueAfterDiscount =
            (taxAfterDiscount ? taxAfterDiscount : 0) +
            (data?.priceAfterDiscount >= 0
              ? data?.priceAfterDiscount
              : data?.price
                ? data?.price
                : 0);
          localSponshipAmount = data?.sponsorshipInfo?.sponsorship
            ? (Number(data?.sponsorshipInfo?.sponsorship) *
              (data?.netValue/data?.quantity)) /
            100
            : data?.employerToPay
              ? data?.employerToPay
              : 0;
          data.sponsorshipAmount =(localSponshipAmount).toFixed(2);
          data.sponsorshipAmount = Number(data?.sponsorshipAmount)
          if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
            data.netValue = Number(data?.price);
            data.totalAfterDiscount =
              Number(data?.netValue - data?.sponsorshipAmount);
          }
console.log(netValueAfterDiscount,`totalAfterDiscounttotalAfterDiscount`)
          data.taxAmount = Number(taxAmount);
          data.taxAfterDiscount = taxAfterDiscount ? Number(taxAfterDiscount.toFixed(2)) : 0;
          data.netValue = Number(netValue);
          data.taxGroup = taxGroup;
          data.totalAfterDiscount = Number(netValueAfterDiscount);

        });
        updateMappedItems();
      }
    })();
  }, [tableItemData]);

  const updateMappedItems = useCallback(() => {
    setMappedItems([...tableItemData]);
  }, [tableItemData]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    console.log(contest,taxGroups, "contest in tax retial")
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    console.log(contest, "checking discount");
    console.log(
      contest?.priceAfterDiscount,
      //  * (totalTaxPer / 100)
      "getting tax amount"
    );
    return {
      taxAfterDiscount: parseFloat(
        (
          (contest?.priceAfterDiscount >= 0 ? contest?.priceAfterDiscount : contest?.price) * (totalTaxPer / 100)
        ).toFixed(2)
      ),
      
      taxAmount: parseFloat((contest?.price * (totalTaxPer / 100)).toFixed(2)),


      taxGroup,
    };
  };

  const openTaxModal = () => {
    setopen(true);
  };
  return (
    <>
      {ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT ? (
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
          setItemSelectedForValueTransfer={setItemSelectedForValueTransfer}

        />
      ) : (
        ""
      )}

      {ApiData?.orderType === MedexOrderType?.RETAIL ? (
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
          disable={disable}
          approvalsList={approvalsList}
          setApprovalsList={setApprovalsList}
          setActionDisabled={setActionDisabled}
          actionDisabled={actionDisabled}
          setItemSelectedForValueTransfer={setItemSelectedForValueTransfer}
        />
      ) : (
        ""
      )}

      {ApiData?.orderType === MedexOrderType?.CUSTOM ? (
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
