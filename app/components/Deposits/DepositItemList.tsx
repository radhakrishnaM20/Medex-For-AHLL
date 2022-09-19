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
    // console.log(id, "checkbox");
    //console.log(defaultCheck?.convertedInfo?.[0]?.convertedOrder?.[0]?.itemId, "hiiii")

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

      //incDuplicates.splice(inc?.clientId, 1);
      incLineitems.splice(inc?.clientId, 1);
      // incDuplicates[idx].isChecked = false;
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

    // if (e.target.checked) {
    //   console.log("chekcheck", inc);
    //   tempTotalAmount =
    //     tempTotalAmount +
    //     inc?.skuPrice +
    //     (inc?.skuPrice * taxPercentValue) / 100;
    //   let tempMappedItemsInclusions = [...mappedItems[0]?.inclusions];
    //   tempMappedItemsInclusions = mappedItems[0]?.inclusions?.map((item) => {
    //     if (item?.skuId === inc?.skuId) {
    //       //item.checked = true;
    //       mappedItems[0].inclusions[idx].checked = true;
    //       console.log(mappedItems, "select Item");
    //       return item;
    //     }
    //   });

    //   let lineItems = {
    //     itemId: inc?.skuId,
    //     isChecked: true,
    //     quantity: 1,
    //     itemName: inc?.skuName,
    //     itemCode: inc?.skuCode,
    //     itemType: inc?.skuType,
    //     itemDescription: inc?.skuDescription,
    //     inclusions: inc?.inclusions,
    //     unitPrice: inc?.skuPrice,
    //     price: Number(inc?.skuPrice),
    //     group: { groupName: inc?.skuGroup?.skuGroupName },
    //     subGroup: { subGroupName: inc?.skuSubGroup?.skuSubGroupName },
    //     // targetFacilityInfo: targetFacilityInfo,
    //     remarks: "",
    //     isCancelled: false,
    //     status: "", // will be added in fulfillments
    //     statusLog: [],
    //     taxInfo: inc?.taxGroup?.taxGroupId,
    //     discountInfo: inc?.discountInfo,
    //   };
    //   incDuplicates.push(lineItems);
    //   setIncLineitems(incDuplicates);
    // } else if (!e.target.checked) {
    //   let tempMappedItemsInclusions = [...mappedItems[0]?.inclusions];
    //   tempMappedItemsInclusions = mappedItems[0]?.inclusions?.map((item) => {
    //     if (item?.skuId === inc?.skuId) {
    //       // item.checked = false;
    //       mappedItems[0].inclusions[idx].checked = false;
    //       return item;
    //     }
    //   });

    //   tempTotalAmount =
    //     tempTotalAmount -
    //     inc?.skuPrice -
    //     (inc?.skuPrice * taxPercentValue) / 100;
    //   // incDuplicates.splice(inc?.clientId, 1);
    //   incDuplicates[idx].isChecked = false;
    //   setIncLineitems(incDuplicates);
    // }
    // setMappedItems([...mappedItems]);
    // setTotalAmt(tempTotalAmount);
    // getInclusionsAmount(tempTotalAmount, true);
    // getLineItems(incDuplicates);
    // console.log(tempTotalAmount, "duplicate inc");

    console.log(
      incLineitems?.filter((items: any) => items?.itemId === inc.skuId)?.[0]
        ?.isChecked,
      mappedItems,
      "checkbox onchange"
    );
    // mappedItems.map((items: any, idx: any) => {
    //   // if (event.target.checked) {
    //   //   console.log("Checkbox is checked");
    //   // } else {
    //   //   console.log("Checkbox is NOT checked");
    //   // }

    //   // setIsChecked((current) => !current);

    //   // if (e.target.checked)   {
    //   //   items?.inclusions?.map((check:any)=>{
    //   //     console.log(check,inc, `itminc`)
    //   //     if (check.skuId == inc.skuId) {
    //   //      // depoistSku[idx].isCancelled = true;
    //   //      console.log(depositSku,`depositSkudepositSku`)
    //   //       depositSku.push(inc)
    //   //       if(tableItemData.length) {
    //   //         let tempTableItemData=[...tableItemData]
    //   //        const updateInclusion= tempTableItemData[0].inclusions?.map((item:any)=>{
    //   //           if(item.skuId===inc.skuId ){
    //   //             item.selected=true;
    //   //             return item;

    //   //           }else if(!item.selected){
    //   //             item.selected=false
    //   //             return item
    //   //           }else{
    //   //             return item
    //   //           }
    //   //         })
    //   //         console.log(updateInclusion,"update inclusions")

    //   //         //setTableItemData(depositSku)
    //   //         console.log(depositSku, `oncheck`)

    //   //       }

    //   //      //setTableItemData([...tableItemData]);
    //   //     }
    //   //   });
    //   // } else {
    //   //   items?.inclusions?.map((check:any)=>{
    //   //     console.log(check,inc, `itminc`)
    //   //     if (check.skuId == inc.skuId) {
    //   //      // depoistSku[idx].isCancelled = false;

    //   //      //var index = depositSku.indexOf(s);
    //   //     // if (index > -1) {
    //   //       depositSku.splice(inc?.itemId,1)
    //   //     }
    //   //     //setTableItemData([...tableItemData]);
    //   //     // }

    //   //   });
    //   // }
    //   // calculateAmount(items?.inclusions)
    //   //setTableItemData(depositSku)
    //   console.log(depositSku, `oncheck`);
    // });
  };
  console.log(tableItemData, "tableitemdata after checking");

  console.log(ApiData, "converted info");

  const [test1, setTest] = useState([]);

  ApiData?.convertedInfo?.map((convertedItem) => {
    convertedItem?.convertedOrder?.map((item) => {
      // item?.uniqueId;
      if (item?.checked) {
        test1.push(item);
        console.log(item, "Itemmmmm");
      }
      // setTest(test1);
    });
  });

  // console.log(test1, "comparing order items with converted info");

  const orderItemsChange = (id, items, event) => {
    // console.log(items, "Itemssss");
//     items?.map((res: any) => {
//       res.uniqueId = Math.floor(5);
// console.log(res,"resssss")
//       // if (event.target.checked === true) {
//       //   res[id].checked = true;
//       //   console.log(res, "responselllll");
//       // }
//     });

    if (event.target.checked === true) {
    console.log(items, "hjkasdhkahdkhjas");
      items.quantity = 1;
      items.checked = true;
      items.uniqueId = id+1;
      // const itemChecked = selectedOrderItems.findIndex((item)=>item?.uniqueId === idx)
      // console.log(itemChecked, "itemChecked");
      selectedOrderItems.push(items);
      setSelectedOrderItems(selectedOrderItems);
      console.log(selectedOrderItems, "checked item");
      // if(itemChecked){
    } else {
      items.checked = false;
      selectedOrderItems.splice(items, 1);
    }
    console.log(selectedOrderItems, items, "selectedOrderItems");

    //   console.log(itemChecked," find items")
    //   selectedOrderItems.push(contest);
    //  return  console.log(selectedOrderItems, "selectedOrderItems");
    //   //console.log(idx,contest ,"orderItemsChange");
    // }
    //   console.log(itemChecked," find items")
    //   selectedOrderItems.splice(itemChecked,1)
    //  // selectedOrderItems=splicedItems
    //   console.log(selectedOrderItems, "selectedOrderItems");
  };

  // if(defaultCheck?.convertedInfo?.[0]?.convertedOrder?.[0]?.itemId === tableItemData?.[0]?.inclusions?.[0]?.skuId){
  //   //  alert("hii");
  // }

  // console.log("deposit sku checking", depositSku);
  // console.log(apiSchemaData, `apischemadata for inclusions`);

  const calculateAmount = (data: any, e) => {
    let x;
    alert("calling");
    console.log(data, e, "calling funciton");

    // data.map((item)=>{
    //   if( item?.selected==true){
    //     setTotalAmt(totalAmt+item?.skuPrice)
    //     //  x =totalAmt+item?.skuPrice
    //     // setTotalAmt(x)
    //      console.log('amt',totalAmt+item?.skuPrice)

    //   }
    //   else if(item?.selected==false){
    //     let tempTotalAmount=totalAmt-item?.skuPrice
    //  console.log(totalAmt,item?.skuPrice,"calculations")
    //   }
    // })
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

  useEffect(() => {
    //

    (async () => {
      //   if(tableItemData.lenght>0){

      //
      //  }
      // ordersList(selectedOrderItems)

      if (tableItemData.length > 0) {
        tableItemData.map((items: any) => {
          for (let i = 0; i < items?.quantity; i++) {
            orderLineItems.push(items);
          }
          setOrderItems(orderLineItems);
        });
        console.log(orderItems, "orderItems1");

        console.log("called length", tableItemData.length);
        const taxGroups = (await taxGroupService.getTaxGroups())?.data
          ?.taxGroups;
        console.log("taxGroups: ", taxGroups);
        tableItemData.map((data: any) => {
          if (data.itemType == "package") {
            let totalPackageTaxAmount = 0,
              totalPackageNetAmount = 0;
            data.inclusions.map((inc: any) => {
              const { taxAmount, taxGroup } = getTaxAmount(inc, taxGroups);
              console.log({ taxAmount, taxGroup });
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
              (taxAmount ? taxAmount : 0) + (data.price ? data.price : 0);
            const netValueAfterDiscount =
              (taxAfterDiscount ? taxAfterDiscount : 0) +
              (data?.priceAfterDiscount
                ? data?.priceAfterDiscount
                : data?.price
                ? data?.price
                : 0);
            console.log({ taxAmount, netValue }, `taxamount`);
            data.taxAmount = taxAmount;
            data.taxAfterDiscount = taxAfterDiscount ? taxAfterDiscount : 0;
            data.netValue = netValue;
            data.taxGroup = taxGroup;
            data.totalAfterDiscount = netValueAfterDiscount;
          }
        });
        setMappedItems(tableItemData);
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

  const deleteItems = async (itemId: any, e: any) => {
    e.preventDefault();

    if (tableItemData.length > 1) {
      let newTableItemData = tableItemData.filter(
        (value: any) => value.itemId !== itemId
      );
      setTableItemData(newTableItemData);
    } else {
      setAlertMessageStatus(true);
      setAlertMessage("you cannot delete all items...!");
    }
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

  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    if (itemId === tableItemData[idx]?.itemId) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;

      if (tableItemData[idx].discountApliedIn === "%") {
        tableItemData[idx].priceAfterDiscount =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity -
          (tableItemData[idx].unitPrice *
            tableItemData[idx].quantity *
            tableItemData[idx].discount) /
            100;

        tableItemData[idx].price =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      } else if (tableItemData[idx].discountApliedIn === "₹") {
        tableItemData[idx].priceAfterDiscount =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity -
          tableItemData[idx].discount;
        tableItemData[idx].price =
          tableItemData[idx].unitPrice * tableItemData[idx].quantity;
      } else {
        tableItemData[idx].price =
          tableItemData[idx]?.unitPrice * tableItemData[idx]?.quantity;
      }
    }
    // setMappedItems([...mappedItems])
    setTableItemData([...tableItemData]);
  };

  const quantityDecrementhanler = async (idx: any) => {
    let tableData = [...tableItemData];
    if (tableData[idx].quantity > 1) {
      tableData[idx].quantity = tableData[idx]?.quantity - 1;
      if (tableData[idx].discountApliedIn === "%") {
        tableData[idx].priceAfterDiscount =
          tableData[idx].unitPrice * tableData[idx].quantity -
          (tableData[idx].unitPrice *
            tableData[idx].quantity *
            tableData[idx].discount) /
            100;

        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;

        // tableData[idx].price =
        //   tableData[idx].unitPrice * tableData[idx].quantity -
        //   tableData[idx].unitPrice * tableData[idx].quantity;
      } else if (tableData[idx].discountApliedIn === "₹") {
        tableData[idx].priceAfterDiscount =
          tableData[idx].unitPrice * tableData[idx].quantity -
          tableData[idx].discount;
        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;
        //   tableData[idx].price =
        //     tableData[idx].unitPrice * tableData[idx].quantity;
      } else {
        tableData[idx].price =
          tableData[idx].unitPrice * tableData[idx].quantity;
      }
    }
    setTableItemData(tableData);
  };

  const checkBoxHandler = (e: any, context: any) => {
    if (e.target.checked) {
      tableItemData.map((items: any) => {
        // if (items.itemId === context.itemId) {
        //   tableItemData[idx].isCancelled = true;
        //   setTableItemData([...tableItemData]);
        // }
        setTableItemData([...tableItemData]);
        console.log(setTableItemData, "checkeddata");
      });
    }
    // else {
    //   tableItemData.map((items: any, idx: any) => {
    //     if (items.itemId === context.itemId) {
    //       tableItemData[idx].isCancelled = false;
    //       setTableItemData([...tableItemData]);
    //     }
    //   });
    // }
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
  // const multipleLineItems = (cb) => {
  //   return cb();
  // };

  return (
    <>
      <div>
        <div>
          {/* {
        multipleLineItems(() => {
          const row = [];
          for (var i = 0; i < 5; i++) {
            row.push(<p key={i}>{i}</p>);
            return (  */}
          <div className="flex flex-col border ">
            {/* <div className="bg-white  border-b border-gray-200 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    {ApiData?.rateCardInfo?.rateCardName}
                  </h3>
                </div> */}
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
                        {isDiscountEnabled ? (
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                          >
                            Discounted Gross Value
                          </th>
                        ) : null}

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
                                {tableItemData[idx]?.quantity}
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
                              {console.log(
                                ApiData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT,
                                isDiscountEnabled,
                                "getting validation"
                              )}
                              {!isDiscountEnabled ? null : ApiData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {contest?.discountInfo?.isDiscountApplicable
                                    ? Number(
                                        contest?.priceAfterDiscount
                                          ? contest?.priceAfterDiscount
                                          : contest?.price
                                          ? contest?.price
                                          : 0
                                      )
                                    : "Not Aplicable"}
                                </td>
                              )}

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
                                  ? Math.round(contest.totalAfterDiscount)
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
                                        checkBoxHandler(e, contest)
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

                    {/* <thead>
                          <tr>INCLUSIONS</tr>
                        </thead>
                        <tbody>
                        {mappedItems ? (
                            mappedItems?.map((contest: any, idx: any) => {
                              <td> {contest?.inclusions?.[0]?.skuName}</td>
        
                            }
                            ) 
                            ) : "hi" }
                        </tbody> */}
                  </table>
                </div>

                {/* <thead>
                          <tr>INCLUSIONS</tr>
                        </thead>
                        <tbody>
                        {mappedItems ? (
                            mappedItems?.map((contest: any, idx: any) => {
                              <td> {contest?.inclusions?.[0]?.skuName}</td>
        
                            }
                            ) 
                            ) : "hi" }
                        </tbody> */}

                {mappedItems?.[0]?.itemType === "package" ? (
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
                                                      : "text-green-500"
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

          {/* //  );
        //  }
         // console.log("roww", row)
          
       // })
     // } */}
        </div>

        {mappedItems?.[0]?.itemType !== "package" ? (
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
                                    {contest?.itemName}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    {contest?.itemCode}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    1
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                    <input
                                      type="checkbox"
                                      //checked={contest?.checked}
                                      // checked={
                                      //   incLineitems?.filter(
                                      //     (items: any) =>
                                      //       items?.itemId ===
                                      //       inc.skuId
                                      //   )?.[0]?.isChecked
                                      //     ? incLineitems?.filter(
                                      //         (items: any) =>
                                      //           items?.itemId ===
                                      //           inc.skuId
                                      //       )?.[0]?.isChecked
                                      //     : inc?.checked
                                      //   // inc?.checked === true
                                      //   //   ? "checked"
                                      //   //   : ""
                                      // }
                                      onClick={(e) => {
                                        orderItemsChange(idx, orderItems, e);
                                        // ordersList(selectedOrderItems)
                                      }}
                                      // id="selectItem"
                                      // name="selectItem"
                                    />
                                  </td>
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
        ) : null}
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

      {/* <button
        type="button"
        //  onClick={}
        className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Get checked values
      </button> */}
    </>
  );
};
export default ItemsList;
