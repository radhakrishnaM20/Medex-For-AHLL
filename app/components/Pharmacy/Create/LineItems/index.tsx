import { useEffect, useState } from "react";
import { Button, ConfigProvider, Empty, Table, Tooltip } from "antd";
import { PencilOutline } from "heroicons-react";
import { XIcon } from "@heroicons/react/outline";

import { addProductsToOrder } from "../../../../redux/slices/pharmacyorders";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { convertBatchesToProducts } from "../../../../utilities/commons";
import InfiniteScrollAutoComplete from "./InfiniteScrollProducts";
import { AppDispatch, RootState } from "../../../../redux/store";
import Rupee from "../../../../public/images/rupee.svg";
import ApplyDiscountOnOrder from "../Discount";
import ProductData from "./Products";

import "antd/dist/antd.css";

const LineItemsComponent = () => {
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { customerInfo, products } = useAppSelector((state: RootState) => state.pharmacyOrders);
  // component variables
  const [openProductSearchModal, setOpenProductSearchModal] = useState<boolean>(false);
  const [productsAvailable, setProducts] = useState<any[]>([]);
  const [checkoutBtn, setCheckOutBtn] = useState<boolean>(false);
  const [editProduct, setEditProduct] = useState<any>({});

  const columns: any["columns"] = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      fixed: "left",
      render(value: any, record: any, index: any) {
        return <div className="w-4" key={index}>{index + 1}</div>;
      },
    },
    {
      title: "Item Name",
      dataIndex: "item_name",
      key: "item_name",
      fixed: "left",
      render(value: any, record: any, index: any) {
        return <div style={{ width: "200px" }}>{value}</div>
      }
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
      render(value: any, record: any, index: any) {
        return <div className="w-20">{value}</div>;
      },
    },
    { title: "Batch No", dataIndex: "batch_no", key: "batch_no", render: (value: any, record: any) => { return (<div className="w-16">{value}</div>) } },
    { title: "MRP", dataIndex: "mrp", key: "mrp", render: (value: any, record: any) => { return (<div className="w-16">{value}</div>) } },
    { title: "Tax Amount", dataIndex: "tax", key: "tax", render:(value: any, record: any) => {return (<div className="w-16">{value}</div>)} },
    { title: "Total", dataIndex: "total", key: "total", render: (value: any, record: any) => { return (<div>{value}</div>) } },
    {
      title: "Actions",
      dataIndex: "",
      key: "",
      render(value: any, record: any, index: any) {

        function clearProduct(record: any) {

          let filterProds = products.filter((item: any) => {
            // Find the index of the batch that matches the `batch_no`
            let batchIndex = item.batch_quantity.findIndex((batch: any) => record.batch_no === batch.batch_no);
          
            if (batchIndex === -1) {
              // If the batch isn't found, keep the product
              return true;
            } else if (item.batch_quantity.length === 1) {
              // If there is only one batch and it matches, remove the entire product
              return false;
            } else {
              // If there are multiple batches, remove only the matching batch
              item.batch_quantity = [
                ...item.batch_quantity.slice(0, batchIndex),
                ...item.batch_quantity.slice(batchIndex + 1)
              ];
              return true;
            }
          });          
          dispatch(addProductsToOrder(filterProds));
        }

        return (
          <div className="flex gap-1 items-center">
            <Tooltip title="Edit Item" placement="bottom">
            <Button
              onClick={() => {setEditProduct(record.item_name); setOpenProductSearchModal(true)}}
              type="link"
              icon={<PencilOutline color="#000" width={20} height={20} />}
            ></Button>
            </Tooltip>
            <Tooltip placement="bottom" title="Remove Item">
            <Button
              onClick={() => clearProduct(record)}
              type="link"
              icon={<XIcon color="#ef4444" width={20} height={20} />}
            ></Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];
  
  // side-effects
  useEffect(() => {
    if (products) {
      let result: any = convertBatchesToProducts(products);
      
      setProducts(result);
    }
  }, [products]);

  const renderEmpty = (componentName: any) => {
    if (componentName === "Table.filter") {
      return (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No Filter(Custom)"
        />
      );
    }
  };

  function generateTotal() {
    let count = 0;
    productsAvailable?.forEach((product: any) => {
      product.batch_quantity.forEach((item: any) => {
        let taxAmt: number = Number(item.ucp) * (Number(item.gst_per) / 100) * item.quantity;
        count += (taxAmt + (Number(item.ucp) * item.quantity));
      })
    });
    return Number(count).toFixed(2);
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex w-full px-4 pt-4">
          <InfiniteScrollAutoComplete disabled={Object.keys(customerInfo).length === 0} />
        </div>
        <ConfigProvider renderEmpty={renderEmpty}>
          <Table
            scroll={{ x: "max-content", y: 240 }}
            dataSource={productsAvailable}
            locale={{
              emptyText: (
                <Empty
                  className="h-max flex flex-col justify-center items-center"
                  description="No Data Found"
                ></Empty>
              ),
            }}
            className="rounded-none"
            pagination={false}
            columns={columns}
          ></Table>
        </ConfigProvider>
        <div className="flex flex-col items-end justify-center gap-4 mr-4 mb-4">
          {
            products.length > 0 && 
            <ApplyDiscountOnOrder lineItems={products} setCheckOutBtn={setCheckOutBtn} />
          }
          <div className="flex justify-center items-center gap-2 text-2xl font-light">
            <span>Total: </span>
            <span className="flex items-center">
              <Rupee width={20} height={20} />
              {generateTotal()}
            </span>
          </div>
        </div>
      </div>
      <ProductData
        productString={editProduct}
        type={"edit"}
        openProductModal={openProductSearchModal}
        setOpenProductModal={setOpenProductSearchModal}
        setRefChange={setEditProduct}
      />
    </>
  );
};

export default LineItemsComponent;
