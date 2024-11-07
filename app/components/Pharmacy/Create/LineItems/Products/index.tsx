import { useEffect, useState } from "react";
import { Button, InputNumber, Modal, Table } from "antd";

import { AppDispatch, RootState } from "../../../../../redux/store";
import { useAppDispatch, useAppSelector } from "../../../../../redux/hooks";
import { addProductsToOrder } from "../../../../../redux/slices/pharmacyorders";
import PharmacyUsersService from "../../../../../services/pharmacyUsers.service";

import "antd/dist/antd.css";

// types
type ProductDataPropType = {
  productString: any;
  type: string;
  openProductModal: boolean;
  setOpenProductModal: any;
  setRefChange: any;
};
const ProductData = (props: ProductDataPropType) => {
  const { setRefChange, openProductModal, setOpenProductModal } = props;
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
      key: "item_code",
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
      dataIndex: "item_code",
      key: "item_code",
      fixed: "left",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "Product Name",
      dataIndex: "item_name",
      key: "item_name",
      fixed: "left",
      render: (value: any) => {
        return <div style={{ width: "200px", maxWidth: "240px" }}>{value}</div>;
      },
    },
    {
      title: "Batch No",
      dataIndex: "batch_no",
      key: "batch_no",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "Expiry Date",
      dataIndex: "expiry_date",
      key: "expiry_date",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "Available Quantity",
      dataIndex: "available_quantity",
      key: "available_quantity",
      render: (value: any) => {
        return <div style={{ width: "64px" }}>{value}</div>;
      },
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "qunatity",
      render(value: any, record: any, index: any) {
        const handleInputChange = (newValue: number) => {
          if (newValue <= record.available_quantity) {
            setQuantities((prev: any) => ({
              ...prev,
              [`${record.item_code}+${record.batch_no}`]: newValue,
            }));
            let errObj = JSON.parse(JSON.stringify(error));
            delete errObj[`${record.item_code}+${record.batch_no}`];
            setError(errObj);
          } else {
            setQuantities((prev: any) => ({
              ...prev,
              [`${record.item_code}+${record.batch_no}`]: newValue,
            }));
            setError((prev: any) => ({
              ...prev,
              [`${record.item_code}+${record.batch_no}`]: true,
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
              error[`${record.item_code}+${record.batch_no}`]
                ? "border-red-500"
                : ""
            }`}
            value={
              quantities[`${record.item_code}+${record.batch_no}`] || value
            }
          />
        );
      },
    },
    {
      title: "Unit Price",
      dataIndex: "ucp",
      key: "ucp",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
      },
    },
    {
      title: "GST",
      dataIndex: "gst_per",
      key: "gst_per",
      render: (value: any) => {
        return <div style={{ width: "94px" }}>{value}</div>;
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
    if (props.productString) {
      (async () => {
        let type = typeof props.productString === "object" ? "batch" : "text";
        let result = await pharmacyService.searchProductsInFacility({
          facility: "1",
          search: props.productString,
          type: type,
        });
        if (result && result.items_data) {
          let productsList = result.items_data;
          let productQuantites: any = {};
          productsList.forEach((item: any) => {
            let existingProducts = products.find(
              (product: any) => product.item_code === item.item_code
            );
            if (existingProducts) {
              existingProducts.batch_quantity.forEach((item: any) => {
                productQuantites[
                  `${existingProducts.item_code}+${item.batch_no}`
                ] = item.quantity;
              });
            }
          });
          products.forEach((item: any) => {
            item.batch_quantity.forEach((child: any) => {
              productQuantites[`${item.item_code}+${child.batch_no}`] =
                child.quantity;
            });
          });
          setQuantities(productQuantites);
          setAvailableProducts(result.items_data);
        } else {
          setAvailableProducts([]);
        }
      })();
    }
  }, [props.productString]);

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
      let itemPresent: any = availableproducts.find((product: any) => product.item_code === code && product.batch_no === batch);
      if (itemPresent && quantities[item] > 0) {
        let findIndex: number = productPayload.findIndex((product: any) => product.item_name === itemPresent.item_name);
        if (findIndex === -1) {
          let obj: any = {
            item_name: itemPresent.item_name,
            item_code: itemPresent.item_code,
            quantity: quantities[item],
            batch_quantity: [],
          };
          obj["batch_quantity"].push({
            quantity: quantities[item],
            batch_no: batch,
            gst_per: itemPresent.gst_per,
            expiry_date: itemPresent.expiry_date,
            ucp: itemPresent.ucp,
            mrp: itemPresent.mrp,
          });
          productPayload.push(obj);
        } else {
          let batchIndex = productPayload[findIndex].batch_quantity.findIndex(
            (item: any) => item.batch_no === batch
          );
          if (batchIndex === -1) {
            productPayload[findIndex] = {
              ...productPayload[findIndex],
              quantity: productPayload[findIndex].quantity + quantities[item],
              batch_quantity: [
                ...productPayload[findIndex].batch_quantity,
                { quantity: quantities[item], batch_no: batch, ucp: itemPresent.ucp,
                  mrp: itemPresent.mrp, gst_per: itemPresent.gst_per, expiry_date: itemPresent.expiry_date },
              ],
            };
          } else {
            productPayload[findIndex] = {
              ...productPayload[findIndex],
              batch_quantity: productPayload[findIndex].batch_quantity.map(
                (batch_one: any) => {
                  if (batch_one.batch_no === batch) {
                    return { quantity: quantities[item], batch_no: batch, ucp: itemPresent.ucp,
                      mrp: itemPresent.mrp, gst_per: itemPresent.gst_per, expiry_date: itemPresent.expiry_date };
                  }
                  return batch_one; // Return the unchanged item for other batches
                }
              ),
            };
            productPayload[findIndex] = { ...productPayload[findIndex], quantity: productPayload[findIndex].batch_quantity.reduce((acc: any, item: any) => acc + item.quantity, 0)};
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
        >
          Cancel
        </Button>
        <Button onClick={() => addLineItemsToOrder()} disabled={Object.keys(error).length > 0}>
          Add
        </Button>
      </div>
    );
  }
  
  function renderQuantity(): number {
    let count: number = 0;
    availableproducts.forEach((product: any) => {
      count += quantities[product.item_code + "+" + product.batch_no] ? quantities[product.item_code + "+" + product.batch_no] : 0;
    });
    return count;
  };

  function renderHeader() {

    return (
      <div className="grid grid-cols-2 items-center w-max divide-x-2 divide-gray-500">
        <span className="pr-2">{props.productString}</span>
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
