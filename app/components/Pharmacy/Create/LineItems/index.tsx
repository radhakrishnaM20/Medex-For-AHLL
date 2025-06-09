import { memo, useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Button,
  Col,
  Divider,
  message,
  Row,
  Statistic,
  TableColumnsType,
  Tooltip,
} from "antd";
import { XIcon, PencilIcon } from "@heroicons/react/outline";

import PharmacyOrdersService from "../../../../services/pharmacyOrders.service";
import PharmacyUsersService from "../../../../services/pharmacyUsers.service";
import { addActiveOrder, addProductsToOrder } from "../../../../redux/slices/pharmacyorders";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
import { AppDispatch, RootState, store } from "../../../../redux/store";
import DataTable from "../../../../common/DataTable/DataTableComponent";
import {
  compareOrderInfo,
  convertIntoOrderObj,
  lineItemsFormat,
  roundToTwo,
} from "../../../../utilities/commons";
import InfiniteScrollAutoComplete from "./InfiniteScrollProducts";
import RupeeIcon from "../../../../public/images/rupee.svg";
import ApplyDiscountOnOrder from "../Discount";
import ProductData from "./Products";

import "antd/dist/antd.css";
import { round } from "lodash";

const LineItemsComponent = memo(() => {
  const router: NextRouter = useRouter();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const { decodedTokenInfo } = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const { customerInfo, products, activeOrder, activeDiscount } =
    useAppSelector((state: RootState) => state.pharmacyOrders);
  // component variables
  const [openProductSearchModal, setOpenProductSearchModal] =
    useState<boolean>(false);
  const [productsAvailable, setProductsAvailable] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [disable, setDisable] = useState<boolean>(false);
  const [editProduct, setEditProduct] = useState<any>({});
  const pharmacyUsersService = new PharmacyUsersService();
  const pharmacyOrdersService = new PharmacyOrdersService();

  async function clearProduct(record: any) {
    try {
      await compareOrderInfo(activeOrder);
      let productList: any[] = store.getState().pharmacyOrders.products;
      if (productList.length !== 1) {
        let returnRecordQty: boolean =
          await pharmacyUsersService.returnQtyForItem({
            care_center_id: decodedTokenInfo.facility.facilityId,
            return_bill_number: null,
            item_id: record.itemId,
            return_qty: record.quantity,
            order_id: activeOrder.orderRefId,
            remarks: "return quantity",
            gst_per: record.batchInfo.gstPer,
            cgst: record.batchInfo.cgst,
            sgst: record.batchInfo.sgst,
            igst: record.batchInfo.igst,
            mrp: record.batchInfo.mrp,
            unit_cost: record.batchInfo.unitCost,
            expiry_date: record.batchInfo.expiryDate,
            batch_no: record.batchInfo.batchNo,
          });
        if (returnRecordQty) {
          console.log(`returned-${record.quantity}`);
          let filterProds = productList.filter((item: any) => {
            if (
              item.itemCode === record.itemCode &&
              item.batchInfo.batchNo === record.batchInfo.batchNo && item.batchInfo.expiryDate === record.batchInfo.expiryDate && item.batchInfo.unitCost === record.batchInfo.unitCost && item.batchInfo.mrp === record.batchInfo.mrp
            ) {
              return false;
            }
            return true;
          });
          let payload: any = {};
          if (activeOrder && activeOrder?.orderId?.length > 0) {
            payload = { ...payload, ...activeOrder, lineItems: [...filterProds] };
          }
          let resultForOrder: any = await convertIntoOrderObj(payload, {});
          let result = await pharmacyOrdersService.createOrder(resultForOrder);
          let activeOne = await pharmacyOrdersService.getOrders({ orderId: result.orderId });
          dispatch(addActiveOrder(activeOne));
          dispatch(addProductsToOrder(activeOne.lineItems));
        }
      } else {
        message.error(
          "One line item is required in the order; you cannot leave line items empty.",
          5
        );
      }
    } catch (error: any) {
      console.error(error);
      message.error('Failed to Remove the Line Item', 5);
      setTimeout(() => {
        router.reload();
      }, 500);
    }
  }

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
      width: 200,
      render(value: any, record: any, index: any) {
        return <div style={{ minWidth: "200px" }}>{value}</div>;
      },
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
      width: 100,
      render(value: any, record: any, index: any) {
        return <div>{value}</div>;
      },
    },
    {
      title: "Batch No",
      dataIndex: "batchInfo",
      key: "batchInfo",
      width: 100,
      render: (value: any, record: any) => {
        return <div className="w-16 overflow-hidden">{record.batchInfo.batchNo}</div>;
      },
    },
    {
      title: "Expiry Date",
      dataIndex: "batchInfo",
      key: "batchInfo",
      render: (value: any, record: any) => {
        return <div className="w-28">{record.batchInfo.expiryDate}</div>;
      },
    },
    {
      title: "M.R.P.",
      dataIndex: "mrp",
      key: "mrp",
      render: (value: any, record: any) => {
        return (
          <div className="w-28">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      title: "Discount",
      dataIndex: "discountInfo",
      key: "discountInfo",
      render(value, record, index) {
        return (
          <div className="w-24">
            {record.discountInfo?.discountType === "RUPEE" ? (
              <Statistic
                valueStyle={{ fontSize: "14px" }}
                prefix={"₹"}
                className="w-24"
                value={`${roundToTwo(record?.discountInfo.discount)}`}
              />
            ) : (
              <Statistic
                valueStyle={{ fontSize: "14px" }}
                className="w-24"
                value={`${roundToTwo(record.discountInfo.discount)}`}
                suffix="%"
              />
            )}
          </div>
        );
      },
    },
    {
      key: "packSize",
      dataIndex: "packSize",
      title: "Pkg Size",
      width: 100,
      render(value, record, index) {
        return <div>{value}</div>;
      },
    },
    {
      key: "saleUOM",
      dataIndex: "saleUOM",
      title: "Sale UOM",
      width: 100,
      render(value, record, index) {
        return <div>{value}</div>;
      },
    },
    // {
    //   title: "Tax",
    //   dataIndex: "gst_per",
    //   key: "gst_per",
    //   children: [
    //   ],
    // },
    // {
    //   key: "igst",
    //   dataIndex: "igst",
    //   title: "IGST(%)",
    //   width: 100,
    //   render(value, record, index) {
    //     return (
    //       <Statistic
    //         value={record.batchInfo.igst}
    //         valueStyle={{ fontSize: "14px" }}
    //         precision={2}
    //         suffix={"%"}
    //       />
    //     );
    //   },
    // },
    {
      key: "cgst",
      dataIndex: "cgst",
      title: "CGST(%)",
      width: 100,
      render(value, record, index) {
        return (
          <Statistic
            value={record.batchInfo.cgst}
            valueStyle={{ fontSize: "14px" }}
            precision={2}
            suffix={"%"}
          />
        );
      },
    },
    {
      key: "sgst",
      dataIndex: "sgst",
      title: "SGST(%)",
      width: 100,
      render(value, record, index) {
        return (
          <Statistic
            value={record.batchInfo.sgst}
            valueStyle={{ fontSize: "14px" }}
            precision={2}
            suffix={"%"}
          />
        );
      },
    },
    {
      title: "Total Tax Amount",
      dataIndex: "taxAmount",
      key: "taxAmount",
      width: 160,
      render: (value: any, record: any) => {
        if (record.discountInfo?.isDiscountApplicable) {
          return (
            <div className="">
              <Statistic
                prefix={"₹"}
                valueStyle={{ fontSize: "14px" }}
                value={record.taxAfterDiscount}
                precision={2}
              />
            </div>
          );
        }
        return (
          <div className="w-24">
            <Statistic
              prefix={"₹"}
              valueStyle={{ fontSize: "14px" }}
              value={value}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      title: "Item Code",
      dataIndex: "itemCode",
      key: "itemCode",
      width: 80,
      render(value: any, record: any, index: any) {
        return <div className="overflow-hidden" style={{ width: "80px" }}>{value}</div>;
      },
    },
    {
      key: "hsnCode",
      dataIndex: "hsnCode",
      title: "HSN Code",
      width: 120,
      render(value, record, index) {
        return <div className="overflow-hidden">{value.length > 0 ? value : "--"}</div>;
      },
    },
    {
      title: "Total",
      dataIndex: "netValue",
      fixed: "right",
      key: "netValue",
      render: (value: any, record: any) => {
        if (record.discountInfo?.isDiscountApplicable) {
          return (
            <div className="w-24">
              <Statistic
                prefix={"₹"}
                valueStyle={{ fontSize: "14px" }}
                value={record.totalAfterDiscount}
                precision={2}
              />
            </div>
          );
        }
        return (
          <div className="w-24">
            <Statistic
              valueStyle={{ fontSize: "14px" }}
              value={value}
              precision={2}
            />
          </div>
        );
      },
    },
    {
      title: "Actions",
      dataIndex: "",
      key: "",
      fixed: "right",
      render(value: any, record: any, index: any) {
        return (
          <div className="flex gap-1 w-24 items-center">
            <Tooltip title="Edit Item" placement="bottom">
              <Button
                onClick={() => {
                  setEditProduct(`${record.itemCode}-${record.batchInfo.batchNo}-${record.batchInfo.expiryDate}-${record.batchInfo.unitCost}-${record.batchInfo.mrp}`);
                  setOpenProductSearchModal(true);
                }}
                disabled={record.discountInfo.discount > 0}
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

  async function getLeadsInfo() {
    let lineItemsArr: any[] = [];
    for (const lineItem of activeOrder.lineItems) {
      let result: any = await pharmacyUsersService.searchProductsInFacility({
        facility: decodedTokenInfo.facility.facilityId,
        search: lineItem.skuId,
      });
      let lineItemObj = lineItemsFormat(result.items_data);
      lineItemObj = lineItemObj.map((child: any) => {
        child.batchInfo = {
          ...child.batchInfo,
          prescribedQuantity: lineItem.quantity,
        };
        return {...child};
      });
      lineItemsArr.push(...lineItemObj);
    }
    setEditProduct(lineItemsArr);
    setOpenProductSearchModal(true);
  }

  // side-effects
  useEffect(() => {
    setLoading(true);
    if (router.query?.orderId) {
      let productList: any[] = store.getState().pharmacyOrders.products;
      if (productList.length > 0) {
        setProductsAvailable(products);
        setLoading(false);
      }
    } else if (router.query?.lead) {
      setLoading(false);
    } else {
      if (products) {
        setProductsAvailable(products);
        setLoading(false);
      }
      setLoading(false);
    }
  }, [products, router.query]);

  useEffect(() => {
    if (activeOrder && activeDiscount && Object.keys(activeOrder).length > 0) {
      if (router.query?.lead) {
        getLeadsInfo();
      }
      if (
        activeDiscount.discountStatus === "Approved" ||
        activeDiscount.discountStatus === "Discount_Pending"
      ) {
        setDisable(true);
      } else {
        setDisable(false);
      }
    } else {
      setDisable(false);
    }

    if (activeDiscount && Object.keys(activeDiscount).length > 0) {
      let res = [...columns];
      res.pop();
      setColumnVals(res);
    } else {
      setColumnVals(columns);
    }
  }, [activeOrder, activeDiscount, customerInfo]);

  function generateAmount(type: string): string {
    let count = 0;
    switch (type) {
      case "excludediscount":
        productsAvailable?.forEach((product: any) => {
          count += roundToTwo(product?.netValue) * (1 + (product?.batchInfo?.gstPer / 100));
        });
        break;
      case "discount":
        productsAvailable?.forEach((product: any) => {
          if (product.discountInfo?.isDiscountApplicable) {
            if (product.discountInfo.discountType === "RUPEE") {
              let discountAmount = (
                product.netValue - product.totalAfterDiscount
              ).toFixed(2);
              count += roundToTwo(Number(discountAmount));
            } else {
              let discountAmount =
                product.quantity *
                product.mrp *
                (product.discountInfo.discount / 100);
              count += discountAmount;
              return;
            }
          }
        });
        break;
      case "total":
        productsAvailable?.forEach((product: any) => {
          if (product.discountInfo?.isDiscountApplicable) {
            count += roundToTwo(product.totalAfterDiscount);
            return;
          }
          count += roundToTwo(product.netValue);
        });
        break;
      case "tax":
        productsAvailable?.forEach((product: any) => {
          if (product.discountInfo?.isDiscountApplicable) {
            count += roundToTwo(product.taxAmount);
            return;
          }
          count += roundToTwo(product.taxAmount);
        });
        break;
      default:
        break;
    }
    return roundToTwo(Number(count)).toString(2);
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 px-4 pt-4 gap-4">
          <InfiniteScrollAutoComplete
            disabled={(customerInfo && Object.keys(customerInfo).length === 0) || disable}
            className="w-full"
          />
        </div>
        <DataTable
          id="lineItems"
          loading={loading}
          rowKey={(record: any) =>
            `${record.itemCode}-${record.batchInfo.batchNo}-${record.batchInfo.expiryDate}-${record.batchInfo.unitCost}-${record.batchInfo.mrp}`
          }
          dataSource={productsAvailable}
          scrollY={340}
          columns={columnVals}
          className="rounded-none"
          emptyText="No Line Items Found"
        />
        {products.length > 0 && <ApplyDiscountOnOrder lineItems={products} />}
        <div className="flex flex-col items-end justify-center gap-4 mr-4 mb-4">
          <Row className="p-4" gutter={[16, 0]} justify="end" align="middle">
            <Col style={{ textAlign: "right" }}>
              <Statistic
                title="Gross Amount"
                prefix={<RupeeIcon width={16} height={16} />}
                value={generateAmount("excludediscount")}
                precision={2}
              />
            </Col>
            {productsAvailable.some(
              (item: any) => item.discountInfo?.isDiscountApplicable === true
            ) && (
              <>
                <Divider className="h-16 bg-gray-200" type="vertical" />
                <Col style={{ textAlign: "right" }}>
                  <Statistic
                    title="Discount Amount"
                    prefix={<RupeeIcon width={16} height={16} />}
                    value={generateAmount("discount")}
                    precision={2}
                  />
                </Col>
              </>
            )}
            <Divider className="h-16 bg-gray-200" type="vertical" />
            <Col style={{ textAlign: "right" }}>
              <Statistic
                title="Tax Amount"
                prefix={<RupeeIcon width={16} height={16} />}
                value={generateAmount("tax")}
                precision={2}
              />
            </Col>
            <Divider className="h-16 bg-gray-200" type="vertical" />
            <Col style={{ textAlign: "right" }}>
              <Statistic
                title="Net Amount"
                prefix={<RupeeIcon width={16} height={16} />}
                value={generateAmount("total")}
                precision={2}
              />
            </Col>
          </Row>
        </div>
      </div>
      <ProductData
        productString={editProduct}
        openType={"edit"}
        modalType={router.query?.lead ? "lead" : "create"}
        openProductModal={openProductSearchModal}
        setOpenProductModal={setOpenProductSearchModal}
        setRefChange={setEditProduct}
      />
    </>
  );
});

export default LineItemsComponent;
