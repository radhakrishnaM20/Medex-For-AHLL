import { useState, useEffect, useCallback } from "react";
import { DISCOUNT_TYPES, DiscountApplyingAs, DiscountStatus, DiscountType, MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import CorporateItemsList from "./ItemLists/CorporateItemsList";
import RetailItemsList from "./ItemLists/RetailItemsList";
import CustomItemsList from "./ItemLists/CustomItemsList";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import { NextRouter, useRouter } from "next/router";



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
  // applyDiscountForDiscretionaryDiscount,
  setCheckOutButtonDisbale,
  setLoading, setShown, serviceWiseDiscount,
  discretionaryPercentage,
  setDiscretionaryPercentage,
  discretionaryDiscountable,
  setDiscretionaryDiscountable,
  setAuthorityApproverForDiscretionary,
  discountApprover,
  discretionaryDiscountApprovers,
  setDiscretionaryDiscountApprovers
}: any) => {
  const router: NextRouter = useRouter();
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

  let getScopes: any = [];
  getScopes = useAppSelector((state: any) => state?.preferences);


  useEffect(() => {
    let localSponshipAmount = 0;
    (async () => {
      if (tableItemData?.length > 0 && (router.pathname.includes('quickEnquiry') || ApiData?.visitId)) {//&& ApiData?.visitId
        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
        for (const data of tableItemData) {

          if (data) {
            // debugger;
            let taxTypes = getScopes?.find(
              (AllScopes: any) =>
                AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
            )?.preferenceInfo?.taxTypes;
            // console.log("taxTypes", taxTypes);
            let objtaxAmounts = { taxAmount: 0, taxGroup: {}, taxAfterDiscount: 0, taxAmounts: [] }

            const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
              await getTaxAmount(data, taxGroups, taxTypes);

            const netValue = Number(
              (
                taxAmount
                  ? taxAmount
                  : 0) + (data?.price ? data.price : 0)
            );

            data.netValue = Number(netValue?.toFixed(2));
            data.taxAmount = Number(taxAmount?.toFixed(2));
            data.taxAfterDiscount = Number(taxAmount?.toFixed(2));
            data.priceAfterDiscount = Number(data?.price ? data.price : 0);
            data.totalAfterDiscount = Number(Number(netValue?.toFixed(2)));
            data.customerAmount = Number(Number(netValue?.toFixed(2)));
            data.sponsorTaxAmount = Number(Number(Number((taxAmount * data?.sponsorshipInfo?.sponsorship || 0) / 100))?.toFixed(2));
            data.sponsorshipAmount = netValue * (Number(data?.sponsorshipInfo?.sponsorship || 0) / 100);

            if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
              localSponshipAmount = Number(data?.sponsorshipInfo?.sponsorship)
                ? netValue * (Number(data?.sponsorshipInfo?.sponsorship) / 100)
                : data?.employerToPay
                  ? data?.employerToPay
                  : 0;
              data.sponsorshipAmount = Number(localSponshipAmount?.toFixed(2))
                ? Number(localSponshipAmount?.toFixed(2))
                : localSponshipAmount;
              data.sponsorTaxAmount = Number(Number((taxAmount * data?.sponsorshipInfo?.sponsorship || 0) / 100))?.toFixed(2);
              data.taxAfterDiscount = Number(Number(Number(taxAmount))?.toFixed(2));
              data.priceAfterDiscount = Number((Number((data?.price ? data.price : 0)) * Number((100 - (data?.sponsorshipInfo?.sponsorship || 0)) / 100))?.toFixed(2));
              data.totalAfterDiscount = Number(Number(Number(netValue))?.toFixed(2));
            }

            if (data?.discountInfo?.discountType === DiscountType.PERCENTAGE && data?.isWaivedOff) {
              data.priceAfterDiscount = Number(data.priceAfterDiscount) - Number(data?.price ? Number(data.price) * Number(data?.discountInfo?.discount) / 100 : 0);
              data.totalAfterDiscount = Number(data.totalAfterDiscount) - Number(Number((Number(netValue) * Number(data?.discountInfo?.discount) / 100)?.toFixed(2)));
            }
            data.customerAmount = data?.totalAfterDiscount - (data?.sponsorshipAmount ? data?.sponsorshipAmount : 0);
            //  debugger;
            console.log(data.totalAfterDiscount, data.sponsorTaxAmount,ApiData?.discountInfo, "data.priceAfterDiscountdata.priceAfterDiscount");
            if (((data?.discountInfo?.isDiscountApplicable === true && (ApiData?.discountInfo?.planCategory?.length > 0 && ApiData?.discountInfo?.planCategory !== DiscountApplyingAs?.DiscretionaryDiscount)) || (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected))) {
             debugger;
              if (data?.discountInfo?.discountType === DiscountType?.PERCENTAGE && data?.discountInfo?.discount > 0) {
                console.log(taxAmount, data?.sponsorTaxAmount, ApiData, data, "ApiData?.discountInfo?.planCategory");
                data.taxAfterDiscount = Number(Number(Number((Number(taxAmount)) * (100 - Number(data?.discountInfo?.discount))) / 100)?.toFixed(2));
                // data.sponsorTaxAmount = Number(Number((data?.sponsorTaxAmount * (data?.sponsorshipInfo?.sponsorship) || 0) / 100) * ((100 - Number(data?.discountInfo?.discount)) / 100))?.toFixed(2);
                data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100))?.toFixed(2));
                data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - data?.discountInfo?.discount) / 100)))?.toFixed(2));
                // data.sponsorshipAmount = Number(Number((Number(data?.totalAfterDiscount) * Number((data?.sponsorshipInfo?.sponsorship || 0) / 100)))?.toFixed(2));
                data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount))?.toFixed(2));
                // let objserviceWiseAmount = Number(Number(ApiData?.discountInfo?.discountInfo?.discountValue) / Number(100)) * (Number(data?.unitPrice) + Number(data?.taxAmount));
                // data.serviceWiseAmount =objserviceWiseAmount;
              } else if (data?.discountInfo?.discountType === DiscountType?.RUPEE && data?.discountInfo?.discount > 0) {
                data.taxAfterDiscount = Number((Number(taxAmount) - Number(data?.discountInfo?.discount)) < 0 ? 0 : (Number(taxAfterDiscount) - Number(data?.discountInfo?.discount)));
                // data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(2);
                data.priceAfterDiscount = Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number((Number(data?.priceAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(2));
                data.totalAfterDiscount = Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount) < 0 ? 0 : Number(Number(Number(data?.totalAfterDiscount) - Number(data?.discountInfo?.discount))?.toFixed(2));
                // data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(data?.discountInfo?.discount / 100)))?.toFixed(2));
                data.customerAmount = Number((Number(data?.totalAfterDiscount) - Number((data?.sponsorshipAmount)))?.toFixed(2));
                // let objserviceWiseAmount = (Number(data?.unitPrice) + Number(data?.taxAmount))-Number(ApiData?.discountInfo?.discountInfo?.discountValue);
                // data.serviceWiseAmount =objserviceWiseAmount;
              }
              else if (ApiData?.discountInfo?.planCategory === DiscountApplyingAs?.DiscretionaryDiscount && ApiData?.discountInfo?.planName === DISCOUNT_TYPES?.DISCRETIONARY && ApiData?.discountInfo?.discountStatus !== DiscountStatus?.rejected && data.itemType !== Sku_Type.REGISTRATION) {
                console.log(data, "without discount plan");
                data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) - Number(data?.sponsorTaxAmount ? data?.sponsorTaxAmount : 0)) * (100 - Number(ApiData?.discountInfo?.discountInfo?.discountValue))) / 100)?.toFixed(2));
                // data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(2);
                data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount) * Number((100 - ApiData?.discountInfo?.discountInfo?.discountValue) / 100))?.toFixed(2));
                data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount) * Number((100 - ApiData?.discountInfo?.discountInfo?.discountValue) / 100)))?.toFixed(2));
                // data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount) * Number(ApiData?.discountInfo?.discountInfo?.discountValue / 100)))?.toFixed(2));
                data.customerAmount = Number(Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)))?.toFixed(2));
                // let objserviceWiseAmount = Number(Number(ApiData?.discountInfo?.discountInfo?.discountValue) / Number(100)) * (Number(data?.unitPrice) + Number(data?.taxAmount));
                // data.serviceWiseAmount =objserviceWiseAmount;
              }
              else {
                console.log(data, "without discount plan - 1111");
                data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) - Number(data?.sponsorTaxAmount ? data?.sponsorTaxAmount : 0))))?.toFixed(2));
                // data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship || 0) / 100))?.toFixed(2);
                data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount))?.toFixed(2));
                data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount)))?.toFixed(2));
                // data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount)))?.toFixed(2));
                data.customerAmount = Number(Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)))?.toFixed(2));
                // let objserviceWiseAmount = (Number(data?.unitPrice) + Number(data?.taxAmount))-Number(ApiData?.discountInfo?.discountInfo?.discountValue);
                // data.serviceWiseAmount =objserviceWiseAmount;
              }

            } else {

              data.taxAfterDiscount = Number(Number(Number((Number(taxAmount) - Number(data?.sponsorTaxAmount ? data?.sponsorTaxAmount : 0))))?.toFixed(2));
              data.sponsorTaxAmount = Number(Number((taxAfterDiscount * data?.sponsorshipInfo?.sponsorship) / 100))?.toFixed(2);
              data.priceAfterDiscount = Number((Number(data?.priceAfterDiscount))?.toFixed(2));
              data.totalAfterDiscount = Number(Number((Number(data?.totalAfterDiscount)))?.toFixed(2));
              data.sponsorshipAmount = Number(Number((Number(data?.sponsorshipAmount)))?.toFixed(2));
              data.customerAmount = Number(Number((Number(data?.totalAfterDiscount) - Number(data?.sponsorshipAmount)))?.toFixed(2));
            }
            data.discountAmount = Number((Number(data?.netValue) - Number(data?.totalAfterDiscount))?.toFixed(2));
            data.taxAmounts = taxAmounts;
            data.taxGroup = taxGroup;

            //#region 
            // const netValueAfterDiscount =
            //   Number(taxAfterDiscount ? taxAfterDiscount : 0) +
            //   (data?.priceAfterDiscount === null ? Number(data?.price * data?.quantity) :
            //     Number(data?.priceAfterDiscount >= 0
            //       ? data?.priceAfterDiscount : data?.price * data?.quantity))

            // if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
            //   localSponshipAmount = data?.sponsorshipInfo?.sponsorship
            //     ? netValue * (data?.sponsorshipInfo?.sponsorship / 100)
            //     : data?.employerToPay
            //       ? data?.employerToPay
            //       : 0;
            //   data.sponsorshipAmount = Number(localSponshipAmount?.toFixed(2))
            //     ? Number(localSponshipAmount?.toFixed(2))
            //     : localSponshipAmount;
            // }

            // data.taxAmount = Number(taxAmount?.toFixed(2));
            // data.taxAfterDiscount = taxAfterDiscount
            //   ? Number(taxAfterDiscount?.toFixed(2))
            //   : 0;
            // data.netValue = Number(netValue?.toFixed(2));
            // data.taxGroup = taxGroup;
            // data.totalAfterDiscount = Number(netValueAfterDiscount?.toFixed(2));
            // data.taxAmounts = taxAmounts
            //#endregion
          }
        }
        updateMappedItems();
        setShown(() => true);
      }
    })();
  }, [tableItemData, ApiData?.discountInfo]);

  console.log(tableItemData, ApiData?.orderType, "updateMappedItemsupdateMappedItemsupdateMappedItems");
  const updateMappedItems = useCallback(() => {
    // console.log("tableItemData22222", tableItemData)
    setMappedItems([...tableItemData]);
  }, [tableItemData]);

  const getTaxAmount = async (contest: any, taxGroups: any, taxTypes: any): Promise<any> => {
    // console.log(contest, taxGroups, taxTypes, "getTaxAmountgetTaxAmountgetTaxAmount");
    // debugger;
    let taxAmounts: any = []
    const taxGroup = taxGroups?.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );
    // console.log("taxGroup", taxGroup, taxTypes)
    if (taxTypes === null || taxTypes === undefined) {
      return {
        taxAfterDiscount: 0,
        taxAmount: 0,
        taxGroup,
        taxAmounts
      }
    }

    for (const taxType of taxTypes) {
      // debugger;
      let taxAmountSchema = {
        taxType: "",
        amount: 0
      }
      // console.log("taxType00000", taxType)
      taxGroup?.taxes?.forEach(
        (tax: any) => {
          // debugger;
          if (taxType === tax?.taxType) {
            taxAmountSchema.taxType = taxType,
              taxAmountSchema.amount = Number(tax?.taxPercentage) * Number(contest?.price) / 100  //* contest?.quantity
            taxAmounts?.push({ ...taxAmountSchema });
          }
        }
      );
    }
    // contest.taxAmounts = taxAmounts
    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    // console.log("contest", contest, taxAmounts)
    return {
      taxAfterDiscount:
        (contest?.priceAfterDiscount >= 0
          ? contest?.priceAfterDiscount
          : contest?.price) *
        (totalTaxPer / 100),
      taxAmount: contest?.price * (totalTaxPer / 100),

      taxGroup,
      taxAmounts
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
          setCheckOutButtonDisbale={setCheckOutButtonDisbale}
          serviceWiseDiscount={serviceWiseDiscount}
          discountApprover={discountApprover}
          discretionaryDiscountApprovers={discretionaryDiscountApprovers}
          setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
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
          // applyDiscountForDiscretionaryDiscount={applyDiscountForDiscretionaryDiscount}
          setCheckOutButtonDisbale={setCheckOutButtonDisbale}
          setLoading={setLoading}
          serviceWiseDiscount={serviceWiseDiscount}
          discretionaryPercentage={discretionaryPercentage}
          setDiscretionaryPercentage={setDiscretionaryPercentage}
          discretionaryDiscountable={discretionaryDiscountable}
          setDiscretionaryDiscountable={setDiscretionaryDiscountable}
          discountApprover={discountApprover}
          discretionaryDiscountApprovers={discretionaryDiscountApprovers}
          setDiscretionaryDiscountApprovers={setDiscretionaryDiscountApprovers}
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
