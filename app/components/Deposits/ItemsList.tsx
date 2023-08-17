import { useState, useEffect, useCallback } from "react";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import DepositPackageSlider from "./DepositPackageSlider";
import { DepositStatus } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import TaxModel from "../Billing/TaxModal";
import ConsultationForm from "../Billing/ConsultationForm";
import ordersService from "../../services/orders.service";
import TrackApprovalsSlider from "../Billing/TrackApprovalsSlider";
import {
  lineItemsSchema,
  cancellationInfo,
} from "../../schemaFiles/depositSchema";
import { Sku_Type, Sku_Category } from "../../models/MedexSku";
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
  convertToOrder,
}: any) => {
  const [show, setShow] = useState(false);
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();

  const [sliderInclusions, setSliderInclusions] = useState([]);
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  const [showApprovalsSlider, setShowApprovalsSlider] = useState(false);
  const [schemaObject, setSchemaObject] = useState(lineItemsSchema);

  const openTaxModal = () => {
    setopen(true);
  };

 
  console.log(tableItemData, "hidecancelItemList");

  console.log(ApiData, "tableItemData while adding in items");

  let isEditable =
    ApiData?.status === MedexOrderStatus?.OPEN ||
    ApiData?.status === MedexOrderStatus?.NEW;
  console.log(isEditable, "Custom is editable check");

  console.log(tableItemData,selectedOrderItems, "table item data from auto fill");

  const deleteItems = async (itemId: any, e: any) => {
    e.preventDefault();

    if (tableItemData.length > 1) {
      let newTableItemData = tableItemData?.filter(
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
    if (tableItemData?.length > 0) {
      console.log("calling in condition");
      let tempTableItemData = [...tableItemData];
      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

      console.log(taxGroups, "tax groups form iam");

      tempTableItemData?.map((data: any) => {
        const { taxAmount, taxGroup } = getTaxAmount(data, taxGroups);
        data.taxAmount = taxAmount;
        data.netValue = data.price + taxAmount;
        data.taxGroup = taxGroup;
        console.log(taxAmount, "tax amount calculatin");

        //#region
        // if (data?.itemType == "package") {
        //   let totalPackageTaxAmount = 0,
        //     totalPackageNetAmount = 0;

        //   data?.inclusions?.map((inc: any) => {
        //     console.log(inc, "inc data for inclusion");
        //     const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
        //     console.log({ taxAmount, taxGroup }, `getTaxAmount`);
        //     totalPackageTaxAmount += taxAmount;
        //     totalPackageNetAmount += taxAmount + inc.skuPrice;

        //     data.taxGroup = taxGroup;
        //     console.log(
        //       totalPackageNetAmount,
        //       totalPackageTaxAmount,
        //       "getting total amount dor rax"
        //     );
        //   });

        //   data.taxAmount = totalPackageTaxAmount;
        // } else {
        //   const { taxAmount, taxGroup } = getTaxAmount(data, taxGroups);
        //   data.taxAmount = taxAmount;
        //   data.netValue = data.price + taxAmount;
        //   data.taxGroup = taxGroup;
        //   console.log(taxAmount, "tax amount calculatin");
        // }

        //#endregion
      });
      setTableItemData(() => tempTableItemData);
    }

    if (selectedOrderItems?.length > 0) {
      console.log("calling in condition");
      let tempTableItemData = [...selectedOrderItems];
      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;

      console.log(taxGroups, "tax groups form iam");

      tempTableItemData?.map((data: any) => {
        if (data?.itemType == "package") {
          let totalPackageTaxAmount = 0,
            totalPackageNetAmount = 0;

          data?.inclusions?.map((inc: any) => {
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
          console.log(data, taxGroups, "tax group calculations");
          const { taxAmount, taxGroup } = getTaxAmount(data, taxGroups);
          data.taxAmount = taxAmount;
          data.netValue = data.price + taxAmount;
          data.taxGroup = taxGroup;
          console.log(taxAmount, data.price, "tax amount calculatin");
        }
      });
      setSelectedOrderItems(() => selectedOrderItems);
    }
  };
  console.log(ApiData?.convertedInfo, " ApiData?.convertedInfo");

  console.log(tableItemData, "lineItemsSchema")
  const AddIndividualItems = async () => {
    let lineItemSchemaFormat = lineItemsSchema;
    for (var j = 0; j < tableItemData?.length; j++) {
      if (tableItemData?.[j]?.itemType !== Sku_Type?.PACKAGE) {
        const objExist = selectedOrderItems?.filter((items: any) =>
          tableItemData?.some(
            (itemData: any) => items?.itemId === itemData?.itemId
          )
        );
        if (objExist?.length === 0) {
          console.log("api data in useEffect", tableItemData?.[j]);
          const objConsumedQty = ApiData?.convertedInfo?.reduce(function (
            accumulator: any,
            item: any
          ) {
            return (
              Number(accumulator) +
              Number(
                item?.convertedOrder?.filter(
                  (orderItem: any) =>
                    orderItem.itemId === tableItemData?.[0]?.itemId
                )?.length
              )
            );
          },
            0);
          const objCancelledQty = ApiData?.convertedInfo?.reduce(function (
            accumulator: any,
            item: any
          ) {
            return (
              Number(accumulator) +
              Number(
                item?.convertedOrder?.filter(
                  (orderItem: any) =>
                    orderItem.itemId === tableItemData?.[0]?.itemId &&
                    orderItem?.status === "cancelled"
                )?.length
              )
            );
          },
            0);
          //  alert(objConsumedQty);
          (lineItemSchemaFormat.rateCardInfo =
            tableItemData?.[j]?.rateCardInfo),
            (lineItemSchemaFormat.itemId = tableItemData?.[j]?.itemId),
            (lineItemSchemaFormat.itemName = tableItemData?.[j]?.itemName),
            (lineItemSchemaFormat.itemCode = tableItemData?.[j]?.itemCode),
            (lineItemSchemaFormat.itemDescription =
              tableItemData?.[j]?.itemDescription),
            (lineItemSchemaFormat.itemType = tableItemData?.[j]?.itemType),
            (lineItemSchemaFormat.serviceType =
              tableItemData?.[j]?.serviceType),
            (lineItemSchemaFormat.chargeHeadInfo = tableItemData?.[j]?.chargeHeadInfo),
            (lineItemSchemaFormat.sampleTypeInfo =
              tableItemData?.[j]?.sampleTypeInfo),
            (lineItemSchemaFormat.departmentInfo =
              tableItemData?.[j]?.departmentInfo),
            (lineItemSchemaFormat.isHomeCollectionApplicable =
              tableItemData?.[j]?.isHomeCollectionApplicable),
            (lineItemSchemaFormat.isConsentRequired =
              tableItemData?.[j]?.isConsentRequired),
            (lineItemSchemaFormat.isCombinedTest =
              tableItemData?.[j]?.isCombinedTest),
            (lineItemSchemaFormat.careProviderInfo =
              tableItemData?.[j]?.careProviderInfo),
            (lineItemSchemaFormat.status = "created"),
            (lineItemSchemaFormat.cancelRequestRaised = false),
            (lineItemSchemaFormat.parameters = tableItemData?.[j]?.parameters),
            (lineItemSchemaFormat.attachments =
              tableItemData?.[j]?.attachments),
            (lineItemSchemaFormat.inclusions = tableItemData?.[j]?.inclusions),
            (lineItemSchemaFormat.unitPrice = tableItemData?.[j]?.unitPrice),
            (lineItemSchemaFormat.quantity = tableItemData?.[j]?.quantity),
            (lineItemSchemaFormat.price = (
              Number(tableItemData?.[j]?.price.toFixed(2)) /
              Number(tableItemData?.[j]?.quantity)
            )),
            (lineItemSchemaFormat.group = tableItemData?.[j]?.group),
            (lineItemSchemaFormat.subGroup = tableItemData?.[j]?.subGroup),
            (lineItemSchemaFormat.taxGroupInfo =
              tableItemData?.[j]?.taxGroupInfo),
            (lineItemSchemaFormat.priceAfterDiscount =
              tableItemData?.[j]?.priceAfterDiscount),
            (lineItemSchemaFormat.discountInfo =
              tableItemData?.[j]?.discountInfo),
            (lineItemSchemaFormat.targetFacilityInfo =
              tableItemData?.[j]?.targetFacilityInfo),
            (lineItemSchemaFormat.remarks = tableItemData?.[j]?.remarks),
            (lineItemSchemaFormat.sponsorshipAmount =
              tableItemData?.[j]?.sponsorshipAmount),
            (console.log(tableItemData?.[j]?.taxAmount, "ndjhdbhfjhdfbhj")),
            (lineItemSchemaFormat.taxAmount = (
              Number(tableItemData?.[j]?.taxAmount?.toFixed(2)) /
              Number(tableItemData?.[j]?.quantity)
            )),
            (lineItemSchemaFormat.taxAfterDiscount = (
              tableItemData?.[j]?.taxAmount ? Number(tableItemData?.[j]?.taxAmount?.toFixed(2)) /
                Number(tableItemData?.[j]?.quantity) : 0
            )),
            (lineItemSchemaFormat.netValue = (
              Number(tableItemData?.[j]?.netValue.toFixed(2)) /
              Number(tableItemData?.[j]?.quantity)
            )),
            (lineItemSchemaFormat.taxGroup = tableItemData?.[j]?.taxGroup),
            (lineItemSchemaFormat.totalAfterDiscount = (
              Number(tableItemData?.[j]?.netValue.toFixed(2)) /
              Number(tableItemData?.[j]?.quantity)
            )),
            (lineItemSchemaFormat.consumedQuantity = ApiData?.convertedInfo
              ? objConsumedQty
              : tableItemData?.[j]?.consumedQuantity);
          lineItemSchemaFormat.cancelledQuantity = ApiData?.convertedInfo
            ? objCancelledQty
            : tableItemData?.[j]?.cancelledQuantity;

          selectedOrderItems.push(lineItemSchemaFormat);
        }
      } else if (tableItemData?.[j]?.itemType === Sku_Type?.PACKAGE) {
        const objExist = selectedOrderItems?.filter((items: any) =>
          tableItemData?.some(
            (itemData: any) => items?.itemId === itemData?.skuId
          )
        );
        if (objExist?.length === 0) {
          for (const obj of tableItemData?.[j]?.inclusions) {
            const objConsumedQty = ApiData?.convertedInfo?.reduce(function (
              accumulator: any,
              item: any
            ) {
              return (
                Number(accumulator) +
                Number(
                  item?.convertedOrder?.filter(
                    (orderItem: any) => orderItem.itemId === obj?.skuId
                  )?.length
                )
              );
            },
              0);

            const objCancelledQty = ApiData?.convertedInfo?.reduce(function (
              accumulator: any,
              item: any
            ) {
              return (
                Number(accumulator) +
                Number(
                  item?.convertedOrder?.filter(
                    (orderItem: any) =>
                      orderItem.itemId === obj?.skuId &&
                      orderItem?.status === "cancelled"
                  )?.length
                )
              );
            },
              0);
            console.log(
              obj,
              objConsumedQty,
              objCancelledQty,
              "objobjobjobjobj"
            );
            schemaObject.rateCardInfo = obj?.rateCardInfo;
            schemaObject.itemId = obj?.skuId;
            schemaObject.itemName = obj?.skuName;
            schemaObject.itemCode = obj?.skuCode;
            schemaObject.itemDescription = obj?.skuDescription;
            schemaObject.itemType = obj?.skuType;
            schemaObject.serviceType = obj?.serviceType;
            schemaObject.sampleTypeInfo = obj?.sampleTypeInfo;
            schemaObject.departmentInfo = obj?.departmentInfo;
            schemaObject.isHomeCollectionApplicable =
              obj?.isHomeCollectionApplicable;
            schemaObject.isConsentRequired = obj?.isConsentRequired;
            schemaObject.isCombinedTest = obj?.isCombinedTest;
            schemaObject.careProviderInfo = obj?.careProviderInfo;
            schemaObject.status = "created";
            schemaObject.cancelRequestRaised = false;
            schemaObject.parameters = obj?.parameters;
            schemaObject.attachments = obj?.attachments;
            schemaObject.inclusions = obj?.inclusions;
            schemaObject.unitPrice = obj?.skuPrice;
            schemaObject.quantity = obj?.skuQuantity;
            schemaObject.price = (Number(obj?.skuPrice.toFixed(2)));
            schemaObject.group = obj?.skuGroup;
            schemaObject.subGroup = obj?.skuSubGroup;
            schemaObject.taxGroupInfo = {
              taxGroupId: obj?.taxGroup?.taxGroupId,
              taxGroupName: obj?.taxGroup?.taxGroupName
            };
            schemaObject.priceAfterDiscount = obj?.skuPrice;
            schemaObject.discountInfo = obj?.discountInfo;
            schemaObject.targetFacilityInfo = obj?.targetFacilityInfo;
            schemaObject.remarks = obj?.remarks;
            schemaObject.sponsorshipAmount = obj?.sponsorshipAmount;
            schemaObject.taxAmount =0; //(Number(obj?.taxAmount?.toFixed(2)));
            schemaObject.taxAfterDiscount =0; //obj?.taxAmount ? (Number(obj?.taxAmount.toFixed(2))) : 0;
            schemaObject.netValue =(Number(obj?.skuPrice?.toFixed(2)));
            schemaObject.taxGroup = obj?.taxGroup;
            schemaObject.totalAfterDiscount = (Number(obj?.skuPrice.toFixed(2)));
            schemaObject.consumedQuantity = ApiData?.convertedInfo
              ? objConsumedQty
              : obj?.consumedQuantity;
            schemaObject.cancelledQuantity = ApiData?.convertedInfo
              ? objCancelledQty
              : obj?.cancelledQuantity;

            selectedOrderItems.push({ ...schemaObject });
            console.log(selectedOrderItems, tableItemData, "selectedOrderItems");
          }
        }
      }
      setSelectedOrderItems([...selectedOrderItems]);
    }
  };
  useEffect(() => {
    getTaxData();
    console.log("calling in useEffect");

    AddIndividualItems();
    console.log("api data in useEffect ", tableItemData);
  }, [tableItemData?.length]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    console.log(contest, "contest comming in getTaxs");
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroup?.taxGroupId
    );

    console.log(taxGroup, "tax group info");

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax?.taxPercentage)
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
        items.price = items.quantity * items?.unitPrice;
        items.netValue = items.quantity * items?.unitPrice;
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
        console.log(res?.data?.approvalList, "approval list orders");
        setApprovalListOrders(res?.data.approvalList?.changeLog);
      });
    setShowApprovalsSlider(true);
  };

  const AddConvertToOrder = async (idx: any, content: any, e: any) => {

    if (e.target.checked) {
      let parametersInfo: any = [];
      let attachmentInfo: any = [];
      if (content?.parameters?.length > 0) {
        content?.parameters?.map((params: any) => {
          let objparamsSchema = {
            parameterType: params,
            parameterValue: "",
          };
          parametersInfo.push({ ...objparamsSchema });
        });
      }

      if (content?.attachments?.length > 0) {
        content?.attachments?.map((params: any) => {
          let objAttachsSchema = {
            documentType: params,
            documentUrl: "",
          };
          attachmentInfo.push({ ...objAttachsSchema });
        });
      }

      let ConvertToOrderFormat = {
        rateCardInfo: content?.rateCardInfo,
        itemId: content?.itemId,
        itemName: content?.itemName,
        itemCode: content?.itemCode,
        itemDescription: content?.itemDescription,
        itemType: content?.itemType,
        serviceType: content?.serviceType,
        sampleTypeInfo: content?.sampleTypeInfo,
        departmentInfo: content?.departmentInfo,
        isHomeCollectionApplicable: content?.isHomeCollectionApplicable,
        isConsentRequired: content?.isConsentRequired,
        isCombinedTest: content?.isCombinedTest,
        careProviderInfo: content?.careProviderInfo,
        status: "created",
        cancelRequestRaised: false,

        parameters: parametersInfo, //content?.parameters,
        attachments: attachmentInfo,//content?.attachments,
        inclusions: content?.inclusions,
        unitPrice: content?.unitPrice,
        packageCategory: content?.packageCategory,
        sacNumber: content?.sacNumber,
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : content?.unitPrice,
        quantity: 1,
        price: (Number(content?.price.toFixed(2))),
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : Math.round(Number(content?.price)),
        group: content?.group,
        subGroup: content?.subGroup,
        taxGroupInfo: content?.taxGroupInfo,
        priceAfterDiscount: content?.priceAfterDiscount,
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : content?.priceAfterDiscount,
        discountInfo: content?.discountInfo,
        targetFacilityInfo: content?.targetFacilityInfo,
        remarks: content?.remarks,
        sponsorshipAmount: content?.sponsorshipAmount,
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : content?.sponsorshipAmount,
        taxAmount: content?.taxAmount ? (Number(content?.taxAmount.toFixed(2))) : 0,
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : Math.round(Number(content?.taxAmount)),
        taxAfterDiscount: content?.taxAmount ? (Number(content?.taxAmount.toFixed(2))) : 0,
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : Math.round(Number(content?.taxAmount)),
        netValue: (Number(content?.netValue.toFixed(2))),
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : Math.round(Number(content?.netValue)),
        taxGroup: content?.taxGroup,
        totalAfterDiscount: (Number(content?.netValue.toFixed(2))),
        // tableItemData?.[0]?.packageCategory ===
        //   Sku_Category?.MULTI_VISIT_PACKAGE
        //   ? 0
        //   : Math.round(Number(content?.netValue)),
      };
      convertToOrder.push(ConvertToOrderFormat);
    } else {
      convertToOrder.splice(convertToOrder?.length > 1 ? idx : 0, 1);
    }
    console.log(convertToOrder, content, idx, "convertToOrder");
    setConvertToOrder([...convertToOrder]);
  };


  const onItemRemove = async (idx: any, contest: any, e: any) => {
    var objConfirm = confirm("Are you sure want to delete it....?");
    if (objConfirm) {
      tableItemData.splice(0, 1);
      setSelectedOrderItems(() => []);
      setTableItemData(() => []);
    }
  };

  const itemId = localStorage?.getItem("itemId")

  const routeFun = () => {
    window.open(`/print/depositServicePrint`)
  }

  console.log(tableItemData, "tableItemData")

  return (
    <>
      {
        tableItemData?.[0]?.packageCategory ===
          Sku_Category?.MULTI_VISIT_PACKAGE && (ApiData?.depositStatus === DepositStatus?.DEPOSITED || ApiData?.depositStatus === DepositStatus?.CONVERTED || ApiData?.depositStatus === DepositStatus?.CANCELLED) ? <div>
          <h2 className="underline text-primary-500 w-44 cursor-pointer" onClick={() => routeFun()}>
            Deposit Service Print
          </h2>
        </div> : null
      }

      <div className="flex flex-col">
        <div>
          <h1></h1>
        </div>
        {ApiData?.depositStatus === DepositStatus?.CANCELLATION_IN_PROGRESS ? (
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
                    {ApiData?.paidAmount > 0 ? null : (
                      <>
                        <th
                          colSpan={2}
                          scope="col"
                          className="px-2 py-3 text-center text-xs font-medium text-gray-600  tracking-wider"
                        >
                          Actions
                        </th>
                      </>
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
                            (ApiData?.status === MedexOrderStatus?.OPEN ||
                              ApiData?.status === MedexOrderStatus?.NEW) &&
                              ApiData?.orderType !==
                              MedexOrderType?.CORPORATE_AGREEMENT
                              ? ""
                              : (
                                ApiData?.orderType ===
                                  MedexOrderType?.CORPORATE_AGREEMENT ||
                                  ApiData?.lineItems?.filter(
                                    (items: any) =>
                                      items?.itemId === contest?.itemId &&
                                      items?.isCancelled === true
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
                          {ApiData?.orderType === MedexOrderType?.RETAIL ? (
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
                            {isFloat(contest?.unitPrice)
                              ? contest?.unitPrice
                              : contest?.unitPrice + '.00'}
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
                              DepositStatus?.CANCELLATION_IN_PROGRESS ||
                              ApiData?.depositStatus ===
                              DepositStatus?.CANCELLED ? null : (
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
                            {(isFloat(contest?.unitPrice)
                              ? (contest?.unitPrice * (tableItemData[idx]?.quantity))
                              : (contest?.unitPrice * (tableItemData[idx]?.quantity)) + '.00')
                            }
                          </td>
                          <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                            <div className=" flex">
                              {
                                contest?.taxAmount ? isFloat(contest?.taxAmount)
                                  ? contest?.taxAmount
                                  : contest?.taxAmount + '.00' : 0.00}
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
                            {console.log(
                              contest.netValue,
                              contest.taxAmount,
                              tableItemData[idx].quantity,
                              "deposit net value"
                            )}
                            {isFloat(contest?.netValue)
                              ? contest?.netValue
                              : contest?.netValue + '.00'}
                          </td>
                          {ApiData?.paidAmount > 0 ? null : (
                            <>
                              <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                                <div className="space-x-3 space-y-3">
                                  <div
                                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                    data-tip="Delete"
                                  >
                                    <a
                                      onClick={(e) =>
                                        onItemRemove(idx, contest, e)
                                      }
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-6 w-6 fill-error"
                                        viewBox="0 0 20 20"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                          clipRule="evenodd"
                                        />
                                      </svg>
                                    </a>
                                  </div>
                                </div>
                              </td>
                            </>
                          )}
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
        {console.log(ApiData?.depositStatus, " ApiData?.depositStatus")}
        {
          ApiData?.depositStatus && ApiData?.paidAmount > 0 && selectedOrderItems?.length > 0 ? (
            tableItemData?.length > 0 ? <>
              <div className="overflow-x-scroll sm:-mx-6 lg:-mx-8 overflow-y-hidden">
                <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                  <span className="pl-4">Available Service(s) : </span>
                  <div className="shadow overflow-hidden border-b border-gray-200">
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
                        {selectedOrderItems?.length > 0 ? (
                          selectedOrderItems?.map((contest: any, idx: any) => {
                            return (
                              <tr
                                key={idx}
                                className={
                                  (ApiData?.status === MedexOrderStatus?.OPEN ||
                                    ApiData?.status === MedexOrderStatus?.NEW) &&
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
                                  {contest?.group?.groupName ? contest?.group?.groupName : contest?.group?.skuGroupName}
                                </td>
                                <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                                  {contest?.subGroup?.subGroupName ? contest?.subGroup?.subGroupName : contest?.subGroup?.skuSubGroupName}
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
                                  {
                                    tableItemData?.[0].packageCategory === Sku_Category?.MULTI_VISIT_PACKAGE ? (
                                      contest?.consumedQuantity ? Number(contest?.quantity) - Number(contest?.consumedQuantity) + (contest?.cancelledQuantity ? contest?.cancelledQuantity : 0) : Number(contest?.quantity)
                                    ) : (
                                      contest?.consumedQuantity ? Number(contest?.quantity) - Number(contest?.consumedQuantity) : Number(contest?.quantity)
                                    )}
                                </td>
                                {/* {console.log(ApiData?.availableAmount, contest?.netValue, ApiData?.paidAmount, "available Amount")} */}
                                <td className="px-2 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                                  {(Number(contest?.quantity) - Number(contest?.consumedQuantity) === 0) ? 'Service(s) Used' : (
                                    (tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE && tableItemData?.[0]?.packageCategory !== Sku_Category?.MULTI_VISIT_PACKAGE) ? '---' :
                                      <input
                                        type="checkbox"
                                        disabled={(ApiData?.availableAmount < contest?.netValue || ApiData?.paidAmount === 0 || hidecancel === true) ? true : false}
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
            </> : null
          ) : null


        }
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
function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}