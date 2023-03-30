import { useState, useEffect, useCallback } from "react";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import DepositPackageSlider from "./DepositPackageSlider";
import { DepositStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import TaxModel from "../Billing/TaxModal";
import ConsultationForm from "../Billing/ConsultationForm";
import ordersService from "../../services/orders.service";
import TrackApprovalsSlider from "../Billing/TrackApprovalsSlider";
import { lineItemsSchema } from "../../schemaFiles/depositSchema";
import { Sku_Type } from "../../models/MedexSku";
import { async } from "rxjs";

const ItemsList = ({
  tableItemData,
  setTableItemData,
  ApiData,
  setApiSchemaData,
  setHideCancel,
  hidecancel,
  depositId,
  selectedOrderItems,
  setSelectedOrderItems,
  updateDepositToOrder,
  setConvertToOrder,
  convertToOrder
}: any) => {
  const [show, setShow] = useState(false);
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();

  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);

  const openTaxModal = () => {
    setopen(true);
  };

  console.log(tableItemData, "hidecancelItemList");

  console.log(ApiData, "tableItemData while adding in items");

  let isEditable = ApiData?.status === MedexOrderStatus.OPEN || ApiData?.status === MedexOrderStatus.NEW;
  console.log(isEditable, "Custom is editable check");

  console.log(tableItemData, "table item data from auto fill");

  const deleteItems = async (itemId: any, e: any) => {
    e.preventDefault();

    if (tableItemData.length > 1) {
      let newTableItemData = tableItemData.filter(
        (value: any) => value.itemId !== itemId
      );
      setTableItemData(newTableItemData);
    } else {
      alert("you can not delete all items...!");
    }
  };

  console.log(depositId, "depp");

  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    if (itemId === tableItemData[idx].itemId) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;
      tableItemData[idx].price =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      tableItemData[idx].netValue =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      getTaxData();
    }
    setTableItemData([...tableItemData]);

    if (itemId === selectedOrderItems[idx].itemId) {
      selectedOrderItems[idx].quantity = selectedOrderItems[idx]?.quantity + 1;
      selectedOrderItems[idx].price =
        selectedOrderItems[idx].unitPrice * tableItemData[idx].quantity;
      selectedOrderItems[idx].netValue =
        selectedOrderItems[idx].unitPrice * selectedOrderItems[idx].quantity;
      getTaxData();
    }
    setSelectedOrderItems([...selectedOrderItems]);
  };

  const quantityDecrementhanler = async (idx: any) => {
    if (tableItemData[idx].quantity > 1) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity - 1;
      tableItemData[idx].price =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      tableItemData[idx].netValue =
        tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      getTaxData();
    }
    setTableItemData([...tableItemData]);

    if (selectedOrderItems[idx].quantity > 1) {
      selectedOrderItems[idx].quantity = selectedOrderItems[idx]?.quantity - 1;
      selectedOrderItems[idx].price =
        selectedOrderItems[idx].unitPrice * selectedOrderItems[idx].quantity;
      selectedOrderItems[idx].netValue =
        selectedOrderItems[idx].unitPrice * selectedOrderItems[idx].quantity;
      getTaxData();
    }
    setSelectedOrderItems([...selectedOrderItems]);
  };

  const checkBoxHandler = (e: any, context: any, idx: any) => {
    if (e.target.checked) {
      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          tableItemData[idx].isCancelled = true;
          setTableItemData([...tableItemData]);
        }
      });
    } else {
      tableItemData.map((items: any, idx: any) => {
        if (items.itemId === context.itemId) {
          tableItemData[idx].isCancelled = false;
          setTableItemData([...tableItemData]);
        }
      });
    }
  };
  const getTaxData = async () => {
    if (tableItemData.length > 0) {
      console.log("calling in condition");
      let tempTableItemData = [...tableItemData];
      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

      console.log(taxGroups, "tax groups form iam");

      tempTableItemData?.map((data: any) => {
        if (data?.itemType == "package") {
          let totalPackageTaxAmount = 0,
            totalPackageNetAmount = 0;

          data.inclusions.map((inc: any) => {
            console.log(inc, "inc data for inclusion");
            const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
            console.log({ taxAmount, taxGroup }, `getTaxAmount`);
            totalPackageTaxAmount += taxAmount;
            totalPackageNetAmount += taxAmount + inc.skuPrice;

            data.taxGroup = taxGroup;
            console.log(
              totalPackageNetAmount,
              totalPackageTaxAmount,
              "getting total amount dor rax"
            );
          });

          data.taxAmount = totalPackageTaxAmount;
          // data.netValue = totalPackageNetAmount;
        } else {
          const { taxAmount, taxGroup } = getTaxAmount(data, taxGroups);
          data.taxAmount = taxAmount;
          data.netValue = data.price + taxAmount;
          data.taxGroup = taxGroup;
          console.log(taxAmount, "tax amount calculatin");
        }
      });
      setTableItemData(() => tempTableItemData);
    }

    if (selectedOrderItems.length > 0) {
      console.log("calling in condition");
      let tempTableItemData = [...selectedOrderItems];
      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

      console.log(taxGroups, "tax groups form iam");

      tempTableItemData?.map((data: any) => {
        if (data?.itemType == "package") {
          let totalPackageTaxAmount = 0,
            totalPackageNetAmount = 0;

          data.inclusions.map((inc: any) => {
            console.log(inc, "inc data for inclusion");
            const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
            console.log({ taxAmount, taxGroup }, `getTaxAmount`);
            totalPackageTaxAmount += taxAmount;
            totalPackageNetAmount += taxAmount + inc.skuPrice;

            data.taxGroup = taxGroup;
            console.log(
              totalPackageNetAmount,
              totalPackageTaxAmount,
              "getting total amount dor rax"
            );
          });

          data.taxAmount = totalPackageTaxAmount;
          // data.netValue = totalPackageNetAmount;
        } else {
          const { taxAmount, taxGroup } = getTaxAmount(data, taxGroups);
          data.taxAmount = taxAmount;
          data.netValue = data.price + taxAmount;
          data.taxGroup = taxGroup;
          console.log(taxAmount, "tax amount calculatin");
        }
      });
      setSelectedOrderItems(() => selectedOrderItems);
    }

  };

  const AddIndividualItems = async () => {
    let lineItemSchemaFormat = lineItemsSchema;

    for (var j = 0; j < tableItemData?.length; j++) {
      if (tableItemData?.[j]?.itemType === Sku_Type?.ITEM) {
        const objExist = selectedOrderItems?.filter((items: any) => tableItemData?.some((itemData: any) => items?.itemId === itemData?.itemId));
        if (objExist?.length === 0) {
          console.log("api data in useEffect", tableItemData?.[j]?.netValue);
          lineItemSchemaFormat.targetFacilityInfo = tableItemData?.[j]?.targetFacilityInfo;
          lineItemSchemaFormat.itemId = tableItemData?.[j]?.itemId;
          lineItemSchemaFormat.itemName = tableItemData?.[j]?.itemName;
          lineItemSchemaFormat.itemCode = tableItemData?.[j]?.itemCode;
          lineItemSchemaFormat.itemDescription = tableItemData?.[j]?.itemDescription;
          lineItemSchemaFormat.itemType = tableItemData?.[j]?.itemType;
          lineItemSchemaFormat.status = tableItemData?.[j]?.status;
          lineItemSchemaFormat.serviceType = tableItemData?.[j]?.serviceType;
          lineItemSchemaFormat.cancelRequestRaised = tableItemData?.[j]?.cancelRequestRaised;
          lineItemSchemaFormat.unitPrice = tableItemData?.[j]?.unitPrice;
          lineItemSchemaFormat.price = tableItemData?.[j]?.price;
          lineItemSchemaFormat.isCombinedTest = tableItemData?.[j]?.isCombinedTest;
          lineItemSchemaFormat.isConsentRequired = tableItemData?.[j]?.isConsentRequired;
          lineItemSchemaFormat.quantity = tableItemData?.[j]?.quantity;
          lineItemSchemaFormat.maxCustomPrice = tableItemData?.[j]?.maxCustomPrice;
          lineItemSchemaFormat.group = tableItemData?.[j]?.group;
          lineItemSchemaFormat.subGroup = tableItemData?.[j]?.subGroup;
          lineItemSchemaFormat.isHomeCollection = tableItemData?.[j]?.isHomeCollection;
          lineItemSchemaFormat.sacNumber = tableItemData?.[j]?.sacNumber;
          lineItemSchemaFormat.samplTypeInfo = tableItemData?.[j]?.samplTypeInfo;
          lineItemSchemaFormat.departmentInfo = tableItemData?.[j]?.departmentInfo;
          lineItemSchemaFormat.taxAmount = tableItemData?.[j]?.taxAmount;
          lineItemSchemaFormat.taxGroup = tableItemData?.[j]?.taxGroup;
          lineItemSchemaFormat.taxGroupInfo = tableItemData?.[j]?.taxGroupInfo;
          lineItemSchemaFormat.taxAfterDiscount = tableItemData?.[j]?.taxAmount;
          lineItemSchemaFormat.netValue = tableItemData?.[j]?.netValue;
          lineItemSchemaFormat.totalAfterDiscount = tableItemData?.[j]?.netValue;
          lineItemSchemaFormat.cancellationInfo = tableItemData?.[j]?.cancellationInfo;
          lineItemSchemaFormat.consumedQuantity = tableItemData?.[j]?.consumedQuantity;
          lineItemSchemaFormat.cancelledQuantity = tableItemData?.[j]?.cancelledQuantity;
          lineItemSchemaFormat.aggrementInfo = tableItemData?.[j]?.aggrementInfo;
          lineItemSchemaFormat.sponsorshipAmount = tableItemData?.[j]?.sponsorshipAmount;
          lineItemSchemaFormat.inclusions = tableItemData?.[j]?.inclusions;
          lineItemSchemaFormat.rateCardInfo = tableItemData?.[j]?.rateCardInfo;
          selectedOrderItems.push(lineItemSchemaFormat);
        }
      }
      else if (tableItemData?.[j]?.itemType === Sku_Type?.PACKAGE) {
        const objExist = selectedOrderItems?.filter((items: any) => tableItemData?.some((itemData: any) => items?.itemId === itemData?.itemId));
        if (objExist?.length === 0) {
          for (var k = 0; k < tableItemData?.[j]?.inclusions?.length; k++) {
            lineItemSchemaFormat = lineItemsSchema;

            lineItemSchemaFormat.targetFacilityInfo = tableItemData?.[j]?.inclusions?.[k]?.targetFacilityInfo;
            lineItemSchemaFormat.itemId = tableItemData?.[j]?.inclusions?.[k]?.itemId;
            lineItemSchemaFormat.itemName = tableItemData?.[j]?.inclusions?.[k]?.itemName;
            lineItemSchemaFormat.itemCode = tableItemData?.[j]?.inclusions?.[k]?.itemCode;
            lineItemSchemaFormat.itemDescription = tableItemData?.[j]?.inclusions?.[k]?.itemDescription;
            lineItemSchemaFormat.itemType = tableItemData?.[j]?.inclusions?.[k]?.itemType;
            lineItemSchemaFormat.status = tableItemData?.[j]?.inclusions?.[k]?.status;
            lineItemSchemaFormat.serviceType = tableItemData?.[j]?.inclusions?.[k]?.serviceType;
            lineItemSchemaFormat.cancelRequestRaised = tableItemData?.[j]?.inclusions?.[k]?.cancelRequestRaised;
            lineItemSchemaFormat.unitPrice = tableItemData?.[j]?.inclusions?.[k]?.unitPrice;
            lineItemSchemaFormat.price = tableItemData?.[j]?.inclusions?.[k]?.price;
            lineItemSchemaFormat.isCombinedTest = tableItemData?.[j]?.inclusions?.[k]?.isCombinedTest;
            lineItemSchemaFormat.isConsentRequired = tableItemData?.[j]?.inclusions?.[k]?.isConsentRequired;
            lineItemSchemaFormat.quantity = tableItemData?.[j]?.inclusions?.[k]?.quantity;
            lineItemSchemaFormat.maxCustomPrice = tableItemData?.[j]?.inclusions?.[k]?.maxCustomPrice;
            lineItemSchemaFormat.group = tableItemData?.[j]?.inclusions?.[k]?.group;
            lineItemSchemaFormat.subGroup = tableItemData?.[j]?.inclusions?.[k]?.subGroup;
            lineItemSchemaFormat.isHomeCollection = tableItemData?.[j]?.inclusions?.[k]?.isHomeCollection;
            lineItemSchemaFormat.sacNumber = tableItemData?.[j]?.inclusions?.[k]?.sacNumber;
            lineItemSchemaFormat.samplTypeInfo = tableItemData?.[j]?.inclusions?.[k]?.samplTypeInfo;
            lineItemSchemaFormat.departmentInfo = tableItemData?.[j]?.inclusions?.[k]?.departmentInfo;
            lineItemSchemaFormat.taxAmount = tableItemData?.[j]?.inclusions?.[k]?.taxAmount;
            lineItemSchemaFormat.taxGroup = tableItemData?.[j]?.inclusions?.[k]?.taxGroup;
            lineItemSchemaFormat.taxGroupInfo = tableItemData?.[j]?.inclusions?.[k]?.taxGroupInfo;
            lineItemSchemaFormat.taxAfterDiscount = tableItemData?.[j]?.inclusions?.[k]?.taxAmount;
            lineItemSchemaFormat.netValue = tableItemData?.[j]?.inclusions?.[k]?.netValue;
            lineItemSchemaFormat.totalAfterDiscount = tableItemData?.[j]?.inclusions?.[k]?.netValue;
            lineItemSchemaFormat.cancellationInfo = tableItemData?.[j]?.inclusions?.[k]?.cancellationInfo;
            lineItemSchemaFormat.consumedQuantity = tableItemData?.[j]?.inclusions?.[k]?.consumedQuantity;
            lineItemSchemaFormat.cancelledQuantity = tableItemData?.[j]?.inclusions?.[k]?.cancelledQuantity;
            lineItemSchemaFormat.aggrementInfo = tableItemData?.[j]?.inclusions?.[k]?.aggrementInfo;
            lineItemSchemaFormat.sponsorshipAmount = tableItemData?.[j]?.inclusions?.[k]?.sponsorshipAmount;
            lineItemSchemaFormat.inclusions = tableItemData?.[j]?.inclusions?.[k]?.inclusions;
            lineItemSchemaFormat.rateCardInfo = tableItemData?.[j]?.inclusions?.[k]?.rateCardInfo;

            selectedOrderItems.push(lineItemSchemaFormat);
          }
        }
      }
    }

    setSelectedOrderItems([...selectedOrderItems]);
  }
  useEffect(() => {
    getTaxData();
    console.log("calling in useEffect");

    // if (ApiData?.skus) {
    //   ApiData.skus = tableItemData;

    //   setApiSchemaData(()=>ApiData);
    //   console.log(tableItemData, "use effect table item data");
    // }
    AddIndividualItems();
    console.log("api data in useEffect ", tableItemData);
  }, [tableItemData?.length, selectedOrderItems?.length]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    console.log(contest, "contest comming in getTaxs");
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroup?.taxGroupId
    );

    console.log(taxGroup, "tax group info");

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    console.log(totalTaxPer, "total tax percentage");
    console.log(
      (contest?.price ? contest?.price : contest?.skuPrice) *
      (totalTaxPer / 100),
      taxGroup,
      "total tax percentage"
    );
    return {
      taxAmount:
        (contest?.price ? contest?.price : contest?.skuPrice) *
        (totalTaxPer / 100),
      taxGroup,
    };
  };

  console.log(tableItemData, "table item data out func");

  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    setPriceOfItemForCustom(e.target.value);
    tableItemData.forEach((items: any) => {
      if (items.itemId === contest.itemId) {
        items.unitPrice = Number(e.target.value);
        items.price = items.quantity * items.unitPrice;
        items.netValue = items.quantity * items.unitPrice;
        console.log(items, "item of changed price");
      }
    });
    setTableItemData([...tableItemData]);

    console.log(ApiData?.lineItems, "api data in setting total amount");
  };
  console.log(ApiData, "api data in setting total amount");

  const showSlider = (contest: any) => {
    setShow(true);
    setSliderInclusions(contest?.inclusions);
  };
  const showTrackApprovalsSlider = async (e: any) => {
    const getApprovalsList = await ordersService
      .getApprovalLog(ApiData?.depositId)
      .then((res) => {
        console.log(res.data.approvalList, "approval list orders");
        setApprovalListOrders(res.data.approvalList.changeLog);
      });
    setShowApprovalsSlider(true);
  };

  const AddConvertToOrder = async (idx: any, content: any, e: any) => {
    let lineItemSchemaFormat = lineItemsSchema;
    if (e.target.checked) {
      lineItemSchemaFormat.targetFacilityInfo = content?.targetFacilityInfo;
      lineItemSchemaFormat.itemId = content?.itemId;
      lineItemSchemaFormat.itemName = content?.itemName;
      lineItemSchemaFormat.itemCode = content?.itemCode;
      lineItemSchemaFormat.itemDescription = content?.itemDescription;
      lineItemSchemaFormat.itemType = content?.itemType;
      lineItemSchemaFormat.status = content?.status;
      lineItemSchemaFormat.serviceType = content?.serviceType;
      lineItemSchemaFormat.cancelRequestRaised = content?.cancelRequestRaised;
      lineItemSchemaFormat.unitPrice = content?.unitPrice;
      lineItemSchemaFormat.price = content?.price;
      lineItemSchemaFormat.isCombinedTest = content?.isCombinedTest;
      lineItemSchemaFormat.isConsentRequired = content?.isConsentRequired;
      lineItemSchemaFormat.quantity = 1;
      lineItemSchemaFormat.maxCustomPrice = content?.maxCustomPrice;
      lineItemSchemaFormat.group = content?.group;
      lineItemSchemaFormat.subGroup = content?.subGroup;
      lineItemSchemaFormat.isHomeCollection = content?.isHomeCollection;
      lineItemSchemaFormat.sacNumber = content?.sacNumber;
      lineItemSchemaFormat.samplTypeInfo = content?.samplTypeInfo;
      lineItemSchemaFormat.departmentInfo = content?.departmentInfo;
      lineItemSchemaFormat.taxAmount = content?.taxAmount;
      lineItemSchemaFormat.taxGroup = content?.taxGroup;
      lineItemSchemaFormat.taxAfterDiscount = content?.taxAmount;
      lineItemSchemaFormat.netValue = content?.netValue;
      lineItemSchemaFormat.totalAfterDiscount = content?.netValue;
      lineItemSchemaFormat.cancellationInfo = content?.cancellationInfo;
      convertToOrder.push(content);
    } else {
      convertToOrder.splice(idx, 1);
    }
    setConvertToOrder(()=>[...convertToOrder]);
  }
