import { useEffect, useState } from "react";
import {
  Button,
  Col,
  ConfigProvider,
  Empty,
  Row,
  Statistic,
  Table,
  TableColumnsType,
  Tooltip,
} from "antd";
import { XIcon, PencilIcon } from "@heroicons/react/outline";

import { addProductsToOrder } from "../../../../redux/slices/pharmacyorders";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import InfiniteScrollAutoComplete from "./InfiniteScrollProducts";
import { AppDispatch, RootState } from "../../../../redux/store";
import Rupee from "../../../../public/images/rupee.svg";
import ApplyDiscountOnOrder from "../Discount";
import ProductData from "./Products";

import "antd/dist/antd.css";

const LineItemsComponent = () => {
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { customerInfo, products } = useAppSelector(
    (state: RootState) => state.pharmacyOrders
  );
  // component variables
  const [openProductSearchModal, setOpenProductSearchModal] =
    useState<boolean>(false);
  const [productsAvailable, setProducts] = useState<any[]>([]);
  const [checkoutBtn, setCheckOutBtn] = useState<boolean>(false);
  const [editProduct, setEditProduct] = useState<any>({});

  const columns: TableColumnsType<any> = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      fixed: "left",
      render(value: any, record: any, index: any) {
        return (
          <div className="w-12" key={index}>
            {index + 1}
          </div>
        );
      },
    },
    {
      title: "Item Name",
      dataIndex: "itemName",
      key: "itemName",
      fixed: "left",
      render(value: any, record: any, index: any) {
        return <div style={{ width: "200px" }}>{value}</div>;
      },
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
      render(value: any, record: any, index: any) {
        return <div className="w-20">{value}</div>;
      },
    },
    {
      title: "Batch No",
      dataIndex: "batchInfo",
      key: "batchInfo",
      render: (value: any, record: any) => {
        return <div className="w-16">{record.batchInfo.batchNo}</div>;
      },
    },
    {
      title: "Unit Price",
      dataIndex: "unitPrice",
      key: "unitPrice",
      render: (value: any, record: any) => {
        return <Statistic valueStyle={{ fontSize: "14px" }} value={value} precision={2} />;
      },
    },
    {
      title: "Tax Amount",
      dataIndex: "taxAmount",
      key: "taxAmount",
      render: (value: any, record: any) => {
        if (record.discountInfo?.discountApplied) {
          return <div className="w-16">{record.taxAfterDiscount}</div>;
        }
        return <Statistic valueStyle={{ fontSize: "14px" }} value={value} precision={2} />;
      },
    },
    {
      title: "Total",
      dataIndex: "netValue",
      key: "netValue",
      render: (value: any, record: any) => {
        if (record.discountInfo?.discountApplied) {
          return <Statistic valueStyle={{ fontSize: "14px" }} value={record.totalAfterDiscount} precision={2} />
        }
        return (
          <Statistic valueStyle={{ fontSize: "14px" }} value={value} precision={2} />
        )
      },
    },
    {
      title: "Actions",
      dataIndex: "",
      key: "",
      render(value: any, record: any, index: any) {
        function clearProduct(record: any) {
          let filterProds = products.filter((item: any) => {
            if (item.itemCode === record.itemCode && item.batchInfo.batchNo === record.batchInfo.batchNo) {
              return true;
            }
            return false;
          });
          dispatch(addProductsToOrder(filterProds));
        }

        return (
          <div className="flex gap-1 items-center">
            <Tooltip title="Edit Item" placement="bottom">
              <Button
                onClick={() => {
                  setEditProduct(record.itemId);
                  setOpenProductSearchModal(true);
                }}
                type="link"
                icon={<PencilIcon color="#000" width={20} height={20} />}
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

  const [columnVals, setColumnVals] = useState<any[]>([...columns]);

  // side-effects
  useEffect(() => {
    if (products) {
      let discountAvailable = products.some(
        (item: any) => item.discountInfo?.discountApplied === true
      );
      if (discountAvailable) {
        let newCols: any = {
          title: "Discount",
          dataIndex: "discountInfo",
          key: "discountInfo",
          render: (value: any, record: any) => {
            return <div className="w-12">{record.discountInfo.discount}</div>;
          },
        };
        let index = columnVals.findIndex(
          (child: any) => child.key === "discountInfo"
        );
        if (index === -1) {
          let result = [...columnVals];
          result.splice(5, 0, newCols);
          setColumnVals(result);
        }
      } else {
        let index = columnVals.findIndex(
          (child: any) => child.key === "discountInfo"
        );
        if (index !== -1) {
          let result = [...columnVals];
          result.splice(index, 1);
          setColumnVals(result);
        }
      }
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

  function generateAmount(type: string): string {
    let count = 0;
    switch (type) {
      case "discount":
        productsAvailable?.forEach((product: any) => {
          if (product.discountInfo?.discountApplied) {
            let discountAmount =
              product.quantity *
              product.unitPrice *
              ((product.discountInfo.discount) / 100);
      
            count += discountAmount;
            return;
          }
        });
        break;
      case "total":
        productsAvailable?.forEach((product: any) => {
          if (product.discountInfo?.discountApplied) {
            count += parseFloat(product.totalAfterDiscount);
            return;
          }
          count += parseFloat(product.netValue);
          return;
        });
        break;
      default:
        break;
    }
    return Number(count).toFixed(2);
  }

  function handleLineItemsFunction(data: any[]) {
    ;
    setProducts(data);
  };

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex w-full px-4 pt-4">
          <InfiniteScrollAutoComplete
            disabled={Object.keys(customerInfo).length === 0}
          />
        </div>
        <ConfigProvider renderEmpty={renderEmpty}>
          <Table
            scroll={{ x: "max-content", y: 240 }}
            rowKey={(record: any) => record.itemCode}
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
            columns={columnVals}
          ></Table>
        </ConfigProvider>
        <div className="flex flex-col items-end justify-center gap-4 mr-4 mb-4">
          {products.length > 0 && (
            <ApplyDiscountOnOrder
              setProducts={handleLineItemsFunction}
              lineItems={products}
              setCheckOutBtn={setCheckOutBtn}
            />
          )}
          <Row className="p-4" gutter={[0, 16]} justify="end" align="top">
            {
              productsAvailable.some(
                (item: any) => item.discountInfo?.discountApplied === true
              ) && <Col span={24} style={{ textAlign: 'right' }}><Statistic title="Total Discount" value={generateAmount("discount")} precision={2} /></Col>
            }
            <Col span={24} style={{ textAlign: 'right' }}>
              <Statistic title="Total Amount" value={generateAmount("total")} precision={2} />
            </Col>
          </Row>
        </div>
      </div>
      <ProductData
        productString={editProduct}
        openProductModal={openProductSearchModal}
        setOpenProductModal={setOpenProductSearchModal}
        setRefChange={setEditProduct}
      />
    </>
  );
};

export default LineItemsComponent;
