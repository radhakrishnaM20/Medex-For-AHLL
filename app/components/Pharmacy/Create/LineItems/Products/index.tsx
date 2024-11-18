import { useEffect, useState } from "react";
import { Button, InputNumber, Modal, Table } from "antd";

import { lineItemsFormat, roundToTwo } from "../../../../../utilities/commons";
import { AppDispatch, RootState } from "../../../../../redux/store";
import { useAppDispatch, useAppSelector } from "../../../../../redux/hooks";
import { addProductsToOrder } from "../../../../../redux/slices/pharmacyorders";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";

import "antd/dist/antd.css";

// types
type ProductDataPropType = {
  productString: any;
  openProductModal: boolean;
  setOpenProductModal: any;
  setRefChange: any;
};
const ProductData = (props: ProductDataPropType) => {
  const { productString, setRefChange, openProductModal, setOpenProductModal } =
    props;
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { products } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  // component variables
  const [quantities, setQuantities] = useState<any>({});
  const [error, setError] = useState<any>({});
  const [availableproducts, setAvailableProducts] = useState<any>([]);
  const pharmacyService = new PharmacyUsersService();

  const columns: any["columns"] = [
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
      title: "Product Code",
      dataIndex: "itemCode",
      key: "itemCode",
      fixed: "left",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "Product Name",
      dataIndex: "itemName",
      key: "itemName",
      fixed: "left",
      render: (value: any) => {
        return <div style={{ width: "200px", maxWidth: "240px" }}>{value}</div>;
      },
    },
    {
      title: "Batch No",
      dataIndex: "batchInfo",
      key: "batchInfo",
      render: (value: any, record: any) => {
        return <div style={{ width: "94px" }}>{record.batchInfo.batchNo}</div>;
      },
    },
    {
      title: "Expiry Date",
      dataIndex: "batchInfo",
      key: "batchInfo",
      render: (value: any, record: any) => {
        return (
          <div style={{ width: "94px" }}>{record.batchInfo.expiryDate}</div>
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
      title: "Quantity",
      dataIndex: "quantity",
      key: "qunatity",
      render(value: any, record: any, index: any) {
        const handleInputChange = (newValue: number) => {
          if (newValue <= record.batchInfo.availableQuantity) {
            setQuantities((prev: any) => ({
              ...prev,
              [`${record.itemCode}+${record.batchInfo.batchNo}`]: newValue,
            }));
            let errObj = JSON.parse(JSON.stringify(error));
            delete errObj[`${record.itemCode}+${record.batchInfo.batchNo}`];
            setError(errObj);
          } else {
            setQuantities((prev: any) => ({
              ...prev,
              [`${record.itemCode}+${record.batchInfo.batchNo}`]: newValue,
            }));
            setError((prev: any) => ({
              ...prev,
              [`${record.itemCode}+${record.batchInfo.batchNo}`]: true,
            }));
          }
        };
        return (
          <InputNumber
            key={index}
            onChange={(e: any) => handleInputChange(e === null ? 1 : e)}
            style={{ width: "64px" }}
            min={1}
            className={`rounded-md border-gray-200 ${
              error[`${record.itemCode}+${record.batchInfo.batchNo}`]
                ? "border-red-500"
                : ""
            }`}
            value={
              quantities[`${record.itemCode}+${record.batchInfo.batchNo}`] ||
              value
            }
          />
        );
      },
    },
    {
      title: "Unit Price",
      dataIndex: "ucp",
      key: "ucp",
      render: (value: any, record: any) => {
        return <div style={{ width: "94px" }}>{record.unitPrice}</div>;
      },
    },
    {
      title: "GST",
      dataIndex: "gst_per",
      key: "gst_per",
      render: (value: any, record: any) => {
        return <div style={{ width: "94px" }}>{record.batchInfo.gstPer}</div>;
      },
    },
    {
      title: "MRP",
      dataIndex: "mrp",
      key: "mrp",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
  ];

  // side-effects
  useEffect(() => {
    if (productString !== "" && typeof productString !== "object") {
      (async () => {
        let result = await pharmacyService.searchProductsInFacility({
          facility: "19",
          search: productString,
        });
        if (result && result.items_data) {
          let productsList = lineItemsFormat(result.items_data);
          let productQuantites: any = {};
          productsList.forEach((item: any) => {
            let existingProduct: any = products.find(
              (product: any) => product.itemCode === item.itemCode
            );
            if (existingProduct) {
              productQuantites[
                `${existingProduct.itemCode}+${existingProduct.batchInfo.batchNo}`
              ] = existingProduct.quantity;
            }
          });
          products.forEach((item: any) => {
            productQuantites[`${item.itemCode}+${item.batchInfo.batchNo}`] =
              item.quantity;
          });
          setQuantities(productQuantites);
          setAvailableProducts(productsList);
        } else {
          setAvailableProducts([]);
        }
      })();
    }
  }, [productString]);

  // clear state
  function clearData(): void {
    setAvailableProducts([]);
    setError({});
    setQuantities({});
  }

  // add/update the line items based on the user selection
  function addLineItemsToOrder(): void {
    let productPayload: any[] = [...products];
    Object.keys(quantities).forEach((item) => {
      let [code, batch] = item.split("+");
      let itemPresent: any = availableproducts.find(
        (product: any) =>
          product.itemCode === code && product.batchInfo.batchNo === batch
      );
      if (itemPresent && quantities[item] > 0) {
        let findIndex: number = productPayload.findIndex(
          (product: any) => product.itemName === itemPresent.itemName
        );
        if (findIndex === -1) {
          let obj = {
            ...itemPresent,
            quantity: quantities[item],
            netValue: roundToTwo(
              itemPresent.unitPrice * quantities[item] +
                (itemPresent.unitPrice *
                  quantities[item] *
                  Number(itemPresent.batchInfo.gstPer)) /
                  100
            ),
            taxAmount: roundToTwo(
              (itemPresent.unitPrice *
                quantities[item] *
                Number(itemPresent.batchInfo.gstPer)) /
                100
            ),
            taxAfterDiscount: roundToTwo(
              (itemPresent.unitPrice *
                quantities[item] *
                Number(itemPresent.batchInfo.gstPer)) /
                100
            ),
            totalAfterDiscount: roundToTwo(
              itemPresent.unitPrice * quantities[item] +
                (itemPresent.unitPrice *
                  quantities[item] *
                  Number(itemPresent.batchInfo.gstPer)) /
                  100
            ),
            price: roundToTwo(itemPresent.unitPrice * quantities[item]),
          };
          productPayload.push(obj);
        } else {
          productPayload[findIndex] = {
            ...productPayload[findIndex],
            quantity: quantities[item],
            netValue: roundToTwo(
              itemPresent.unitPrice * quantities[item] +
                (itemPresent.unitPrice *
                  quantities[item] *
                  Number(itemPresent.batchInfo.gstPer)) /
                  100
            ),
            taxAmount: roundToTwo(
              (Number(itemPresent.unitPrice) *
                quantities[item] *
                Number(itemPresent.batchInfo.gstPer)) /
                100
            ),
            taxAfterDiscount: roundToTwo(
              (itemPresent.unitPrice *
                quantities[item] *
                Number(itemPresent.batchInfo.gstPer)) /
                100
            ),
            totalAfterDiscount: roundToTwo(
              (itemPresent.unitPrice * quantities[item]) +
                (itemPresent.unitPrice *
                  quantities[item] *
                  Number(itemPresent.batchInfo.gstPer)) /
                  100
            ),
            price: roundToTwo(itemPresent.unitPrice * quantities[item]),
          };

          if (
            productPayload[findIndex].discountInfo?.isDiscountApplicable &&
            productPayload[findIndex].discountInfo.discountRule.length > 0
          ) {
            if (productPayload[findIndex].discountInfo.discountType === "PERCENTAGE") {
              productPayload[findIndex] = {
                ...productPayload[findIndex],
                taxAfterDiscount: roundToTwo(
                  (productPayload[findIndex].unitPrice * quantities[item] * Number(productPayload[findIndex].batchInfo.gstPer) / 100) *
                ((100 - productPayload[findIndex].discountInfo.discount) / 100)
                ),
                totalAfterDiscount: roundToTwo(
                  ((productPayload[findIndex].unitPrice * quantities[item]) +
                (productPayload[findIndex].unitPrice * quantities[item] * Number(productPayload[findIndex].batchInfo.gstPer) / 100)) *
                ((100 - productPayload[findIndex].discountInfo.discount) / 100)),
                priceAfterDiscount: roundToTwo(
                  productPayload[findIndex].unitPrice * quantities[item] +
                    (((productPayload[findIndex].unitPrice *
                      quantities[item] *
                      Number(productPayload[findIndex].batchInfo.gstPer)) /
                      100) *
                      (100 - productPayload[findIndex].discountInfo.discount)) /
                      100
                ),
              };
            } else {
              productPayload[findIndex] = {
                ...productPayload[findIndex],
                taxAfterDiscount: roundToTwo(
                  (productPayload[findIndex].unitPrice *
                    quantities[item] *
                    Number(productPayload[findIndex].batchInfo.gstPer)) /
                    100 -
                    productPayload[findIndex].discountInfo.discount
                ),
                totalAfterDiscount: roundToTwo(
                  productPayload[findIndex].unitPrice * quantities[item] +
                    (productPayload[findIndex].unitPrice *
                      quantities[item] *
                      Number(productPayload[findIndex].batchInfo.gstPer)) /
                      100 -
                    productPayload[findIndex].discountInfo.discount
                ),
                priceAfterDiscount: roundToTwo(
                  productPayload[findIndex].unitPrice * quantities[item] +
                    (productPayload[findIndex].unitPrice *
                      quantities[item] *
                      Number(productPayload[findIndex].batchInfo.gstPer)) /
                      100 -
                    productPayload[findIndex].discountInfo.discount
                ),
              };
            }
          }
        }
      }
    });
    productPayload = [...productPayload];
    setRefChange("");
    dispatch(addProductsToOrder(productPayload));
    clearData();
    setOpenProductModal(false);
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
          className={`rounded-md bg-primary-500 text-white border-primary-500 ${Object.keys(error).length > 0 ? "opacity-50" : ""}`}
          onClick={() => addLineItemsToOrder()}
          style={{ height: "36px" }}
          disabled={Object.keys(error).length > 0}
        >
          Add
        </Button>
      </div>
    );
  }

  function renderQuantity(): number {
    let count: number = 0;
    availableproducts.forEach((product: any) => {
      count += quantities[product.itemCode + "+" + product.batchInfo.batchNo]
        ? quantities[product.itemCode + "+" + product.batchInfo.batchNo]
        : 0;
    });
    return count;
  }

  function renderHeader() {
    if (availableproducts && availableproducts[0]?.itemName) {
      return (
        <div className="grid grid-cols-2 items-center w-max divide-x-2 divide-gray-500">
          <span className="pr-2">{availableproducts[0]?.itemName}</span>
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
          {availableproducts.length > 0 ? (
            <Table
              className="rounded-md"
              rowKey={(record: any) =>
                `${record.itemCode}+${record.batchInfo.batchNo}`
              }
              scroll={{ x: "max-content", y: 420 }}
              pagination={false}
              bordered
              dataSource={availableproducts}
              columns={columns}
            ></Table>
          ) : (
            <div>Search products</div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ProductData;