console.log(convertToOrder,"convertToOrder");
  return (
    <>
      <div className="flex flex-col border p-4">
        <div>
          <h1></h1>
        </div>
        {ApiData.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS ? (
          <div className="px-4 pb-2 flex justify-end">
            <button
              onClick={(e) => showTrackApprovalsSlider(e)}
              className="underline text-blue-800 mr-2 cursor-pointer"
            >
              Track Approval
            </button>
          </div>
        ) : null}

        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      S.NO
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Item Name
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      SKU Code
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Group
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sub Group
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      UNIT PRICE
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      QUANTITY
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      PRICE
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      TAX
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      NET VALUE
                    </th>
                    {isEditable && (
                      <th
                        colSpan={2}
                        scope="col"
                        className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                      >
                        Actions
                      </th>
                    )}
                    <th></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tableItemData ? (
                    tableItemData?.map((contest: any, idx: any) => {
                      console.log(contest, ApiData?.orderType, "packageName");
                      console.log(ApiData, "apiiiiii");
                      console.log(contest, tableItemData, "for slider");
                      const message = "No items Added";
                      console.log(
                        ApiData?.lineItems?.filter(
                          (items: any) =>
                            items.itemId === contest?.itemId &&
                            items.isCancelled === true
                        )
                          ? true
                          : false,
                        ApiData?.orderType ===
                        MedexOrderType?.CORPORATE_AGREEMENT,
                        "bgcolor"
                      );
                      return (
                        <tr
                          key={idx}
                          className={
                            (ApiData?.status === MedexOrderStatus.OPEN ||
                              ApiData?.status === MedexOrderStatus.NEW) &&
                              ApiData?.orderType !==
                              MedexOrderType?.CORPORATE_AGREEMENT
                              ? ""
                              : (
                                ApiData?.orderType ===
                                  MedexOrderType?.CORPORATE_AGREEMENT ||
                                  ApiData?.lineItems?.filter(
                                    (items: any) =>
                                      items.itemId === contest?.itemId &&
                                      items.isCancelled === true
                                  )
                                  ? true
                                  : false
                              )
                                ? "bg-gray-100"
                                : ""
                          }
                        >
                          <td className=" px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          {ApiData?.orderType === MedexOrderType.RETAIL ? (
                            <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.rateCardName}
                            </td>
                          ) : null}

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            <div>
                              {contest.inclusions.length > 0 ? (
                                <a
                                  onClick={(e) => showSlider(contest)}
                                  className="underline text-center text-grey-700 mt-2 mr-2 cursor-pointer"
                                >
                                  {contest?.itemName}
                                </a>
                              ) : (
                                contest?.itemName
                              )}
                            </div>
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.itemCode}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.group?.groupName}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.subGroup?.subGroupName}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.unitPrice}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {depositId ||
                              contest?.itemType === "package" ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLATION_IN_PROGRESS ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLED ? null : (
                              <button
                                type="button"
                                onClick={() => quantityDecrementhanler(idx)}
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                -
                              </button>
                            )}

                            {tableItemData[idx].quantity}

                            {depositId ||
                              contest?.itemType == "package" ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLATION_IN_PROGRESS ||
                              ApiData?.depositStatus ===
                              DepositStatus.CANCELLED ? null : (
                              <button
                                type="button"
                                onClick={() =>
                                  quantityIncrementhanler(idx, contest?.itemId)
                                }
                                className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-300 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                              >
                                +
                              </button>
                            )}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {Number(contest?.unitPrice) *
                              Number(tableItemData[idx]?.quantity)}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            <div className=" flex">
                              {Math.round(
                                Number(
                                  (contest?.taxAmount ? contest.taxAmount : 0)
                                )
                              )}
                              <div
                                className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="Open Tax"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3.5 w-3.5 ml-1"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  onClick={() => {
                                    openTaxModal();
                                    setSelectedTaxGroup(contest?.taxGroup);
                                  }}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              </div>
                            </div>
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {console.log(contest.netValue, contest.taxAmount, tableItemData[idx].quantity, "deposit net value")}
                            {
                              contest?.netValue
                            }

                          </td>


                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                        No Items Added
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
            Available Service(s) :
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      S.NO
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Item Name
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      SKU Code
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Group
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sub Group
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      QUANTITY
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Consumed.Qty
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Cancelled.Qty
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Balance.Qty
                    </th>

                    <th
                      colSpan={2}
                      scope="col"
                      className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Actions
                    </th>

                    <th></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {selectedOrderItems ? (
                    selectedOrderItems?.map((contest: any, idx: any) => {
                      return (
                        <tr
                          key={idx}
                          className={
                            (ApiData?.status === MedexOrderStatus.OPEN ||
                              ApiData?.status === MedexOrderStatus.NEW) &&
                              ApiData?.orderType !==
                              MedexOrderType?.CORPORATE_AGREEMENT
                              ? ""
                              : (
                                ApiData?.orderType ===
                                  MedexOrderType?.CORPORATE_AGREEMENT ||
                                  ApiData?.lineItems?.filter(
                                    (items: any) =>
                                      items.itemId === contest?.itemId &&
                                      items.isCancelled === true
                                  )
                                  ? true
                                  : false
                              )
                                ? "bg-gray-100"
                                : ""
                          }
                        >
                          <td className=" px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          {
                            <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.itemName}
                            </td>
                          }

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.itemCode}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.group?.groupName}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.subGroup?.subGroupName}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.quantity}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.consumedQuantity ? contest?.consumedQuantity : 0}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.cancelledQuantity ? contest?.cancelledQuantity : 0}
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.consumedQuantity ? Number(contest?.quantity) - Number(contest?.consumedQuantity) : Number(contest?.quantity)}
                          </td>

                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            {(Number(contest?.quantity) - Number(contest?.consumedQuantity) === 0) ? 'Service Used' : (
                              <input
                                type="checkbox"
                                onClick={(e) => {
                                  AddConvertToOrder(idx, contest, e);
                                }}
                              />
                            )}

                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                        No Items Added
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>

      <DepositPackageSlider
        show={show}
        setShow={setShow}
        inclusions={sliderInclusions}
        tableItemData={tableItemData}
        apiData={ApiData}
      ></DepositPackageSlider>

      <TaxModel open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />

      <TrackApprovalsSlider
        show={showApprovalsSlider}
        setShow={setShowApprovalsSlider}
        approvalListOrders={approvalListOrders}
      />
    </>
  );
};
export default ItemsList;
