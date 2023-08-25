//@ts-nocheck
import { useState, useEffect } from "react";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import AlertMesseages from "../Billing/AlertMesseages";
import Slider from "./slider";
import TaxModal from "../Billing/TaxModal";
import { useAppSelector } from "../../redux/hooks";
import { Sku_Type } from "../../models/MedexSku";
import iamService from "../../services/iam.service";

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
  const [approvalListOrders, setApprovalListOrders] = useState<any>();
  let tempTotalAmount = totalAmt;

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
        serviceType: inc?.serviceType,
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
    console.log(tempTotalAmount, "duplicate inc");

    console.log(incLineitems, e.target.checked, "handleChange");

    const taxGroups: any = await iamService.getTaxGroups();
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
  let orderLength = 0;
  let convertedOrderlength = [];

  let orderLength2 = [];

  orderItems?.map((length: any, idx: any) => {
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
      let count = 1;
      selectedOrderItems.map((unchecked: any, idx: any) => {
        if (unchecked?.skuId === items?.skuId && count > 0) {
          selectedOrderItems.splice(idx, 1);
          count = count - 1;
        }
      });
      const filteredItems = selectedOrderItems.filter(
        (item: any, i) => item?.checked === true
      );

      console.log(filteredItems, ":SelectedORderItems1");
      setSelectedOrderItems(filteredItems);
    }
    // alert("Hi");

    console.log(selectedOrderItems, "SelectedORderItems");
  };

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

  let testQuantity = [];
  let orderLineItems = [];

  ApiData?.convertedInfo?.map((convertedItem) => {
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
  });
  console.log(orderLength, convertedOrderlength, "ORDERLENGTHH");

  for (let k = 0; k < convertedOrderlength.length; k++) {
    let objCount = convertedOrderlength?.[k]?.count;

    for (let j = 0; j < orderItems.length; j++) {
      //  console.log(orderLineItems[j],objCount,"objCount1");
      if (
        convertedOrderlength?.[k]?.itemId === orderItems?.[j]?.skuId &&
        objCount > 0
      ) {
        orderItems[j] = {
          ...orderItems[j],
          serviceStatus: "service Used",
        };

        objCount = objCount - 1;
        console.log(orderItems, objCount, "objCount");
      }
    }
    //  setOrderItems(orderItems);
  }

  useEffect(() => {
    setOrderItems([]);
    console.log(ApiData?.convertedInfo, "item asked");
    (async () => {
      if (tableItemData.length > 0) {
        console.log(tableItemData, "tableItemData-deposit");
        tableItemData.map((items: any) => {
          if (
            items?.itemType !== Sku_Type?.PACKAGE ||
            items?.inclusions.length === 0
          ) {
            for (let i = 0; i < items?.quantity; i++) {
              items.serviceStatus = "";
              orderItems.push(items);
            }
          }
        });

        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
        console.log("taxGroups: ", taxGroups);
        tableItemData.map((data: any) => {
          if (
            data.itemType === Sku_Type?.PACKAGE ||
            data.inclusions.length > 0
          ) {
            let totalPackageTaxAmount = 0,
              totalPackageNetAmount = 0;
            data?.inclusions?.map((inc: any) => {
              const { taxAmount, taxGroup, taxAfterDiscount } = getTaxAmount(
                data,
                taxGroups
              );
              const netValue =
                Number(taxAmount ? taxAmount * data?.quantity : 0) +
                Number(data.price ? data.price * data?.quantity : 0);
              const netValueAfterDiscount =
                (Number(taxAfterDiscount) ? Number(taxAfterDiscount) * Number(data?.quantity) : 0) +
                (Number(data?.priceAfterDiscount)
                  ? Number(data?.priceAfterDiscount)
                  : Number(data?.price)
                    ? Number(data?.price)
                    : 0);
              //  console.log({ taxAmount, netValue }, `taxamount`);
              console.log(netValue, `tableItemDatatableItemData`);
              data.taxAmount = Number(taxAmount * data?.quantity);
              data.taxAfterDiscount = Number(taxAfterDiscount)
                ? Number(taxAfterDiscount) * Number(data?.quantity)
                : 0;
              data.netValue = Number(netValue);
              data.taxGroup = Number(taxGroup);
              data.totalAfterDiscount = Number(netValue);

              // const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
              // // console.log({ taxAmount, taxGroup });
              // totalPackageTaxAmount += taxAmount;
              // totalPackageNetAmount += taxAmount + inc.price;
              // data.taxGroup = taxGroup;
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
              (Number(taxAfterDiscount) ? Number(taxAfterDiscount) * Number(data?.quantity) : 0) +
              (Number(data?.priceAfterDiscount)
                ? Number(data?.priceAfterDiscount)
                : Number(data?.price)
                  ? Number(data?.price)
                  : 0);
            //  console.log({ taxAmount, netValue }, `taxamount`);
            console.log(netValue, `tableItemDatatableItemData`);
            data.taxAmount = taxAmount * data?.quantity;
            data.taxAfterDiscount = taxAfterDiscount
              ? Number(taxAfterDiscount) * Number(data?.quantity)
              : 0;
            data.netValue = Number(netValue);
            data.taxGroup = Number(taxGroup);
            data.totalAfterDiscount = Number(netValue);
          }
        });

        tableItemData?.[0]?.inclusions?.map((test: any) => {
          for (let i = 0; i < test?.skuQuantity; i++) {
            test.serviceStatus = "";
            orderItems.push(test);
          }
        });
        //to remove table item data from inclusions in type package
        console.log(tableItemData[0]?.inclusions?.length, "plz workk");

        tableItemData[0]?.inclusions?.length ? orderItems.splice(0, 1) : "";

        // setOrderItems(orderLineItems);
        console.log(orderLineItems, "order line items to splice first element");
        console.log(convertedOrderlength, "objCount2");

        setOrderItems(orderItems);
        //  setMappedItems(testQuantity);
        setMappedItems(tableItemData);
        console.log(
          "checking multi qty incl",
          convertedOrderlength,
          orderItems
        );
      }
    })();
  }, [tableItemData]);

  const getTaxAmount = (contest: any, taxGroups: any) => {
    const taxGroup = taxGroups.find(
      (group: any) => group.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );
    console.log(contest, taxGroup, "shreya");
    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    return {
      taxAfterDiscount:
        (Number(contest?.priceAfterDiscount)
          ? Number(contest?.priceAfterDiscount)
          : Number(contest?.price)) *
        (totalTaxPer / 100),
      taxAmount: Number(contest?.price) * Number(totalTaxPer / 100),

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
              Number(tempTableItemData[idx].unitPrice) *
              Number(tempTableItemData[idx].quantity) -
              (Number(tempTableItemData[idx].unitPrice) *
                Number(tempTableItemData[idx].quantity) *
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
          <div>
            <div className="flex flex-col border p-4">
              <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="align-middle inline-block min-w-full sm:px-4">
                  <div className="shadow overflow-hidden border-b border-gray-200 ">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-100">
                        <tr>
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                          >
                            S.NO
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
                          {/* {isDiscountEnabled ? (
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                          >
                            DISCOUNT
                          </th>
                         ) : null} */}

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                          >
                            GROSS VALUE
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
                                      ? "bg-gray-50"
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
                                    {contest?.subGroup?.subGroupName}(Sub-Group
                                    )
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

                                {/* {isDiscountEnabled ? (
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
                              ) : null} */}

                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {Number(contest?.unitPrice) *
                                    Number(tableItemData[idx]?.quantity)}
                                  {/* {Number(contest?.price)} */}
                                </td>

                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 mt-5 flex">
                                  {Number(contest.taxAfterDiscount)
                                    ? Number(contest.taxAfterDiscount)
                                    : Number(contest.taxAmount)
                                      ? Number(contest.taxAmount)
                                      : "--"}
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
                                </td>

                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {Number(contest?.totalAfterDiscount)
                                    ? Number(contest.totalAfterDiscount)
                                    : Number(contest?.netValue)
                                      ? Number(contest?.netValue)
                                      : "---"}
                                </td>

                                {/* {ApiData?.status === MedexOrderStatus.PENDING ||
                              ApiData?.status === MedexOrderStatus.CLOSED ||
                              ApiData?.status ===
                                MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                                ApiData?.lineItems?.filter(
                                  (items: any) =>
                                    items.itemId === contest?.itemId &&
                                    items.isCancelled === true
                                ) && hidecancel === false ? (
                                  <td>
                                    {/* <input
                                      type="checkbox"
                                      disabled={contest?.isCancelled}
                                      checked={contest?.isCancelled}
                                      onClick={(e) =>
                                        checkBoxHandler(e, contest)
                                      }
                                    /> */}
                                {/* </td>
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
                              )} */}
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
          </div>
          <div>
            <div className="px-4 sm:px-6 lg:px-8 h-[20rem] overflow-y-scroll scrollbar-hide">
              <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto mt-2">
                  <h1 className="text-xl font-semibold text-gray-900 -ml-4">
                    Services Available:
                  </h1>
                </div>
              </div>

              <div className="mt-4 flex flex-col">
                <div className="-my-2 -mx- overflow-x-auto sm:-mx-6 lg:-mx-[4rem]">
                  <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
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
                              Tax Amount
                            </th>
                            <th
                              scope="col"
                              className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                            >
                              Net Value
                            </th>
                            <th
                              scope="col"
                              className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                            >
                              Select Service
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {orderItems?.map(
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
                                    {console.log(
                                      contest?.price,
                                      "contest?.skuPrice / contest?.skuQuantity"
                                    )}
                                    {contest?.skuPrice / contest?.skuQuantity
                                      ? Math.round(
                                        contest?.skuPrice /
                                          contest?.skuQuantity
                                          ? contest?.skuPrice /
                                          contest?.skuQuantity
                                          : 0
                                      )
                                      : Math.round(
                                        contest?.price ? contest?.price : 0
                                      )}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {Number(contest?.taxAmount) ? Number(contest?.taxAmount) / Number(contest?.quantity) : "--"}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {(Number(contest?.price) ? Number(contest?.price) : Number(contest?.skuPrice)) + (Number(contest?.taxAfterDiscount) ? Number(contest?.taxAfterDiscount) / Number(contest?.quantity) : 0)}
                                  </td>
                                  {contest?.skuPrice > 0 ? (
                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                      {console.log(
                                        contest,
                                        "contest?.serviceStatus"
                                      )}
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
                                  ) : (
                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                      {idx < orderLength ? (
                                        "Service Used"
                                      ) : (
                                        <>
                                          <input
                                            type="checkbox"
                                            onClick={(e) => {
                                              orderItemsChange(idx, contest, e);
                                            }}
                                            style={{
                                              display:
                                                idx < orderLength
                                                  ? "none"
                                                  : "block",
                                            }}
                                            disabled={idx < orderLength}
                                          />
                                        </>
                                      )}
                                    </td>
                                  )}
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
      </div>
    </>
  );
};
export default ItemsList;
