import { useEffect, useState } from "react";
import _ from "lodash";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  InputNumber,
  message,
  Modal,
  Statistic,
  TableColumnsType,
} from "antd";

import DataTable from "../../../../../common/DataTable/DataTableComponent";
import {
  compareOrderInfo,
  convertIntoOrderObj,
  getTodayDate,
  lineItemsFormat,
  roundToTwo,
} from "../../../../../utilities/commons";
import PharmacyOrdersService from "../../../../../services/pharmacyOrders.service";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";
import {
  addActiveOrder,
  addCareCenterInfo,
  addProductsToOrder,
} from "../../../../../redux/slices/pharmacyorders";
import { useAppDispatch, useAppSelector } from "../../../../../redux/hooks";
import { AppDispatch, RootState, store } from "../../../../../redux/store";
import { TransactionSource } from "../../../../../models/MedexOrder";

import "antd/dist/antd.css";

// types
type ProductDataPropType = {
  productString: any;
  openProductModal: boolean;
  modalType?: string;
  openType?: string;
  setOpenProductModal: any;
  setRefChange: any;
};
const ProductData = (props: ProductDataPropType) => {
  const router: NextRouter = useRouter();
  const {
    productString,
    setRefChange,
    openProductModal,
    setOpenProductModal,
    modalType = "create",
  } = props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const {
    products,
    customerInfo,
    activeOrder,
    referredDoctor,
    careCenterInfo,
    selectedAgreement,
  } = useAppSelector((state: RootState) => state.pharmacyOrders);
  // component variables
  const [quantities, setQuantities] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>({});
  const [disableBtns, setDisableBtns] = useState<boolean>(false);
  const [availableProducts, setAvailableProducts] = useState<any>([]);
  const pharmacyService = new PharmacyUsersService();
  const pharmacyOrdersService = new PharmacyOrdersService();

  const generateId = () =>
    _.times(12, () =>
      _.sample("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789")
    ).join("");

  const columns: TableColumnsType<any> =
    modalType === "create"
      ? [
          {
            title: "S.No",
            dataIndex: "key",
            key: "key",
            fixed: "left",
            render: (value: any, record: any, index: any) => {
              return (
                <div style={{ width: "36px" }} key={index}>
                  {index + 1}
                </div>
              );
            },
          },
          {
            title: "Product Name",
            dataIndex: "itemName",
            key: "itemName",
            fixed: "left",
            render: (value: any) => {
              return (
                <div style={{ width: "200px", maxWidth: "240px" }}>{value}</div>
              );
            },
          },
          {
            title: "Batch No",
            dataIndex: "batchInfo",
            key: "batchInfo",
            render: (value: any, record: any) => {
              return (
                <div style={{ width: "94px" }}>{record.batchInfo.batchNo}</div>
              );
            },
          },
          {
            title: "Expiry Date",
            dataIndex: "batchInfo",
            key: "batchInfo",
            render: (value: any, record: any) => {
              return (
                <div style={{ width: "94px" }}>
                  {record.batchInfo.expiryDate}
                </div>
              );
            },
          },
          {
            title: "Available Quantity",
            dataIndex: "batchInfo",
            key: "batchInfo",
            render: (value: any, record: any) => {
              return (
                <div style={{ width: "94px" }}>
                  {roundToTwo(record.batchInfo.availableQuantity)}
                </div>
              );
            },
          },
          {
            title: "Quantity",
            dataIndex: "quantity",
            key: "qunatity",
            render(value: any, record: any, index: any) {
              const handleInputChange = (newValue: number) => {
                const key = `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`;
                // If invalid or non-positive
                if (!newValue || newValue <= 0 || isNaN(newValue)) {
                  setQuantities((prev: any) => ({
                    ...prev,
                    [key]: newValue || 0,
                  }));
                  setError((prev: any) => ({
                    ...prev,
                    [key]: true,
                  }));
                  setDisableBtns(true);
                }
                // If within available quantity
                else if (newValue <= record.batchInfo.availableQuantity) {
                  setQuantities((prev: any) => ({
                    ...prev,
                    [key]: roundToTwo(newValue),
                  }));

                  // Remove error for this key
                  const updatedError = { ...error };
                  delete updatedError[key];
                  setError(updatedError);
                  setDisableBtns(false);
                }
                // If exceeds available quantity
                else {
                  setQuantities((prev: any) => ({
                    ...prev,
                    [key]: newValue || 0,
                  }));
                  setError((prev: any) => ({
                    ...prev,
                    [key]: true,
                  }));
                  setDisableBtns(true);
                }
              };

              return (
                <InputNumber
                  key={index}
                  controls={false}
                  onChange={(e: any) => handleInputChange(e)}
                  style={{ width: "64px" }}
                  className={`rounded-md border-gray-200 ${
                    error[
                      `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`
                    ]
                      ? "border-red-500"
                      : ""
                  }`}
                  value={
                    quantities[
                      `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`
                    ] || value
                  }
                />
              );
            },
          },
          // {
          //   key: "packSize",
          //   dataIndex: "packSize",
          //   title: "Pkg Size",
          //   width: 100,
          //   render(value, record, index) {
          //     return <div>{value}</div>
          //   },
          // },
          // {
          //   key: "saleUOM",
          //   dataIndex: "saleUOM",
          //   title: "Sale UOM",
          //   width: 100,
          //   render(value, record, index) {
          //     return <div>{value}</div>
          //   },
          // },
          // {
          //   title: "Tax",
          //   dataIndex: "gst_per",
          //   key: "gst_per",
          //   children: [
          //     { key: "igst", dataIndex: "igst", title: "IGST(%)", width: 100, render(value, record, index) {
          //       return <Statistic value={record.batchInfo.igst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"}  />
          //     }, },
          //     { key: "cgst", dataIndex: "cgst", title: "CGST(%)", width: 100, render(value, record, index) {
          //       return <Statistic value={record.batchInfo.cgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
          //     }, },
          //     { key: "sgst", dataIndex: "sgst", title: "SGST(%)", width: 100, render(value, record, index) {
          //       return <Statistic value={record.batchInfo.sgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
          //     }, },
          //   ],
          // },
          // {
          //   key: "gst",
          //   dataIndex:"gst",
          //   title: "Total Tax (%)",
          //   width: 100,
          //   render: (value: any, record: any) => {
          //     return <Statistic value={record.batchInfo.gstPer} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
          //   },
          // },
          {
            title: "M.R.P.",
            dataIndex: "mrp",
            key: "mrp",
            render: (value: any, record: any) => {
              return (
                <Statistic
                  prefix={"₹"}
                  value={record?.batchInfo?.packMrp}
                  valueStyle={{ fontSize: "14px" }}
                  precision={2}
                />
              );
            },
          },
        ]
      : [
          {
            title: "S.No",
            dataIndex: "key",
            key: "key",
            fixed: "left",
            render: (value: any, record: any, index: any) => {
              return (
                <div style={{ width: "36px" }} key={index}>
                  {index + 1}
                </div>
              );
            },
          },
          // {
          //   title: "Product Code",
          //   dataIndex: "itemCode",
          //   key: "itemCode",
          //   fixed: "left",
          //   render: (value: any) => {
          //     return <div style={{ width: "94px" }}>{value}</div>;
          //   },
          // },
          {
            title: "Product Name",
            dataIndex: "itemName",
            key: "itemName",
            fixed: "left",
            render: (value: any) => {
              return (
                <div style={{ width: "200px", maxWidth: "240px" }}>{value}</div>
              );
            },
          },
          // {
          //   key: "hsnCode",
          //   dataIndex: "hsnCode",
          //   title: "HSN Code",
          //   width: 200,
          //   render(value, record, index) {
          //     return <div>{value.length > 0 ? value : "--"}</div>
          //   },
          // },
          {
            title: "Batch No",
            dataIndex: "batchInfo",
            key: "batchInfo",
            render: (value: any, record: any) => {
              return (
                <div style={{ width: "94px" }}>{record.batchInfo.batchNo}</div>
              );
            },
          },
          {
            title: "Expiry Date",
            dataIndex: "batchInfo",
            key: "batchInfo",
            render: (value: any, record: any) => {
              return (
                <div style={{ width: "94px" }}>
                  {record.batchInfo.expiryDate}
                </div>
              );
            },
          },
          {
            title: "Available Quantity",
            dataIndex: "batchInfo",
            key: "batchInfo",
            render: (value: any, record: any) => {
              return (
                <div style={{ width: "94px" }}>
                  {record.batchInfo.availableQuantity}
                </div>
              );
            },
          },
          {
            title: "Prescribed Quantity",
            dataIndex: "prescribedQty",
            key: "prescribedQty",
            width: 120,
            render(value, record, index) {
              return (
                <Statistic
                  value={record.batchInfo?.prescribedQuantity || 0}
                  valueStyle={{ fontSize: "14px" }}
                />
              );
            },
          },
          {
            title: "Quantity",
            dataIndex: "quantity",
            key: "qunatity",
            render(value: any, record: any, index: any) {
              const handleInputChange = (newValue: number) => {
                const key = `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`;
                // If invalid or non-positive
                if (!newValue || newValue <= 0 || isNaN(newValue)) {
                  setQuantities((prev: any) => ({
                    ...prev,
                    [key]: newValue || 0,
                  }));
                  setError((prev: any) => ({
                    ...prev,
                    [key]: true,
                  }));
                  setDisableBtns(true);
                }
                // If within available quantity
                else if (newValue <= record.batchInfo.availableQuantity) {
                  setQuantities((prev: any) => ({
                    ...prev,
                    [key]: roundToTwo(newValue),
                  }));

                  // Remove error for this key
                  const updatedError = { ...error };
                  delete updatedError[key];
                  setError(updatedError);
                  setDisableBtns(false);
                }
                // If exceeds available quantity
                else {
                  setQuantities((prev: any) => ({
                    ...prev,
                    [key]: newValue || 0,
                  }));
                  setError((prev: any) => ({
                    ...prev,
                    [key]: true,
                  }));
                  setDisableBtns(true);
                }
              };

              return (
                <InputNumber
                  key={index}
                  controls={false}
                  onChange={(e: any) => handleInputChange(e)}
                  style={{ width: "64px" }}
                  className={`rounded-md border-gray-200 ${
                    error[
                      `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`
                    ]
                      ? "border-red-500"
                      : ""
                  }`}
                  value={
                    quantities[
                      `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`
                    ] || value
                  }
                />
              );
            },
          },
          // {
          //   key: "packSize",
          //   dataIndex: "packSize",
          //   title: "Pkg Size",
          //   width: 100,
          //   render(value, record, index) {
          //     return <div>{value}</div>
          //   },
          // },
          // {
          //   key: "saleUOM",
          //   dataIndex: "saleUOM",
          //   title: "Sale UOM",
          //   width: 100,
          //   render(value, record, index) {
          //     return <div>{value}</div>
          //   },
          // },
          // {
          //   title: "Tax",
          //   dataIndex: "gst_per",
          //   key: "gst_per",
          //   children: [
          //     { key: "igst", dataIndex: "igst", title: "IGST(%)", width: 100, render(value, record, index) {
          //       return <Statistic value={record.batchInfo.igst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"}  />
          //     }, },
          //     { key: "cgst", dataIndex: "cgst", title: "CGST(%)", width: 100, render(value, record, index) {
          //       return <Statistic value={record.batchInfo.cgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
          //     }, },
          //     { key: "sgst", dataIndex: "sgst", title: "SGST(%)", width: 100, render(value, record, index) {
          //       return <Statistic value={record.batchInfo.sgst} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
          //     }, },
          //   ],
          // },
          // {
          //   key: "gst",
          //   dataIndex:"gst",
          //   title: "Total Tax (%)",
          //   width: 100,
          //   render: (value: any, record: any) => {
          //     return <Statistic value={record.batchInfo.gstPer} valueStyle={{ fontSize: "14px" }} precision={2} suffix={"%"} />
          //   },
          // },
          {
            title: "M.R.P.",
            dataIndex: "mrp",
            key: "mrp",
            render: (value: any, record: any) => {
              return (
                <Statistic
                  prefix={"₹"}
                  value={record.batchInfo?.packMrp}
                  valueStyle={{ fontSize: "14px" }}
                  precision={2}
                />
              );
            },
          },
        ];

  async function renderProductsView() {
    try {
      setLoading(true);
      if (props.openType === "create") {
        let result = await pharmacyService.searchProductsInFacility({
          facility: decodedTokenInfo.facility.facilityId,
          search: productString,
        });
        let finalProducts: any[] = [];
        let care_center_info = {
          storeName: result?.store_name || "",
          storeTin: result?.store_tin || "",
          centerTin: result?.care_center_tin || "",
          DLNo: result?.drug_license || "",
        };

        dispatch(addCareCenterInfo(care_center_info));
        let productsList = lineItemsFormat(result.items_data);
        let productQuantites: any = {};
        for (const productItem of productsList) {
          let item: any = { ...productItem };
          let getAvailableQty: any =
            await pharmacyService.getAvailableQtyForABatchInItem({
              item_id: item.itemId,
              mrp: item.batchInfo.mrp,
              unit_cost: item.batchInfo.unitCost,
              expiry_date: item.batchInfo.expiryDate,
              care_center_id: decodedTokenInfo.facility.facilityId,
              batch_no: item.batchInfo.batchNo,
              gst_per: item.batchInfo.gstPer,
              cgst: item.batchInfo.cgst,
              sgst: item.batchInfo.sgst,
              igst: item.batchInfo.igst,
            });
          let existingProduct: any = products.find(
            (product: any) =>
              product.itemCode === item.itemCode &&
              product.batchInfo.batchNo === item.batchInfo.batchNo &&
              product.batchInfo.expiryDate === item.batchInfo.expiryDate &&
              item.batchInfo.unitCost === product.batchInfo.unitCost &&
              item.batchInfo.mrp === product.batchInfo.mrp
          );
          if (existingProduct) {
            productQuantites[
              `${existingProduct.itemCode}+${existingProduct.batchInfo.batchNo}+${existingProduct.batchInfo.expiryDate}+${existingProduct.batchInfo.unitCost}+${existingProduct.batchInfo.mrp}`
            ] = existingProduct.quantity;
            item = {
              ...item,
              batchInfo: {
                ...item.batchInfo,
                availableQuantity:
                  (getAvailableQty === undefined ? 0 : getAvailableQty) +
                  existingProduct.quantity,
              },
            };
          } else {
            if (getAvailableQty && getAvailableQty > 0) {
              item = {
                ...item,
                batchInfo: {
                  ...item.batchInfo,
                  availableQuantity:
                    (getAvailableQty === undefined ? 0 : getAvailableQty) +
                    item.quantity,
                },
              };
            }
          }
          finalProducts.push(item);
        }
        finalProducts = finalProducts.filter(
          (item: any) => item.batchInfo.availableQuantity
        );
        products.forEach((item: any) => {
          productQuantites[
            `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`
          ] = item.quantity;
        });
        setQuantities(productQuantites);
        setAvailableProducts(finalProducts);
      } else {
        let finalProducts = [];
        let care_center_info = {
          storeName: activeOrder?.careCenterInfo?.storeName || "",
          storeTin: activeOrder?.careCenterInfo?.storeTin || "",
          centerTin: activeOrder?.careCenterInfo?.centerTin || "",
          DLNo: activeOrder?.careCenterInfo?.DLNo || "",
        };
        dispatch(addCareCenterInfo(care_center_info));
        let productsList = [...activeOrder?.lineItems].filter((record: any) => `${record.itemCode}-${record.batchInfo.batchNo}-${record.batchInfo.expiryDate}-${record.batchInfo.unitCost}-${record.batchInfo.mrp}` === productString);
        let productQuantites: any = {};
        for (const productItem of productsList) {
          let item: any = { ...productItem };
          let getAvailableQty: any = await pharmacyService.getAvailableQtyForABatchInItem({
              item_id: item.itemId,
              mrp: item.batchInfo.mrp,
              unit_cost: item.batchInfo.unitCost,
              expiry_date: item.batchInfo.expiryDate,
              care_center_id: decodedTokenInfo.facility.facilityId,
              batch_no: item.batchInfo.batchNo,
              gst_per: item.batchInfo.gstPer,
              cgst: item.batchInfo.cgst,
              sgst: item.batchInfo.sgst,
              igst: item.batchInfo.igst,
            });
          let existingProduct: any = products.find(
            (product: any) =>
              product.itemCode === item.itemCode &&
              product.batchInfo.batchNo === item.batchInfo.batchNo &&
              product.batchInfo.expiryDate === item.batchInfo.expiryDate &&
              item.batchInfo.unitCost === product.batchInfo.unitCost &&
              item.batchInfo.mrp === product.batchInfo.mrp
          );
          if (existingProduct) {
            productQuantites[
              `${existingProduct.itemCode}+${existingProduct.batchInfo.batchNo}+${existingProduct.batchInfo.expiryDate}+${existingProduct.batchInfo.unitCost}+${existingProduct.batchInfo.mrp}`
            ] = existingProduct.quantity;
            item = {
              ...item,
              batchInfo: {
                ...item.batchInfo,
                availableQuantity:
                  (getAvailableQty === undefined ? 0 : getAvailableQty) +
                  existingProduct.quantity,
              },
            };
          } else {
            if (getAvailableQty && getAvailableQty > 0) {
              item = {
                ...item,
                batchInfo: {
                  ...item.batchInfo,
                  availableQuantity:
                    (getAvailableQty === undefined ? 0 : getAvailableQty) +
                    item.quantity,
                },
              };
            }
          }
          finalProducts.push(item);
        }
        finalProducts = finalProducts.filter(
          (item: any) => item.batchInfo.availableQuantity
        );
        products.forEach((item: any) => {
          productQuantites[
            `${item.itemCode}+${item.batchInfo.batchNo}+${item.batchInfo.expiryDate}+${item.batchInfo.unitCost}+${item.batchInfo.mrp}`
          ] = item.quantity;
        });
        setQuantities(productQuantites);
        setAvailableProducts(finalProducts);
      }
    } catch (error: any) {
      console.error(error);
      return error;
    } finally {
      setLoading(false);
    }
  }

  // side-effects
  useEffect(() => {
    if (productString !== "" && typeof productString !== "object") {
      renderProductsView();
    } else {
      if (Array.isArray(productString)) {
        setAvailableProducts(productString);
      }
    }
  }, [productString]);

  // clear state
  function clearData(): void {
    setAvailableProducts([]);
    setError({});
    setDisableBtns(false);
    setQuantities({});
  }

  async function consumeOrReturnQtysForItem(
    type: string,
    item: any,
    quantity: number,
    orderRefId?: string
  ): Promise<any> {
    try {
      let lineItem: any = { ...item };
      switch (type) {
        case "consume": {
          let consumePayload: any = {
            item_id: lineItem.itemId,
            quantity: quantity,
            mrp: lineItem.batchInfo.mrp,
            unit_cost: lineItem.batchInfo.unitCost,
            expiry_date: lineItem.batchInfo.expiryDate,
            care_center_id: decodedTokenInfo.facility.facilityId,
            batch_no: lineItem.batchInfo.batchNo,
            gst_per: lineItem.batchInfo.gstPer,
            cgst: lineItem.batchInfo.cgst,
            sgst: lineItem.batchInfo.sgst,
            igst: lineItem.batchInfo.igst,
            patient_name: customerInfo.appUserInfo.fullName,
            patient_mobile: customerInfo.appUserInfo.mobileNumber,
            order_id: orderRefId,
            bill_date: getTodayDate(),
          };
          let result: any = await pharmacyService.consumeQtyForItem(
            consumePayload
          );
          console.log(`consumed-${quantity}`);
          return result;
        }
        case "return": {
          let returnPayload: any = {
            return_qty: quantity,
            care_center_id: decodedTokenInfo.facility.facilityId,
            return_bill_number: null,
            item_id: lineItem.itemId,
            order_id: activeOrder.orderRefId,
            remarks: "return quantity",
            gst_per: lineItem.batchInfo.gstPer,
            cgst: lineItem.batchInfo.cgst,
            sgst: lineItem.batchInfo.sgst,
            igst: lineItem.batchInfo.igst,
            mrp: lineItem.batchInfo.mrp,
            unit_cost: lineItem.batchInfo.unitCost,
            expiry_date: lineItem.batchInfo.expiryDate,
            batch_no: lineItem.batchInfo.batchNo,
          };

          let resultVal: any = await pharmacyService.returnQtyForItem(
            returnPayload
          );
          console.log(`returned-${quantity}`);
          return resultVal;
        }
        default:
          return true;
      }
    } catch (error: any) {
      console.error(error);
      return false;
      // throw new Error(error.message);
    }
  }

  // Utility function to calculate pricing details
  const calculatePricingDetails = (
    unitPrice: number,
    quantity: number,
    gstPer: number,
    cgst: number,
    sgst: number,
    discountInfo?: { discount: number; discountType: string }
  ) => {
    const totalPrice = unitPrice * quantity;
    const taxAmount = (totalPrice * gstPer) / (gstPer + 100);
    const cgstTaxAmount = (totalPrice * cgst) / (cgst + 100);
    const sgstTaxAmount = (totalPrice * sgst) / (sgst + 100);

    const totalBeforeDiscount = unitPrice * quantity;
    let priceAfterDiscount = unitPrice * quantity;
    let taxAfterDiscount = taxAmount;
    let cgstAfterDiscount = cgstTaxAmount;
    let sgstAfterDiscount = sgstTaxAmount;
    let totalAfterDiscount = totalBeforeDiscount;
    if (discountInfo && discountInfo?.discount > 0) {
      const discountMultiplier = (100 - discountInfo.discount) / 100;
      priceAfterDiscount -= (priceAfterDiscount * discountInfo.discount) / 100;
      taxAfterDiscount *= discountMultiplier;
      cgstAfterDiscount *= discountMultiplier;
      sgstAfterDiscount *= discountMultiplier;
      totalAfterDiscount *= discountMultiplier;
    }

    return {
      price: roundToTwo(unitPrice * quantity - taxAmount),
      netValue: roundToTwo(totalBeforeDiscount),
      taxAmount: roundToTwo(taxAmount),
      cgstAmount: roundToTwo(cgstTaxAmount),
      sgstAmount: roundToTwo(sgstTaxAmount),
      taxAfterDiscount: roundToTwo(taxAfterDiscount),
      taxAmounts: [
        { type: "CGST", amount: roundToTwo(cgstAfterDiscount) },
        { type: "SGST", amount: roundToTwo(sgstAfterDiscount) },
      ],
      cgstAfterDiscount: roundToTwo(cgstAfterDiscount),
      sgstAfterDiscount: roundToTwo(sgstAfterDiscount),
      totalAfterDiscount: roundToTwo(totalAfterDiscount),
      priceAfterDiscount: roundToTwo(priceAfterDiscount),
    };
  };

  // Refactored async function to add/update line items in the order
  async function addLineItemsToOrder(): Promise<void> {
    setDisableBtns(true);
    try {
      if (activeOrder.orderId) {
        await compareOrderInfo(activeOrder);
      }
      let productPayload: any[] = [...store.getState().pharmacyOrders.products];
      const orderRefId: string =
        activeOrder && activeOrder?.orderRefId
          ? activeOrder?.orderRefId
          : generateId();
      if (quantities && Object.keys(quantities).length > 0) {
        const consumePromises = Object.keys(quantities).map(async (item) => {
          const [code, batch, expiryDate, unitCost, mrp] = item.split("+");
          const itemPresent: any =
            availableProducts.find(
              (product: any) =>
                product.itemCode === code &&
                product.batchInfo?.batchNo === batch &&
                product.batchInfo.expiryDate === expiryDate &&
                product.batchInfo.unitCost === parseFloat(unitCost) &&
                product.batchInfo.mrp === parseFloat(mrp)
            ) || null;
          if (itemPresent && quantities[item] > 0) {
            const findIndex = productPayload.findIndex(
              (product: any) =>
                product.itemCode === itemPresent.itemCode &&
                product.batchInfo.batchNo === itemPresent.batchInfo.batchNo &&
                product.batchInfo.expiryDate === expiryDate &&
                product.batchInfo.unitCost === parseFloat(unitCost) &&
                product.batchInfo.mrp === parseFloat(mrp)
            );
            // Calculate pricing details
            const pricingDetails = calculatePricingDetails(
              itemPresent.batchInfo.packMrp,
              quantities[item],
              Number(itemPresent.batchInfo?.gstPer),
              Number(itemPresent.batchInfo?.cgst),
              Number(itemPresent.batchInfo?.sgst),
              itemPresent.discountInfo
            );
            // If item not found in productPayload, try to consume and add
            if (findIndex === -1) {
              let newItem = {
                ...itemPresent,
                quantity: quantities[item],
                ...pricingDetails,
              };
              const consume = await consumeOrReturnQtysForItem(
                "consume",
                newItem,
                newItem.quantity,
                orderRefId
              );
              if (consume) {
                newItem = {
                  ...newItem,
                  batchInfo: {
                    ...newItem.batchInfo,
                  },
                };
                productPayload.push(newItem);
              } else {
                message.error(
                  `Error while consuming item quantity for item: ${item}`,
                  2
                );
              }
            } else {
              let success = true;
              const quantityToCheck: number = roundToTwo(
                productPayload[findIndex].quantity - quantities[item]
              );
              if (quantityToCheck > 0) {
                const returnItem = await consumeOrReturnQtysForItem(
                  "return",
                  productPayload[findIndex],
                  quantityToCheck
                );
                if (!returnItem) {
                  message.error(
                    `Error while returning item quantity - ${quantityToCheck}`,
                    2
                  );
                  success = false;
                }
              } else if (quantityToCheck < 0) {
                const consumeRemaining = await consumeOrReturnQtysForItem(
                  "consume",
                  productPayload[findIndex],
                  Math.abs(quantityToCheck),
                  orderRefId
                );
                if (!consumeRemaining) {
                  message.error(
                    `Error while consuming additional quantity - ${Math.abs(
                      quantityToCheck
                    )}`,
                    2
                  );
                  success = false;
                }
              }

              if (success) {
                productPayload[findIndex] = {
                  ...productPayload[findIndex],
                  quantity: quantities[item],
                  batchInfo: {
                    ...productPayload[findIndex].batchInfo,
                  },
                  ...pricingDetails,
                };

                const discountInfo = productPayload[findIndex]?.discountInfo;
                if (
                  discountInfo?.isDiscountApplicable &&
                  discountInfo.discountRule?.length > 0
                ) {
                  const discountDetails = calculatePricingDetails(
                    productPayload[findIndex].batchInfo.packMrp,
                    quantities[item],
                    Number(productPayload[findIndex].batchInfo?.gstPer),
                    Number(productPayload[findIndex].batchInfo?.cgst),
                    Number(productPayload[findIndex].batchInfo?.sgst),
                    discountInfo
                  );
                  productPayload[findIndex] = {
                    ...productPayload[findIndex],
                    ...discountDetails,
                  };
                }
              } else {
                // remove failed item from payload
                productPayload.splice(findIndex, 1);
              }
            }
          }
        });

        // Wait for all async operations to complete
        await Promise.all(consumePromises);

        // After all operations, update the state
        let products = [...productPayload]; // Create a new reference to avoid direct mutation
        let payload: any = {
          clientId: decodedTokenInfo.azp,
          facilityInfo: decodedTokenInfo.facility,
          transactionSource: TransactionSource.PHARMACY,
          orderRefId: orderRefId,
          lineItems: products,
          successCallback: "",
          failureCallback: "",
          webhookUrl: pharmacyOrdersService.successCallback(),
          customerInfo: {
            medexUID: customerInfo?.medexUID || "",
            appUserId: customerInfo?.appUserId || customerInfo?.phUserId,
            appUserDisplayId: customerInfo?.appUserDisplayId || "",
            fullName: customerInfo?.appUserInfo?.fullName || "",
            dobInEpoch: customerInfo?.appUserInfo?.dobInEpoch || 0,
            gender: customerInfo?.appUserInfo?.gender || "",
            email: customerInfo?.appUserInfo?.email || "",
            phone: customerInfo?.appUserInfo?.mobileNumber,
            address: customerInfo?.appUserInfo?.temporaryAddress?.address || "",
            appUserInfo: { ...customerInfo.appUserInfo },
          },
          employerInfo: { ...customerInfo?.employerInfo },
          checkoutAmount: generateTotal(),
          checkoutStatus: "Initiated",
          isAllowPartialPayment: true,
          totalDiscountAmount: 0,
          totalGSTAmount: productPayload.reduce(
            (acc: any, item: any) => acc + Number(item.taxAmount),
            0
          ),
        };
        if (selectedAgreement && Object.keys(selectedAgreement).length > 0) {
          payload = {
            ...payload,
            agreementInfo: selectedAgreement,
            orderType: "pharmacy-sponsor",
          };
        }
        if (activeOrder && activeOrder?.orderId?.length > 0) {
          payload = {
            ...payload,
            ...activeOrder,
            lineItems: [...productPayload],
          };
        }

        let resultForOrder: any = await convertIntoOrderObj(
          payload,
          referredDoctor,
          careCenterInfo
        );
        let result = await pharmacyOrdersService.createOrder(resultForOrder);
        let orderResult: any = await pharmacyOrdersService.getOrders({
          orderId: result.orderId,
        });
        dispatch(addActiveOrder(orderResult));
        if (modalType === "lead") {
          let updateLeadInfo: any = await pharmacyOrdersService.updateEMRLead({
            orderId: result.orderId,
            leadId: activeOrder.leadId,
          });
        }
        // Reset UI and state
        setRefChange("");
        clearData();
        dispatch(addProductsToOrder(productPayload));
        setOpenProductModal(false);
        if (!router.query.orderId) {
          dispatch(addActiveOrder({}));
          router.push(`/pharmacy/orders/create?orderId=${result.orderId}`);
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error(`An error occurred: ${error.message}`, 2);
      if (error.message === "Invalid Operation.") {
        setTimeout(() => {
          router.reload();
        }, 500);
      }
    }
  }

  function generateTotal(): number {
    let count = 0;
    products.forEach((product: any) => {
      count += product.totalAfterDiscount;
    });
    return roundToTwo(Number(count));
  }

  // render custom footer component
  function renderFooter() {
    return (
      <div className="w-full justify-end border-gray-200 pt-2 flex gap-2">
        <Button
          onClick={() => {
            clearData();
            setRefChange("");
            setOpenProductModal(false);
          }}
          className="rounded-md shadow-md border-none bg-white text-gray-900"
          style={{ height: "36px" }}
        >
          Cancel
        </Button>
        <Button
          className={`rounded-md bg-primary-500 text-white border-primary-500 ${
            disableBtns ? "opacity-50" : ""
          }`}
          onClick={() => addLineItemsToOrder()}
          style={{ height: "36px" }}
          disabled={disableBtns}
        >
          Add
        </Button>
      </div>
    );
  }

  function renderQuantity(): number {
    let count: number = 0;
    availableProducts.forEach((product: any) => {
      count += quantities[
        product.itemCode +
          "+" +
          product.batchInfo.batchNo +
          "+" +
          product.batchInfo.expiryDate +
          "+" +
          product.batchInfo.unitCost +
          "+" +
          product.batchInfo.mrp
      ]
        ? quantities[
            product.itemCode +
              "+" +
              product.batchInfo.batchNo +
              "+" +
              product.batchInfo.expiryDate +
              "+" +
              product.batchInfo.unitCost +
              "+" +
              product.batchInfo.mrp
          ]
        : 0;
    });
    return roundToTwo(count);
  }

  function renderHeader() {
    if (modalType === "lead") {
      return (
        <div className="grid grid-cols-2 items-center w-max divide-x-2 divide-gray-500">
          <span className="pr-2">Prescription Items</span>
          {/* <span className="pl-2">Quantity - {renderQuantity()}</span> */}
        </div>
      );
    }

    if (availableProducts[0]?.itemName) {
      return (
        <div className="grid grid-cols-2 items-center w-max divide-x-2 divide-gray-500">
          <span className="pr-2">{availableProducts[0]?.itemName}</span>
          <span className="pl-2">Quantity - {renderQuantity()}</span>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 items-center w-max divide-x-2 divide-gray-500">
        <span className="pr-2">{productString}</span>
        <span className="pl-2">Quantity - {renderQuantity()}</span>
      </div>
    );
  }

  return (
    <Modal
      title={renderHeader()}
      keyboard={true}
      open={openProductModal}
      onCancel={() => {
        clearData();
        setRefChange("");
        setOpenProductModal(false);
      }}
      className="w-4/5"
      footer={renderFooter()}
    >
      <div className="">
        <div className="" style={{ height: "480px" }}>
          <DataTable
            id="lineItems"
            className="rounded-md"
            rowKey={(record: any) =>
              `${record.itemCode}+${record.batchInfo.batchNo}+${record.batchInfo.expiryDate}+${record.batchInfo.unitCost}+${record.batchInfo.mrp}`
            }
            emptyText="No Items Found"
            loading={loading}
            scrollY={420}
            dataSource={availableProducts}
            columns={columns}
          />
        </div>
      </div>
    </Modal>
  );
};

export default ProductData;
