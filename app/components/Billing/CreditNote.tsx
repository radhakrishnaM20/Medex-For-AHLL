//@ts-nocheck
import React, { useEffect } from "react";
import Billinfo from "./Billinfo";
import AHLLBilling from "../../services/ahllbilling.service";
import fulfillmentService from "../../services/fulfillment.service";
import creditNoteService from "../../services/creditNote.service";
import { useAppSelector } from "../../redux/hooks";
import { useState } from "react";
import { useRouter } from "next/router";

function CreditNote() {
  const [orderData, setOrderData] = useState();
  const [creditNoteData, setCreditNoteData] = useState();
  const [patientInfo, setPatientInfo] = useState();
  const [amountToRefundToPatient, setamountToRefundToPatient] = useState(0);
  const [amountToRefundToEmployer, setamountToRefundToEmployer] = useState(0);
  const [lineItemsData, setLineItemsData] = useState([]);
  const [orderDataLineItems, setOrderDataLineItems] = useState([]);
  const [patientPaidAmount, setPatientPaidAmount] = useState(0);
  const [selectedItemPrice, setSelectedItemPrice] = useState(0);
  const [creditNoteStatus, setCreditNoteStatus] = useState("");
  const [fullfillmentStatus, setFulfillmentStatus] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [remarks, setRemarks] = useState("");
  const [cancelledItems, setCancelItems] = useState([]);
  const router = useRouter();
  const orderId: any = router.query.orderId;
  const creditNoteId: any = router.query.creditNoteId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  
  const [orderLineItem, setOrderLineItem] = useState([]);
  const current = new Date();
  const [ corporatePercentage , setCorporatePercentage]=useState(0)
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;
  const dateStr = currentDate;
  const date = new Date(dateStr);
  const timestampInMs = date.getTime();
  const unixTimestamp = Math.floor(timestampInMs / 1000);

  //==================================calling orderId service=============================
  const getOrderIdDetails = async () => {
    let creditNoteData;
    let orderIdFromCreditNote;

    const fulfillmentList = await fulfillmentService.listFulfillments(orderId);
    console.log(fulfillmentList, "fulfillment list");
    setFulfillmentStatus(fulfillmentList?.data?.fulfillments[0]?.status);
    //=====================================Credit Note Data By Credit Note id========================
    if (creditNoteId) {
      const getCreditNoteData =
        await creditNoteService.getCreditNoteByCrditNoteId(
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          creditNoteId
        );
      creditNoteData = getCreditNoteData?.data?.CreditNote;
      console.log(getCreditNoteData?.data?.CreditNote, "getCreditNoteData");
      setCreditNoteData(getCreditNoteData?.data?.CreditNote);
      orderIdFromCreditNote = getCreditNoteData?.data?.CreditNote?.orderId;
      // setOrderIdFromCreditNote(orderIdFromCreditNote);
    }

    //==================================Credit Note Data By OrderId==================================
    const getDataFromOrderId =
    await AHLLBilling.getOrdersByOrderId(
      orderId ? orderId : orderIdFromCreditNote,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setCorporatePercentage(getDataFromOrderId?.data?.orders?.agreementInfo?.sponsorshipPercent?getDataFromOrderId?.data?.orders?.agreementInfo?.sponsorshipPercent:0);
    console.log(`${corporatePercentage}-${getDataFromOrderId?.data?.orders?.agreementInfo?.sponsorshipPercent}`,"corporate percentage")
    console.log(getDataFromOrderId,"get data from order id")
    
      let lineItems=[]
     
      setOrderData(getDataFromOrderId?.data?.orders);

    getDataFromOrderId?.data?.orders?.lineItems?.map((contest) => {

       let orderLineItems = {
        itemId: contest?.itemId,
        itemName: contest?.itemName,
        unitPrice: contest?.unitPrice,
        price: contest?.price,
        quantity: contest?.quantity,
        group: {
          groupId: contest?.group?.groupId,
          groupName: contest?.group?.groupName,
        },
        subGroup: {
          subGroupId: contest?.subGroup?.subGroupId,
          subGroupName: contest?.subGroup?.subGroupName,
        },
        remarks: contest?.remarks,
        isCancelled: contest?.isCancelled,
      };
      lineItems.push(orderLineItems)
      console.log(orderLineItems,"orderLineItems")
    });
   
    setOrderLineItem(lineItems);
    console.log(orderLineItem, "order line item befor chec");
    setPatientInfo(getDataFromOrderId?.data?.orders?.customerInfo);

    let patientPaid = getDataFromOrderId?.data?.orders?.payments
      ? getDataFromOrderId?.data?.orders?.payments?.reduce(function (
          accumulator: any,
          item: any
        ) {
          return Number(accumulator) + Number(item?.paymentAmount) / 100;
        },
        0)
      : 0;
    setPatientPaidAmount(Math.round(patientPaid));

    // const getStatusFromFulfilment = await fulfillmentService.listFulfillments(
    //   orderId
    // );

    let cancelledItems = [];
    const selectedRateCardList: any =
      getDataFromOrderId?.data?.orders?.lineItems.filter((item) =>
        creditNoteData?.lineItems?.some(
          (creditData: any) => creditData?.itemId === item?.itemId
        )
      );



    (selectedRateCardList || []).forEach((items: any) => {
      items.checked = true;
      let updateRefundAmountToPatient: any = Number(
        corporatePercentage>0
      )
        ? amountToRefundToPatient +
          Number(items?.unitPrice) * items?.quantity -
          (Number(items?.unitPrice) *
            items?.quantity *
            Number(
              corporatePercentage
            )) /
            100
        : //0+500-(500*22/100)
          amountToRefundToPatient +
          Number(items?.unitPrice) * Number(items?.quantity);
      setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));
      setSelectedItemPrice(
        Number(items?.price) * items?.quantity + selectedItemPrice
      );

      let updateRefundableAmountToEmployer: any =
        amountToRefundToEmployer +
        (Number(items?.unitPrice) *
          items?.quantity *
          Number(
            getDataFromOrderId?.data?.orders?.agreementInfo?.sponsorshipPercent
          )) /
          100;
      setamountToRefundToEmployer(Math.round(updateRefundableAmountToEmployer));
      console.log(updateRefundableAmountToEmployer,"update amount to refund to empollyer")

      let lineItems = {
        itemId: items?.itemId,
        itemName: items?.itemName,
        unitPrice: items?.unitPrice,
        price: items?.price,
        quantity: items?.quantity,
        group: {
          groupId: items?.group?.groupId,
          groupName: items?.group?.groupName,
        },
        subGroup: {
          subGroupId: items?.subGroup?.subGroupId,
          subGroupName: items?.subGroup?.subGroupName,
          remarks: "",
        },
      };

      lineItemsData.push(lineItems);
      setLineItemsData(lineItemsData);
    });

    // const gettingCancelledItems =
    //   getDataFromOrderId?.data?.orders?.lineItems.map((contes: any) => {
    //     creditNoteData?.lineItems.map((creditData: any) => {
    //       if (creditData?.itemId === contes?.itemId) {
    //         contes.checked = true;
    //         cancelledItems.push(contes);
    //         // let updateRefundAmountToPatient: any = getDataFromOrderId?.data
    //         //   ?.orders?.employerInfo?.sponsorshipPercent
    //         //   ? amountToRefundToPatient +
    //         //     Number(contes?.price) * contes?.quantity -
    //         //     (Number(contes?.price) *
    //         //       contes?.quantity *
    //         //       Number(
    //         //         getDataFromOrderId?.data?.orders?.employerInfo
    //         //           ?.sponsorshipPercent
    //         //       )) /
    //         //       100
    //         //   : amountToRefundToPatient +
    //         //     Number(contes?.price) * Number(contes?.quantity);
    //         // setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));

    //         // setCancelItems(cancelledItems);
    //       }
    //       // setCancelItems(cancelledItems);
    //     });
    //   });
    setCancelItems(selectedRateCardList);
  };
  useEffect(() => {
    getOrderIdDetails();
    
  }, [orderId, loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  console.log(cancelledItems, "cancelled items");

  //getting value from remarks field
  const settingRemarks = (e: any) => {
 
    setRemarks(e.target.value);
    orderData.cancelInfo={
      cancelledAt: unixTimestamp,
      cancelledBy: "",
      cancelReason:remarks,
      description: "",
    };
    orderData.closedInfo={
      closedAt: unixTimestamp,
      closedBy: "",
      description: remarks,
    };
  };

  console.log(cancelledItems, "cancelled items");

  //===============================itemcheck funtion of checkbox==========================
  const onItemCheck = (e: any, items: any) => {
    console.log(items, "selected item from order id");

    let tempList = [...orderData?.lineItems];

    let lineItems = [
      {
        itemId: "",
        itemName: "",
        unitPrice: "",
        price: "",
        quantity: "",
        group: { groupId: "", groupName: "" },
        subGroup: { subGroupId: "", subGroupName: "", remarks: "" },
      },
    ];

    tempList.map((selectedItem: any, idx: any) => {
      if (selectedItem?.itemId === items?.itemId) {
        orderLineItem[idx].isCancelled = e.target.checked;
        setOrderLineItem(orderLineItem);
        if (e.target.checked) {
          console.log(selectedItem, "selected item on check");
          // checkedItems.push([...selectedItem]);
          selectedItems.push(selectedItem);
          setSelectedItems(setSelectedItems);

          let updateRefundAmountToPatient: any = patientPaidAmount
            ? corporatePercentage>0
              ? 
              amountToRefundToPatient +
                Number(items?.unitPrice) * items?.quantity -
                (Number(items?.unitPrice) *
                  items?.quantity *
                  Number(corporatePercentage)) /
                  100
              : amountToRefundToPatient +
                Number(items?.unitPrice) * Number(items?.quantity)
            : amountToRefundToPatient+ Number(items?.unitPrice) * Number(items?.quantity)-Number(items?.unitPrice) * Number(items?.quantity)*corporatePercentage/100;

          setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));
          setSelectedItemPrice(
            Number(items?.price) * items?.quantity + selectedItemPrice
          );

          let updateRefundableAmountToEmployer: any =
            amountToRefundToEmployer +
            (Number(items?.price) *
              items?.quantity *
              Number(orderData?.agreementInfo?.sponsorshipPercent)) /
              100;
          setamountToRefundToEmployer(
            Math.round(updateRefundableAmountToEmployer)
          );
          console.log(updateRefundableAmountToEmployer,"update refund amount to employer")

          /* let patientToRefund =
            selectedItemPrice === 0
              ? 0
              : orderData?.totalAmount - selectedItemPrice > 0
              ? orderData?.totalAmount -
                  selectedItemPrice -
                  (orderData?.totalAmount - selectedItemPrice) *
                    (Number(orderData?.employerInfo?.sponsorshipPercent) /
                      100) >
                patientPaidAmount
                ? Math.round(
                    patientPaidAmount -
                      (orderData?.totalAmount -
                        selectedItemPrice -
                        (orderData?.totalAmount - selectedItemPrice) *
                          (Number(orderData?.employerInfo?.sponsorshipPercent) /
                            100)) <=
                      0
                      ? 0
                      : orderData?.totalAmount -
                          selectedItemPrice -
                          (orderData?.totalAmount - selectedItemPrice) *
                            (Number(
                              orderData?.employerInfo?.sponsorshipPercent
                            ) /
                              100) -
                          patientPaidAmount
                  )
                : Math.round(
                    patientPaidAmount -
                      (orderData?.totalAmount -
                        selectedItemPrice -
                        (orderData?.totalAmount - selectedItemPrice) *
                          (Number(orderData?.employerInfo?.sponsorshipPercent) /
                            100))
                  )
              : Math.round(
                  patientPaidAmount -
                    (orderData?.totalAmount - selectedItemPrice)
                );

          console.log(patientToRefund, "patient to refund on item check");
          */

          lineItems = {
            itemId: items?.itemId,
            itemName: items?.itemName,
            unitPrice: items?.unitPrice,
            price: items?.price,
            quantity: items?.quantity,
            group: {
              groupId: items?.group?.groupId,
              groupName: items?.group?.groupName,
            },
            subGroup: {
              subGroupId: items?.subGroup?.subGroupId,
              subGroupName: items?.subGroup?.subGroupName,
              remarks: "",
            },
          };

          lineItemsData.push(lineItems);
          setLineItemsData(lineItemsData);
        } else {
          let updateRefundAmountToPatient: any = corporatePercentage>0
            ? Number(amountToRefundToPatient) -
              (Number(items?.price) * items?.quantity -
                (Number(items?.price) *
                corporatePercentage) /
                  100)
            : Number(amountToRefundToPatient) -
              Number(items?.price) * items?.quantity;
          setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));
          setSelectedItemPrice(
            selectedItemPrice - items?.unitPrice * items?.quantity
          );
          selectedItems.splice(selectedItem?.itemId, 1);
          // setSelectedItems([...selectedItem]);

          let updateRefundableAmountToEmployer: any =
            amountToRefundToEmployer -
            (Number(items?.price) *
              Number(orderData?.agreementInfo?.sponsorshipPercent)) /
              100;

          setamountToRefundToEmployer(
            Math.round(updateRefundableAmountToEmployer)
          );
        }
      }
    });
    orderData.lineItems = [];
    orderData.lineItems = orderLineItem;
   
    
    // setOrderData(orderData);
    console.log(orderLineItem, "order line item in order line item");
    console.log(orderData, "order data on itemcheck");
  };
  console.log(amountToRefundToEmployer,"updateRefundableAmountToEmployer")
  console.log(patientPaidAmount, "checked items");
  console.log(selectedItemPrice, "selected item price in itemcheck");
  console.log(selectedItems, "selected items for invoice");

  //==================================schema for creating creditNote==========================
  const creditNoteShema = {
    invoiceId: "",
    orderId: orderId,
    clientId: "",
    status: creditNoteStatus,
    customerInfo: {
      medexUid: orderData?.customerInfo?.medexUid,
      appUserId: orderData?.customerInfo?.appUserId,
      appUserDisplayId: orderData?.customerInfo?.appUserDisplayId,
      fullName: orderData?.customerInfo?.fullName,
      age: orderData?.customerInfo?.age ? orderData?.customerInfo?.age : "",
      gender: orderData?.customerInfo?.gender
        ? orderData?.customerInfo?.gender
        : "",
      email: orderData?.customerInfo?.email,
      phone: orderData?.customerInfo?.phone,
      address: orderData?.customerInfo?.address,
      uhid: "",
    },
    employerInfo: {
      employerId: orderData?.employerInfo?.employerId
        ? orderData?.employerInfo?.employerId
        : "",
      employerName: orderData?.employerInfo?.employerName
        ? orderData?.employerInfo?.employerName
        : "",
      employeeIdentityDocuments: ["", ""],
    },
    facilityInfo: {
      facilityId: orderData?.facilityInfo?.facilityId,
      facilityName: orderData?.facilityInfo?.facilityName,
      facilityType: "",
    },
    lineItems: lineItemsData,
    templateInfo: { templateId: "", templateName: "" },
    notes: remarks,
    totalAmount: orderData?.totalAmount,
    // creditAmount: number,
    // creditTo: {
    //   name: string,
    //   address: string,
    //   clientType: CLIENT_TYPE,
    // },
  };

  const orderSchema = {
    order: orderData,
    creditNote: creditNoteShema,
  };

  console.log(orderSchema, "orderSchema");
  console.log(selectedItemPrice,"selected item price")
  console.log(amountToRefundToPatient, "amountToRefundToPatient");
  console.log(patientPaidAmount, "patient paid amount");
  //create new credit note service
  // const createCredit = () => {
  //   creditNoteService.createCreditNote(creditNoteShema);
  //   alert("Credit Note created successfully");
  //   router.push("creditNoteList");
  // };

  const updateOrder = () => {
    if(remarks && creditNoteStatus){
      AHLLBilling.updateOrdersData(orderSchema, orderId);
      alert("updated successfully");
    }else{
      alert("Please fill the remarks and credit note status properly")
    }
   
    console.log(orderSchema,"order shema after call")
  };
  console.log(remarks,"remarks value")
  console.log(orderData, "order data");
  console.log(creditNoteStatus, "status");
  console.log(amountToRefundToPatient, "amountToRefundToPatient");
  console.log(corporatePercentage,"corporate percentage")


  return (
    <div>
      <Billinfo patientDetails={patientInfo} />
      {orderData?.employerInfo?.employerId ? (
        <div className="shadow-lg  w-full mt-4 ">
          <div className="flex justify-between">
            <h1 className="font-bold ml-4">
              Employer Name:{" "}
              <span className="font-light ml-2">
                {orderData?.employerInfo?.employerName}
              </span>
            </h1>
            <h1 className="font-bold">
              Employer Id:{" "}
              <span className="font-light ml-2">
                {orderData?.agreementInfo?.agreementId}
              </span>
            </h1>
            <h1 className="font-bold mr-4">
              Sponsorship Percentage:{" "}
              <span className="font-light ml-2">
                {orderData?.agreementInfo?.sponsorshipPercent}%
              </span>
            </h1>
          </div>
        </div>
      ) : null}
      <div className="mt-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-200">
            <tr>
              <th
                scope="col"
                className="px-2 py-3  text-xs font-medium text-gray-600  tracking-wider"
              >
                SL. NO
              </th>
              <th
                scope="col"
                className="px-2 py-3  text-xs font-medium text-gray-600  tracking-wider"
              >
                Group
              </th>
              <th
                scope="col"
                className="px-2 py-3  text-xs font-medium text-gray-600  tracking-wider"
              >
                Sub Group
              </th>
              <th
                scope="col"
                className="px-2 py-3  text-xs font-medium text-gray-600  tracking-wider"
              >
                ITEM Details
              </th>
              <th
                scope="col"
                className="px-2 py-3  text-xs font-medium text-gray-600  tracking-wider"
              >
                UNIT PRICE
              </th>

              <th
                scope="col"
                className="px-2 py-3  text-xs font-medium text-gray-600  tracking-wider"
              >
                QUANTITY
              </th>
              <th
                scope="col"
                className="px-2 py-3  text-xs font-medium text-gray-600  tracking-wider"
              >
                STATUS
              </th>
              <th
                scope="col"
                className="px-6 py-3  text-xs font-medium text-gray-500 uppercase tracking-wider flex"
              >
                <span>Select </span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orderData?.lineItems?.map((items: any, idx: any) => (
              <tr key={idx}>
                <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                  {idx + 1}
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                  {items?.group?.groupName}
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                  {items?.subGroup?.subGroupName}
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                  {items?.itemName}
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                  {items?.price}
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                  {items?.quantity}
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                  {fullfillmentStatus ? fullfillmentStatus : "Open"}
                </td>
                <td className="px-6 py-4  whitespace-nowrap text-sm text-gray-500">
                  <input
                    className="form-check-input  appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 "
                    type="checkbox"
                    checked={items?.checked}
                    disabled={items?.checked}
                    onChange={(e) => onItemCheck(e, items)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className=" mt-8 flex justify-between">
        <h1 className="ml-4">
          Total Amount : <span className="">{orderData?.totalAmount}</span>
        </h1>
        <h1 className="ml-4">
          Sponsor Paid Amount :{" "}
          <span className="">{orderData?.employerToPay}</span>
        </h1>
        <h1>
          Patient Paid Amount :
          {orderData?.payments
            ? orderData?.payments?.reduce(function (
                accumulator: any,
                item: any
              ) {
                return Number(accumulator) + Number(item?.paymentAmount) / 100;
              },
              0)
            : 0}
        </h1>
        <h1 className="ml-4">
          Pending Amount :
          {orderData?.payments
            ? Number(orderData?.customerToPay) -
              orderData?.payments?.reduce(function (
                accumulator: any,
                item: any
              ) {
                return Number(accumulator) + Number(item?.paymentAmount) / 100;
              },
              0)
            : Number(orderData?.customerToPay) - patientPaidAmount}
        </h1>
        <h1>
          Sponsor To Refund :{" "}
          <span className="">
            {orderData?.agreementInfo?.sponsorshipPercent
              ? amountToRefundToEmployer
              : 0}
          </span>
        </h1>
        <h1 className="mr-4">
          Customer To Refund :{" "}
          <span className="">
            {selectedItemPrice === 0
              ? 0
              : orderData?.totalAmount - selectedItemPrice > 0
              ? orderData?.totalAmount -
                  selectedItemPrice -(orderData?.agreementInfo?.sponsorshipPercent?
                  (orderData?.totalAmount - selectedItemPrice) *
                    (Number(orderData?.agreementInfo?.sponsorshipPercent) /
                      100) >
                patientPaidAmount:0)
                ? Math.round(
                    patientPaidAmount -
                      (orderData?.totalAmount -
                        selectedItemPrice -(orderData?.agreementInfo?.sponsorshipPercent?
                        (orderData?.totalAmount - selectedItemPrice) *
                          (Number(orderData?.agreementInfo?.sponsorshipPercent) /
                            100):0)) <=
                      0
                      ? 0
                      : orderData?.totalAmount -
                          selectedItemPrice -(orderData?.agreementInfo?.sponsorshipPercent?
                          (orderData?.totalAmount - selectedItemPrice) *
                            (Number(
                              orderData?.agreementInfo?.sponsorshipPercent
                            ) /
                              100):0) -
                          patientPaidAmount
                  )
                : Math.round(
                    patientPaidAmount -
                      (orderData?.totalAmount -
                        selectedItemPrice -(orderData?.agreementInfo?.sponsorshipPercent?
                        (orderData?.totalAmount - selectedItemPrice) *
                          (Number(orderData?.agreementInfo?.sponsorshipPercent) /
                            100):0))
                  )
              : Math.round(
                  patientPaidAmount -
                    (orderData?.totalAmount - selectedItemPrice)
                )}
          </span>
        </h1>
        <h1 className="mr-4">
          Customer To Pay :{}
          <span className="">
            {orderData?.payments
              ? Number(orderData?.customerToPay) -
                  Number(amountToRefundToPatient) -
                  orderData?.payments?.reduce(function (
                    accumulator: any,
                    item: any
                  ) {
                    return (
                      Number(accumulator) + Number(item?.paymentAmount) / 100
                    );
                  },
                  0) <=
                0
                ? 0
                : Number(orderData?.customerToPay) -
                  Number(amountToRefundToPatient) -
                  orderData?.payments?.reduce(function (
                    accumulator: any,
                    item: any
                  ) {
                    return (
                      Number(accumulator) + Number(item?.paymentAmount) / 100
                    );
                  },
                  0)
              : orderData?.customerToPay - amountToRefundToPatient}
          </span>
        </h1>
      </div>

      <div className="flex ml-2 mt-8">
        <p className="mt-2">Credit Note Status:</p>
        <select
          // defaultValue={}
          onChange={(e) => setCreditNoteStatus(e.target.value)}
          className="ml-2 mb-2 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
        >
          <option hidden>Select One</option>
          <option>initiated</option>
          <option>refunded</option>
        </select>
        <div className="flex ml-8 ">
          <p className="mt-3">Remarks:</p>
          <input
            onChange={(e) => settingRemarks(e)}
            className=" form-control
            block
            w-full
            px-3
            mt-2
            ml-2
            h-8
            py-1.5
            text-base
            font-normal
            text-gray-700
            bg-white bg-clip-padding
            border border-solid border-gray-300
            rounded
            transition
            ease-in-out
            m-0
            focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none
    "
          />
        </div>
      </div>
      <div className=" flex justify-end m-8">
        <button
          onClick={updateOrder}
          className="bg-blue-500 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
        >
          Submit
        </button>
      </div>
    </div>
  );
}

export default CreditNote;
