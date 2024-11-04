import { useEffect, useState } from "react";
import { Button, ConfigProvider, Empty, Table, Tooltip } from "antd";
import { PencilOutline } from "heroicons-react";
import { XIcon } from "@heroicons/react/outline";

import ProductData from "./Products";
import Rupee from "../../../../public/images/rupee.svg";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState } from "../../../../redux/store";
import { addProductsToOrder } from "../../../../redux/slices/pharmacyorders";
import InfiniteScrollAutoComplete from "./InfiniteScrollProducts";
import ApplyDiscountOnOrder from "../Discount";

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
    { title: "Unit Price", dataIndex: "ucp", key: "ucp" },
    { title: "Tax Percent", dataIndex: "gst_per", key: "gst_per", render:(value: any) => {return (<div className="w-16">{value} %</div>)} },
    { title: "MRP", dataIndex: "mrp", key: "mrp", render: (value: any) => { return (<div>{Number(value).toFixed(2)}</div>) } },
    { title: "Total", dataIndex: "total", key: "total", render: (value: any, record: any) => { return (<div>{Number(record.mrp * record.quantity).toFixed(2)}</div>) } },
    {
      title: "Actions",
      dataIndex: "",
      key: "",
      render(value: any, record: any, index: any) {

        function clearProduct(record: any) {
          let filterProds = products.filter(
            (item: any) =>
              !(
                item.item_code === record.item_code &&
                item.batch_no === record.batch_no
              )
          );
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
      setProducts(products);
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
    productsAvailable.forEach((product: any) => {
      count += (product.quantity * product.mrp)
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
