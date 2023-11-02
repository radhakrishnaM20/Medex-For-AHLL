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
  actionDisabled,
  applyDiscountPlan,
  discountInfo,
  applyDiscountForDiscretionaryDiscount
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

        for (const data of tableItemData) {
          if (data) {
            const { taxAmount, taxGroup, taxAfterDiscount } =
              await getTaxAmount(data, taxGroups);
            const netValue = Number(
              (taxAfterDiscount
                ? taxAfterDiscount
                : taxAmount
                  ? taxAmount
                  : 0) + (data?.price ? data.price : 0)
            );
            console.log(taxAfterDiscount, data?.priceAfterDiscount, data?.price, data?.quantity, "data?.price * data?.quantity")
            const netValueAfterDiscount =
              Number(taxAfterDiscount ? taxAfterDiscount : 0) + (data?.priceAfterDiscount === null ? Number(data?.price * data?.quantity) :
                Number(data?.priceAfterDiscount >= 0
                  ? data?.priceAfterDiscount :data?.price * data?.quantity))
                  // : data?.price
                  //   ? data?.price * data?.quantity
                  //   : 0);
            if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
              localSponshipAmount = data?.sponsorshipInfo?.sponsorship
                ? netValue * (data?.sponsorshipInfo?.sponsorship / 100)
                : data?.employerToPay
                  ? data?.employerToPay
                  : 0;
              data.sponsorshipAmount = Number(localSponshipAmount?.toFixed(2))
                ? Number(localSponshipAmount?.toFixed(2))
                : localSponshipAmount;
            }
            // data.sponsorshipAmount = Number(data?.sponsorshipAmount)
            // if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
            //   data.netValue =Number(data?.price);
            //   data.totalAfterDiscount =
            //     Number(data?.netValue - data?.sponsorshipAmount);
            // }

            data.taxAmount = Number(taxAmount?.toFixed(2));
            data.taxAfterDiscount = taxAfterDiscount
              ? Number(taxAfterDiscount?.toFixed(2))
              : 0;
            data.netValue = Number(netValue?.toFixed(2));
            data.taxGroup = taxGroup;
            data.totalAfterDiscount = Number(netValueAfterDiscount?.toFixed(2));
          }
        }
        updateMappedItems();
      }
    })();
  }, [tableItemData]);

  const updateMappedItems = useCallback(() => {
    setMappedItems([...tableItemData]);
  }, [tableItemData]);

  const getTaxAmount = async (contest: any, taxGroups: any) => {
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    return {
      taxAfterDiscount:
        (contest?.priceAfterDiscount >= 0
          ? contest?.priceAfterDiscount
          : contest?.price) *
        (totalTaxPer / 100),
      taxAmount: contest?.price * (totalTaxPer / 100),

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
          applyDiscountPlan={applyDiscountPlan}
          discountInfo={discountInfo}
          applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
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
