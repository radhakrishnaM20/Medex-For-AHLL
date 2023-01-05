import { useState, useEffect, useCallback } from "react";
import {MedexOrderType} from "../../models/MedexOrder";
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
  setApprovalsList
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
        const taxGroups = (await iamService.getTaxGroups())?.data
          ?.taxGroups;
        console.log("taxGroups: ", taxGroups);
        tableItemData?.map((data: any) => {
          console.log(data, "data from table");
          if (data?.itemType == "package") {
            let totalPackageTaxAmount = 0,
              totalPackageNetAmount = data?.netValue;
              
              const { taxAmount, taxGroup } = getTaxAmount(data, taxGroups);
              data.taxGroup = taxGroup;
              console.log(
                "called length",
                taxGroup
              );
              localSponshipAmount = data?.sponsorshipInfo?.sponsorship
                ? (Number(data?.sponsorshipInfo?.sponsorship) *
                    totalPackageNetAmount) /
                  100
                : data?.employerToPay
                ? data?.employerToPay
                : 0;

              data.sponsorshipAmount = Math.round(localSponshipAmount);
              setCorporateTaxAmount(localSponshipAmount)
              console.log(totalPackageNetAmount, `localSponshipAmount`);
            // data.inclusions.map((inc: any) => {
            //   console.log(inc.price, "inc data for inclusion");
            //   const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
            //   console.log({ taxAmount, taxGroup }, `getTaxAmount`);
            //   totalPackageTaxAmount += taxAmount;
            //   totalPackageNetAmount =  data?.netValue;

            //   data.taxGroup = taxGroup;
            //   console.log(
            //     "called length",
            //     totalPackageNetAmount
            //   );
            //   localSponshipAmount = data?.sponsorshipInfo?.sponsorship
            //     ? (Number(data?.sponsorshipInfo?.sponsorship) *
            //         totalPackageNetAmount) /
            //       100
            //     : data?.employerToPay
            //     ? data?.employerToPay
            //     : 0;

            //   data.sponsorshipAmount = Math.round(localSponshipAmount);
            //   //setCorporateTaxAmount(localSponshipAmount)
            //   console.log(totalPackageNetAmount, `localSponshipAmount`);
            // });

            data.taxAmount = totalPackageTaxAmount;
            if (ApiData?.orderType === MedexOrderType.RETAIL) {
              data.netValue = totalPackageNetAmount
                ? totalPackageNetAmount
                : data?.price;
                data.totalAfterDiscount=
                (data?.priceAfterDiscount>=0
                  ? data?.priceAfterDiscount
                  : data?.price
                  ? data?.price
                  : 0);
                console.log(data,'data for package dataaaaaa')
            }
            if (ApiData?.orderType === MedexOrderType.CUSTOM) {
              data.netValue = data?.price ? data?.price : 0;
            }
            if (ApiData?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
              data.netValue = totalPackageNetAmount
                ? totalPackageNetAmount
                : data?.price;
              data.totalAfterDiscount =
                data?.netValue - data?.sponsorshipAmount;
              console.log(
                "corporate totals ",
                totalPackageNetAmount,
                data?.price,
                data?.sponsorshipAmount,
                data.netValue
              );
              console.log("checkcheckcheck", data);
            }
          } else if (ApiData?.orderType === MedexOrderType.RETAIL) {
            const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
              data,
              taxGroups
            );
            console.log(data?.price, `taxamount`);

            const netValue = data?.price
              // (taxAfterDiscount ? taxAfterDiscount : taxAmount?taxAmount:0) + (data?.price ? data.price : 0);
            const netValueAfterDiscount =
              (taxAfterDiscount ? taxAfterDiscount : 0) +
              (data?.priceAfterDiscount>=0
                ? data?.priceAfterDiscount
                : data?.price
                ? data?.price
                : 0);
            console.log({ taxAmount, netValue }, `taxamount`);
            console.log(netValueAfterDiscount,"net value a");
            
            data.taxAmount = taxAmount;
            data.taxAfterDiscount = taxAfterDiscount ? taxAfterDiscount : 0;
            data.netValue = netValue;
            data.taxGroup = taxGroup;
            data.totalAfterDiscount = netValueAfterDiscount;
          } else if (ApiData?.orderType === MedexOrderType.CUSTOM) {
            data.taxAmount = 0; 
            data.taxAfterDiscount = 0;
            data.netValue = data?.price ? data?.price : 0;
            data.totalAfterDiscount = data?.netValue
              ? data?.netValue
              : data?.price;
          }
        });
         updateMappedItems();
      }
    })();
  }, [tableItemData]);

  const updateMappedItems = useCallback(() => {
    setMappedItems([...tableItemData]);
  }, [tableItemData]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    console.log(contest,"contest in tax retial")
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    console.log({ taxGroup });
    console.log(contest, "checking discount");
    console.log(
      contest?.priceAfterDiscount,
      //  * (totalTaxPer / 100)
      "getting tax amount"
    );
    return {
      taxAfterDiscount:
        (contest?.priceAfterDiscount>=0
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
          approvalsList={approvalsList}
            setApprovalsList={setApprovalsList}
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
          approvalsList={approvalsList}
            setApprovalsList={setApprovalsList}
        />
      ) : (
        ""
      )}
    </>
  );
};
export default ItemsList;
