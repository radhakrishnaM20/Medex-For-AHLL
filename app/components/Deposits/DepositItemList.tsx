//@ts-nocheck
import { useState, useEffect, useCallback, useRef } from "react";
import { log, table } from "console";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import AlertMesseages from "../Billing/AlertMesseages";
import Slider from "./slider";
import TaxModal from "../Billing/TaxModal";
import taxGroupService from "../../services/tax.service";
import { useAppSelector } from "../../redux/hooks";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import { CgOpenCollective } from "react-icons/cg";
import { Sku_Type } from "../../models/MedexSku";

let corpTaxAmountSum = 0;

const ItemsList = ({
  ApiData,
  setApiSchemaData,
  setTableItemData,
  tableItemData,
  setHideCancel,
  hidecancel,
  mappedItems,
  setMappedItems,
  isDiscountEnabled,
  getInclusionsAmount,
  getLineItems,
  defaultCheck,
  incLineitems,
  setIncLineitems,
  selectedOrderItems,
  setSelectedOrderItems,
  setDepositTotal,
}: any) => {
  const [orderItems, setOrderItems] = useState([]);
  const [show, setShow] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [priceOfItemForCustom, setPriceOfItemForCustom] = useState<any>();
  const [open, setopen] = useState(false);
  const [selectedTaxGroup, setSelectedTaxGroup] = useState<any>();
  const [getDiscountMode, setDiscountMode] = useState(null);
  const [corporateTaxAmount, setCorporateTaxAmount] = useState<number>(0);
  const [isChecked, setIsChecked] = useState(false);
  const [totalAmt, setTotalAmt] = useState(0);

  const [checkedVal, setCheckedVal] = useState(false);

  let depositSku: any = [];
  let tempTotalAmount = totalAmt;
  let incDuplicates: any = incLineitems;

  console.log(tableItemData, mappedItems, "select Item tableItemData");

  const checkObj = (id: any) => {
    defaultCheck?.convertedInfo.map((item, idx) => {
      item?.convertedOrder.map((nestedItem, idx) => {
        if (nestedItem?.itemId === id) {
          console.log(true, "boolean");
          return true;
        } else {
          console.log(flase, "boolean");
          return false;
        }
      });
    });
  };

  const handleChange = async (e, inc, idx) => {
    let taxPercentValue = 0;
    //alert(e.target.checked);

    if (e.target.checked) {
      tempTotalAmount =
        tempTotalAmount +
        inc?.skuPrice +
        (inc?.skuPrice * taxPercentValue) / 100;
      let tempMappedItemsInclusions = [...mappedItems[0]?.inclusions];
      tempMappedItemsInclusions = mappedItems[0]?.inclusions?.map((item) => {
        if (item?.skuId === inc?.skuId) {
          //item.checked = true;
          mappedItems[0].inclusions[idx].checked = true;
          console.log(mappedItems, "select Item");
          return item;
        }
      });

      let lineItems = {
        itemId: inc?.skuId,
        isChecked: true,

        quantity: inc?.quantity,
        itemName: inc?.skuName,
        itemCode: inc?.skuCode,
        itemType: inc?.skuType,
        itemDescription: inc?.skuDescription,
        inclusions: inc?.inclusions,
        unitPrice: inc?.skuPrice,
        price: Number(inc?.skuPrice),
        group: { groupName: inc?.skuGroup?.skuGroupName },
        subGroup: { subGroupName: inc?.skuSubGroup?.skuSubGroupName },
        // targetFacilityInfo: targetFacilityInfo,
        remarks: "",
        isCancelled: false,
        status: "", // will be added in fulfillments
        statusLog: [],
        taxInfo: inc?.taxGroup?.taxGroupId,
        discountInfo: inc?.discountInfo,
      };

      incLineitems.push(lineItems);
      setIncLineitems([...incLineitems]);
    } else {
      //alert("hi...");
      let tempMappedItemsInclusions = [...mappedItems[0]?.inclusions];
      tempMappedItemsInclusions = mappedItems[0]?.inclusions?.map((item) => {
        if (item?.skuId === inc?.skuId) {
          // item.checked = false;
          mappedItems[0].inclusions[idx].checked = false;
          return item;
        }
      });

      for (let i = 0; i < incLineitems.length; i++) {
        if (incLineitems[i].itemId === inc?.skuId) {
          incLineitems[i].isChecked = e.target.checked;
          setIncLineitems([...incLineitems]);
          break;
        }
      }
      tempTotalAmount =
        tempTotalAmount -
        inc?.skuPrice -
        (inc?.skuPrice * taxPercentValue) / 100;

      incLineitems.splice(inc?.clientId, 1);

      setIncLineitems([...incLineitems]);
    }
    // setMappedItems([...mappedItems]);
    setTotalAmt(tempTotalAmount);
    getInclusionsAmount(tempTotalAmount, true);
    // getLineItems(incDuplicates);
    console.log(tempTotalAmount, "duplicate inc");

    console.log(incLineitems, e.target.checked, "handleChange");

    const taxGroups: any = await taxGroupService.getTaxGroups();
    taxGroups?.data?.taxGroups.map((tax: any) => {
      if (tax?.taxGroupId === inc?.taxGroup?.taxGroupId) {
        tax?.taxes.map((res) => {
          taxPercentValue = taxPercentValue + res?.taxPercentage;
        });
        console.log(taxPercentValue, "checking totalamount with tax");
        return taxPercentValue;
      }
    });
  };
  console.log(tableItemData, "tableitemdata after checking");

  console.log(ApiData, "converted info in itemlist");

  const [test1, setTest] = useState([]);
  let orderLength = 0;
  let convertedOrderlength = [];

  ApiData?.convertedInfo?.map((convertedItem) => {
    console.log(convertedItem, "item asked");
    console.log(convertedItem.convertedOrder, "number of times");
    orderLength += convertedItem.convertedOrder.length;
    convertedItem?.convertedOrder.map((convItem: any) => {
      convertedOrderlength?.filter(
        (items: any) => items?.itemId === convItem?.itemId
      );
      console.log(
        convertedOrderlength?.filter(
          (items: any) => items?.itemId === convItem?.itemId
        ),
        "converted order length3"
      );

      if (
        convertedOrderlength?.filter(
          (items: any) => items?.itemId === convItem?.itemId
        )?.length > 0
      ) {
        // let objlength = convertedOrderlength?.filter((items: any) => {
        //   items?.itemId === convItem?.itemId;
        // }).length;
        console.log(convertedOrderlength, "converted order length1");
        convertedOrderlength?.map((items: any) => {
          if (items?.itemId === convItem?.itemId) {
            items.count = items.count + 1;
          }
        });
      } else {
        let schema = {
          itemId: convItem?.itemId,
          count: 1,
        };
        convertedOrderlength.push(schema);
        console.log(convertedOrderlength, "converted order length2");
      }
    });
    console.log(convertedOrderlength, "converted order length");
    //convertedItem?.convertedOrder?.map((item) => {
    //console.log(item.length, "length in convereted order")
    // item?.uniqueId;
    // if (item?.checked) {
    //   test1.push(item);
    //   console.log(item, "Itemmmmm");
    // }
    // setTest(test1);
    // });
  });
  console.log(orderLength, convertedOrderlength, "ORDERLENGTHH");
  //
  // // for(let i = 0; i < 1; i++){
  // //   console.log(orderLength,'len')

  // //   //orderLength2+=1;
  // //   //orderItems[1].checked=true;
  // //    //console.log(orderItems[i].checked+=1, "OSTADHI")
  // //  }
  // console.log(orderItems, "OSTADHI")
  //  console.log(orderLength, "comparing order items with converted info");
  let orderLength2 = [];
  orderItems.map((length: any, idx: any) => {
    if (idx < orderLength) {
      length.checked = true;
      orderLength2.push(length);
    }
  });
  console.log("order length2", orderLength2);

  let selectedLineItems1 = [];
  const orderItemsChange = (id, items, event) => {
    if (event.target.checked === true) {
      selectedOrderItems.push(items);
      // selectedOrderItems[selectedOrderItems?.length - 1].quantity = 1;
      selectedOrderItems[selectedOrderItems?.length - 1].checked = true;

      setSelectedOrderItems([...selectedOrderItems]);
    } else {
      const filteredItems = selectedOrderItems.filter((_, i) => i !== 0);
      console.log(filteredItems, ":SelectedORderItems1");
      setSelectedOrderItems([...filteredItems]);
    }
    // alert("Hi");

    console.log(selectedOrderItems, "SelectedORderItems");
  };

  // selectedOrderItems?.map((res:any)=>{
  //   console.log(res,"selectedOrderItems")
  // })
  // if(defaultCheck?.convertedInfo?.[0]?.convertedOrder?.[0]?.itemId === tableItemData?.[0]?.inclusions?.[0]?.skuId){
  //   //  alert("hii");
  // }

  // console.log("deposit sku checking", depositSku);
  // console.log(apiSchemaData, `apischemadata for inclusions`);

  const calculateAmount = (data: any, e) => {
    let x;
    alert("calling");
    console.log(data, e, "calling funciton");
  };

  const openTaxModal = () => {
    setopen(true);
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(orderItems, `orderLineItems`);
  console.log(hidecancel, "hidecancel");
  let orderLineItems = [];
  let testQuantity = [];

  useEffect(() => {
    //

    (async () => {
      if (tableItemData.length > 0) {
        console.log(tableItemData, "tableItemData-deposit");
        tableItemData.map((items: any) => {
          if (items?.itemType !== Sku_Type?.PACKAGE) {
            for (let i = 0; i < items?.quantity; i++) {
              items.serviceStatus = "";
              orderLineItems.push(items);
            }
            setOrderItems(orderLineItems);
          }
        });

        const taxGroups = (await taxGroupService.getTaxGroups())?.data
          ?.taxGroups;
        //  console.log("taxGroups: ", taxGroups);
        tableItemData.map((data: any) => {
          if (data.itemType === Sku_Type?.PACKAGE) {
            let totalPackageTaxAmount = 0,
              totalPackageNetAmount = 0;
            data.inclusions.map((inc: any) => {
              const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
              // console.log({ taxAmount, taxGroup });
              totalPackageTaxAmount += taxAmount;
              totalPackageNetAmount += taxAmount + inc.price;
              data.taxGroup = taxGroup;
            });

            data.taxAmount = totalPackageTaxAmount;
            data.netValue = totalPackageNetAmount;
          } else {
            const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
              data,
              taxGroups
            );
            const netValue =
              (taxAmount ? taxAmount * data?.quantity : 0) +
              (data.price ? data.price * data?.quantity : 0);
            const netValueAfterDiscount =
              (taxAfterDiscount ? taxAfterDiscount * data?.quantity : 0) +
              (data?.priceAfterDiscount
                ? data?.priceAfterDiscount
                : data?.price
                ? data?.price
                : 0);
            //  console.log({ taxAmount, netValue }, `taxamount`);
            console.log(netValue, `tableItemDatatableItemData`);
            data.taxAmount = taxAmount * data?.quantity;
            data.taxAfterDiscount = taxAfterDiscount
              ? taxAfterDiscount * data?.quantity
              : 0;
            data.netValue = netValue;
            data.taxGroup = taxGroup;
            data.totalAfterDiscount = netValue;
          }
        });

        tableItemData?.[0]?.inclusions.map((test: any) => {
          for (let i = 0; i < test?.skuQuantity; i++) {
            test.serviceStatus = "";
            // alert("Hi");
            orderLineItems.push(test);
          }
        });
        //to remove table item data from inclusions in type package
        console.log(tableItemData[0]?.inclusions?.length, "plz workk")
       
      {tableItemData[0]?.inclusions?.length ? orderLineItems.splice(0, 1)  :
      ""}
          
   

        setOrderItems(orderLineItems);
        console.log(orderLineItems, "order line items to splice first element");
        console.log(convertedOrderlength, "objCount2");
        for (let k = 0; k < convertedOrderlength.length; k++) {
          let objCount = convertedOrderlength?.[k]?.count;
          for (let j = 0; j < orderItems.length; j++) {
            //  console.log(orderLineItems[j],objCount,"objCount1");
            if (
              convertedOrderlength?.[k]?.itemId ===
              orderItems?.[j]?.skuId &&
              objCount > 0
            ) {
              orderItems[j].serviceStatus = "service Used";
              objCount = objCount - 1;
              console.log(orderItems?.[j], objCount, "objCount");
            }
          }
        }
        setOrderItems([...orderLineItems]);
        //  setMappedItems(testQuantity);
        setMappedItems(tableItemData);
        console.log("checking multi qty incl", orderItems);
      }
    })();
  }, [tableItemData]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    const taxGroup = taxGroups.find(
      (group: any) => group.taxGroupId === contest.taxInfo
    );

    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    return {
      taxAfterDiscount:
        (contest?.priceAfterDiscount
          ? contest?.priceAfterDiscount
          : contest?.price) *
        (totalTaxPer / 100),
      taxAmount: contest?.price * (totalTaxPer / 100),

      taxGroup,
    };
  };

  const applyDiscount = (contest: any, e: any, idx: any) => {
    let tempTableItemData: any = [...tableItemData];
    tableItemData.map((items: any) => {
      if (items?.itemId === contest?.itemId) {
        tempTableItemData[idx].discount = Number(e.target.value)
          ? Number(e.target.value)
          : 0;
        if (tableItemData[idx]?.discountApliedIn === "%") {
          if (
            Number(e.target.value) >
            Number(tableItemData[idx]?.discountInfo?.maxDiscountCap)
          ) {
            e.target.value = 0;
            tempTableItemData[idx].discount = 0;
            setAlertMessageStatus(true);
            setAlertMessage(
              `Maximum discount is ${tableItemData[idx]?.discountInfo?.maxDiscountCap}%`
            );
          } else {
            tempTableItemData[idx].priceAfterDiscount =
              tempTableItemData[idx].unitPrice *
                tempTableItemData[idx].quantity -
              (tempTableItemData[idx].unitPrice *
                tempTableItemData[idx].quantity *
                e.target.value) /
                100;
            setTableItemData(tempTableItemData);
          }
        }
        if (tableItemData[idx]?.discountApliedIn === "₹") {
          if (
            Number(e.target.value) >
            Number(tableItemData[idx]?.discountInfo?.maxDiscountCap)
          ) {
            e.target.value = 0;
            tempTableItemData[idx].discount = 0;
            setAlertMessageStatus(true);
            setAlertMessage(
              `Maximum discount is ${tableItemData[idx]?.discountInfo?.maxDiscountCap}₹`
            );
          }
          tempTableItemData[idx].priceAfterDiscount =
            tempTableItemData[idx].unitPrice * tempTableItemData[idx].quantity -
            e.target.value;
          setTableItemData(tempTableItemData);
        }
      }
    });
  };

  const discountMode = (e: any, contest: any, idx: any) => {
    let tempTableItemData: any = [...tableItemData];
    tableItemData.map((item: any) => {
      if (item?.itemId === contest?.itemId) {
        tempTableItemData[idx].discount = 0;
        tempTableItemData[idx].discountApliedIn = e.target.value;
        setTableItemData(tempTableItemData);
      }
    });
    let g = { target: { value: 0 } };
    applyDiscount(contest, g, idx);
    setDiscountMode(e.target.value);
  };

  const checkBoxHandler = (e: any, context: any) => {
    if (e.target.checked) {
      tableItemData.map((items: any) => {
        setTableItemData([...tableItemData]);
        console.log(setTableItemData, "checkeddata");
      });
    }
  };

  const settingTotalAmount = (e: any, contest: any, idx: any) => {
    setPriceOfItemForCustom(e.target.value);
    if (e.target.value < 0) {
      e.target.value = 0;
    }

    tableItemData.forEach((items: any) => {
      if (items.itemId === contest.itemId) {
        items.unitPrice = Number(e.target.value) ? Number(e.target.value) : 0;
        items.price =
          items.quantity * Number(e.target.value) ? Number(e.target.value) : 0;
        items.netValue =
          items.quantity * Number(e.target.value) ? Number(e.target.value) : 0;
        console.log(items, "item of changed price");
      }
    });

    setTableItemData([...tableItemData]);
  };

  return (
    <>
      <div>
        <div>
          <div className="flex flex-col border ">
            <div>{/* <h1>table data</h1> */}</div>
            <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                <div className="shadow overflow-hidden border-b border-gray-200 ">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-200">
                      <tr>
                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                        >
                          SL. NO
                        </th>

                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                        >
                          ITEM Details
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                        >
                          UNIT PRICE
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                        >
                          QUANTITY
                        </th>
                        {isDiscountEnabled ? (
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                          >
                            DISCOUNT
                          </th>
                        ) : null}

                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                        >
                          Gross VALUE
                        </th>
                        {/* {isDiscountEnabled ? (
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                          >
                            Discounted Gross Value
                          </th>
                        ) : null} */}

                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                        >
                          TAX AMOUNT
                        </th>
                        <th
                          scope="col"
                          className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                        >
                          NET VALUE
                        </th>

                        <th></th>
                      </tr>
                    </thead>

                    <tbody className="bg-white divide-y divide-gray-200">
                      {mappedItems ? (
                        mappedItems?.map((contest: any, idx: any) => {
                          console.log("in mapping", contest);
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
                              <td className=" px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {idx + 1}
                              </td>

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div>
                                  {contest?.item?.itemName
                                    ? contest?.item?.itemName
                                    : contest?.itemName}
                                </div>
                                <div>{contest?.group?.groupName}(Group )</div>

                                <div>
                                  {contest?.subGroup?.subGroupName}(Sub-Group )
                                </div>
                              </td>

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {MedexOrderType.CUSTOM ===
                                ApiData?.orderType ? (
                                  <input
                                    type="text"
                                    defaultValue={0}
                                    value={contest?.unitPrice}
                                    disabled={!isEditable}
                                    className="w-24 py-1 px-2 rounded-lg"
                                    onChange={(e) => {
                                      settingTotalAmount(e, contest, idx);
                                    }}
                                  />
                                ) : contest?.item?.itemPrice ? (
                                  contest?.item?.itemPrice
                                ) : (
                                  contest?.unitPrice
                                )}
                              </td>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.quantity}
                              </td>

                              {isDiscountEnabled ? (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.discountInfo
                                    ?.isDiscountApplicable ? (
                                    <div>
                                      <input
                                        defaultValue={0}
                                        onChange={(e) =>
                                          applyDiscount(contest, e, idx)
                                        }
                                        type="text"
                                        value={contest?.discount}
                                        // disabled={
                                        //   contest?.discountApliedIn
                                        //     ? false
                                        //     : true
                                        // }
                                        className={
                                          contest?.discountApliedIn
                                            ? "w-24 py-1 px-2 rounded-lg"
                                            : "w-24 py-1 px-2 rounded-lg bg-gray-200"
                                        }
                                      />
                                      <select
                                        className="w-14 py-1 px-2 rounded-lg ml-1 "
                                        onChange={(e) =>
                                          discountMode(e, contest, idx)
                                        }
                                        value={contest?.discountApliedIn}
                                        // disabled={!isEditable}
                                      >
                                        {" "}
                                        <option value="" hidden></option>
                                        {contest?.discountInfo?.discountType ===
                                        "percentage" ? (
                                          <option value="%">%</option>
                                        ) : (
                                          <option value="₹">₹</option>
                                        )}
                                      </select>
                                    </div>
                                  ) : (
                                    "Not Applicable"
                                  )}
                                </td>
                              ) : null}

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {Number(contest?.unitPrice) *
                                  Number(tableItemData[idx]?.quantity)}
                                {/* {Number(contest?.price)} */}
                              </td>

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 mt-5 flex">
                                {contest.taxAfterDiscount
                                  ? Math.round(contest.taxAfterDiscount)
                                  : contest.taxAmount
                                  ? Math.round(contest.taxAmount)
                                  : "--"}
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3.5 w-3.5 ml-1"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  stroke-width="2"
                                  onClick={() => {
                                    openTaxModal();
                                    setSelectedTaxGroup(contest?.taxGroup);
                                  }}
                                >
                                  <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              </td>

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.totalAfterDiscount
                                  ? contest.totalAfterDiscount
                                  : contest?.netValue
                                  ? Math.round(contest?.netValue)
                                  : "---"}
                              </td>

                              {ApiData?.status === MedexOrderStatus.PENDING ||
                              ApiData?.status === MedexOrderStatus.CLOSED ||
                              ApiData?.status ===
                                MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                                ApiData?.lineItems?.filter(
                                  (items: any) =>
                                    items.itemId === contest?.itemId &&
                                    items.isCancelled === true
                                ) && hidecancel === false ? (
                                  <td>
                                    <input
                                      type="checkbox"
                                      disabled={contest?.isCancelled}
                                      checked={contest?.isCancelled}
                                      onClick={(e) =>
                                        checkBoxHandler(e, contest)
                                      }
                                    />
                                  </td>
                                ) : (
                                  <td>
                                    <input
                                      type="checkbox"
                                      // disabled={contest?.isCancelled}
                                      // checked={contest?.isCancelled}

                                      onClick={(e) =>
                                        orderItemsChange(idx, contest, e)
                                      }
                                    />
                                  </td>
                                )
                              ) : (
                                ""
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

                {mappedItems?.[0]?.itemType === "kkkpackage" ? (
                  <div className="px-4 sm:px-6 lg:px-8">
                    {/* <div className="sm:flex sm:items-center">
                        <div className="sm:flex-auto">
                          <h3 className="mt-4 mb-1 text-m font-semibold text-gray-900">INCLUSIONS</h3>
                        </div>
                      </div> */}
                    <div className="mt-4 flex flex-col">
                      <div className="-my-2 -mx-2 sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle">
                          <div className="shadow-sm ring-1 ring-black ring-opacity-5">
                            <table
                              className="w-full  border-separate"
                              style={{ borderSpacing: 0 }}
                            >
                              <thead className="bg-gray-50">
                                <tr>
                                  <th
                                    scope="col"
                                    className="sticky top-0 z-10  border-b border-gray-300 bg-gray-50 bg-opacity-75 py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter sm:pl-6 lg:pl-8"
                                  >
                                    Inclusion Item Name
                                  </th>
                                  <th
                                    scope="col"
                                    className="sticky top-0 z-10  border-b border-gray-300 bg-gray-50 bg-opacity-75 px-3 py-3.5 text-left text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter sm:table-cell"
                                  >
                                    Inclusion Item Price
                                  </th>
                                  <th
                                    scope="col"
                                    className="sticky top-0 z-10  border-b border-gray-300 bg-gray-50 bg-opacity-75 px-3 py-3.5 text-left text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter sm:table-cell"
                                  >
                                    Inclusion Quantity
                                  </th>
                                  <th
                                    scope="col"
                                    className="sticky top-0 z-10  border-b border-gray-300 bg-gray-50 bg-opacity-75 px-3 py-3.5 text-left text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter lg:table-cell"
                                  >
                                    Select Item
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {mappedItems?.length > 0
                                  ? mappedItems?.map((contest: any) =>
                                      contest?.inclusions?.map(
                                        (inc: any, idx: any) => {
                                          console.log(inc, `incincinc`);
                                          return (
                                            <tr key={idx}>
                                              <td className="  py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 lg:pl-8">
                                                {inc?.skuName}
                                              </td>

                                              <td className="  py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 lg:pl-8">
                                                {inc?.skuPrice}
                                              </td>
                                              <td className="  py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 lg:pl-8">
                                                {inc?.skuQuantity}
                                              </td>
                                              {/* {inc?.checked ===true ? "service Used" :
                                                   <td className=" py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 lg:pl-8">
                                                   <input
                                                     // onChange={ (e) =>calculateAmount(inc?.skuPrice,e)}
        
                                                     type="checkbox"
                                                     // checked={inc===defaultCheck?.convertedInfo?.[0]?.convertedOrder.find((e)=>e.itemId===inc?.skuId)}
                                                     // checked={inc?.checked}
                                                     // value={isSubscribed}
                                                     onChange={(e) =>
                                                       handleChange(e, inc, idx)
                                                     }
                                                     disabled={
                                                       inc?.selected === "true"
                                                     }
                                                   //  defaultValue={inc?.checked === true ? "checked" : "unChecked"}
                                                     // defaultValue={inc?.checked === true ? "checked" : ""}
                                                     defaultChecked = {inc?.checked === true ? "checked" : ""}
                                                     value = {inc?.checked === true ? "checked" : ""}
                                                     id="selectItem"
                                                     name="selectItem"
                                                   />
                                                 </td>
                                                  } */}

                                              <td className=" py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 lg:pl-8">
                                                <input
                                                  // onChange={ (e) =>calculateAmount(inc?.skuPrice,e)}
                                                  className={
                                                    incLineitems?.filter(
                                                      (items: any) =>
                                                        items?.itemId ===
                                                        inc.skuId
                                                    )?.[0]?.isChecked
                                                      ? "text-blue-500"
                                                      : "text-red-500"
                                                  }
                                                  type="checkbox"
                                                  // checked={inc===defaultCheck?.convertedInfo?.[0]?.convertedOrder.find((e)=>e.itemId===inc?.skuId)}
                                                  // checked={inc?.checked}
                                                  // value={isSubscribed}
                                                  onChange={(e) =>
                                                    handleChange(e, inc, idx)
                                                  }
                                                  disabled={
                                                    incLineitems?.filter(
                                                      (items: any) =>
                                                        items?.itemId ===
                                                        inc.skuId
                                                    )?.[0]?.isChecked
                                                      ? false
                                                      : inc?.checked
                                                  }
                                                  //  defaultValue={inc?.checked === true ? "checked" : "unChecked"}
                                                  // defaultValue={inc?.checked === true ? "checked" : ""}

                                                  checked={
                                                    incLineitems?.filter(
                                                      (items: any) =>
                                                        items?.itemId ===
                                                        inc.skuId
                                                    )?.[0]?.isChecked
                                                      ? incLineitems?.filter(
                                                          (items: any) =>
                                                            items?.itemId ===
                                                            inc.skuId
                                                        )?.[0]?.isChecked
                                                      : inc?.checked
                                                    // inc?.checked === true
                                                    //   ? "checked"
                                                    //   : ""
                                                  }
                                                  // value={
                                                  //   inc?.checked === true
                                                  //     ? "checked"
                                                  //     : ""
                                                  // }
                                                  id="selectItem"
                                                  name="selectItem"
                                                />
                                              </td>

                                              {/* <td className=" py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6 lg:pl-8">
                                                    {inc?.checked === true ? (
                                                      <div>
                                                        <h1> Used</h1>
                                                      </div>
                                                    ) : (
                                                      <input
                                                        type="checkbox"
                                                        onChange={(e) =>
                                                          handleChange(e, inc, idx)
                                                        }
                                                        disabled={inc?.checked === true}
                                                        defaultChecked={
                                                          inc?.checked === true
                                                            ? "checked"
                                                            : ""
                                                        }
                                                        value={
                                                          inc?.checked === true
                                                            ? "checked"
                                                            : ""
                                                        }
                                                        id="selectItem"
                                                        name="selectItem"
                                                      />
                                                    )}
                                                  </td> */}
                                            </tr>
                                          );
                                        }
                                      )
                                    )
                                  : null}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {
          // mappedItems?.[0]?.itemType !== "package" ? (
          <div>
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto mt-4">
                  <h1 className="text-xl font-semibold text-gray-900">
                    Services Available
                  </h1>
                </div>
              </div>

              <div className="mt-8 flex flex-col">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                  <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                      <table className="min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-50">
                          <tr>
                            <th
                              scope="col"
                              className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                            >
                              S.No
                            </th>
                            <th
                              scope="col"
                              className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                            >
                              Item Name
                            </th>
                            <th
                              scope="col"
                              className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                            >
                              Item Code
                            </th>
                            <th
                              scope="col"
                              className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                            >
                              Quantity
                            </th>
                            <th
                              scope="col"
                              className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                            >
                              Price
                            </th>
                            <th
                              scope="col"
                              className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                            >
                              select items
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {orderItems.map(
                            (contest: any, idx: any) => (
                              console.log("hhhh", orderItems),
                              (
                                <tr key={idx}>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {idx + 1}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {contest?.itemName
                                      ? contest?.itemName
                                      : contest?.skuName}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {contest?.itemCode
                                      ? contest?.itemCode
                                      : contest?.skuCode}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    1
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {Math.round(
                                      contest?.skuPrice / contest?.skuQuantity
                                    ) ? Math.round(
                                      contest?.skuPrice / contest?.skuQuantity
                                    ): Math.round(
                                      contest?.price
                                    )}
                                  </td>
                                  {contest?.inclusions>0    ? 

                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    
                                    {contest?.serviceStatus ===
                                    "service Used" ? (
                                      "Service Used"
                                    ) : (
                                      <>
                                        <input
                                          type="checkbox"
                                          onClick={(e) => {
                                            orderItemsChange(idx, contest, e);

                                            // ordersList(selectedOrderItems)
                                          }}
                                          // style={{
                                          //   display:
                                          //     idx < orderLength
                                          //       ? "none"
                                          //       : "block",
                                          // }}
                                          // checked={(idx<orderLength)}

                                          // disabled={idx < orderLength}
                                          // id="selectItem"
                                          // name="selectItem"
                                        />
                                      </>
                                    )}
                                  </td> 
                                  
                                  : 

                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {idx<orderLength ? (
                                      "Service Used"
                                    ) : (
                                      <>
                                        <input
                                          type="checkbox"
                                          onClick={(e) => {
                                            orderItemsChange(idx, contest, e);

                                            // ordersList(selectedOrderItems)
                                          }}
                                          style={{
                                            display:
                                              idx < orderLength
                                                ? "none"
                                                : "block",
                                          }}
                                          //checked={(idx<orderLength)}

                                          disabled={idx < orderLength}
                                          // id="selectItem"
                                          // name="selectItem"
                                        />
                                      </>
                                    )}
                                  </td>
}
                                </tr>
                                        
                              )
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          // ) : null
        }
      </div>
      <Slider
        show={show}
        setShow={setShow}
        inclusions={tableItemData[0]?.inclusions}
        tableItemData={tableItemData}
        apiData={ApiData}
      ></Slider>
      <TaxModal open={open} setOpen={setopen} taxGroup={selectedTaxGroup} />
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
    </>
  );
};
export default ItemsList;
