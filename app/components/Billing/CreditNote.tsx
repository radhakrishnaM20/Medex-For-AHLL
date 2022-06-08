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
  const [patientInfo, setPatientInfo] = useState();
  const [amountToRefundToPatient, setamountToRefundToPatient] = useState(0);
  const [amountToRefundToEmployer, setamountToRefundToEmployer] = useState(0);
  const [lineItemsData, setLineItemsData] = useState([]);
  const [patientPaidAmount, setPatientPaidAmount] = useState(0);
  const [selectedItemPrice, setSelectedItemPrice] = useState(0);

  const router = useRouter();
  const orderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  //calling orderId service
  const getOrderIdDetails = async () => {
    const getDataFromOrderId = await AHLLBilling.getOrdersByOrderId(
      orderId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setOrderData(getDataFromOrderId?.data?.orders);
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

    const getStatusFromFulfilment = await fulfillmentService.listFulfillments(
      orderId
    );
    console.log(getStatusFromFulfilment, "get status from fulfilment");
  };
  console.log(orderData, "api data in cancel refund");
  useEffect(() => {
    getOrderIdDetails();
  }, [orderId]);
  console.log(patientPaidAmount, "orders data");
  let line: any;
  //itemcheck funtion of checkbox
  const onItemCheck = (e: any, items: any) => {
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

    let tempList = orderData?.lineItems;
    tempList.map((selectedItem: any) => {
      if (selectedItem?.itemId === items?.itemId) {
        if (e.target.checked) {
          let updateRefundAmountToPatient: any = orderData?.employerInfo
            ?.sponsorshipPercent
            ? amountToRefundToPatient +
              Number(items?.price) * items?.quantity -
              (Number(items?.price) *
                items?.quantity *
                Number(orderData?.employerInfo?.sponsorshipPercent)) /
                100
            : amountToRefundToPatient +
              Number(items?.price) * Number(items?.quantity);
          setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));
          setSelectedItemPrice(
            Number(items?.price) * items?.quantity + selectedItemPrice
          );

          let updateRefundableAmountToEmployer: any =
            amountToRefundToEmployer +
            (Number(items?.price) *
              items?.quantity *
              Number(orderData?.employerInfo?.sponsorshipPercent)) /
              100;
          setamountToRefundToEmployer(
            Math.round(updateRefundableAmountToEmployer)
          );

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
          let updateRefundAmountToPatient: any = orderData?.employerInfo
            ?.sponsorshipPercent
            ? Number(amountToRefundToPatient) -
              (Number(items?.price) * items?.quantity -
                (Number(items?.price) *
                  Number(orderData?.employerInfo?.sponsorshipPercent)) /
                  100)
            : Number(amountToRefundToPatient) -
              Number(items?.price) * items?.quantity;
          setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));
          setSelectedItemPrice(
            selectedItemPrice - items?.unitPrice * items?.quantity
          );

          let updateRefundableAmountToEmployer: any =
            amountToRefundToEmployer -
            (Number(items?.price) *
              Number(orderData?.employerInfo?.sponsorshipPercent)) /
              100;

          setamountToRefundToEmployer(
            Math.round(updateRefundableAmountToEmployer)
          );
        }
      }
    });
  };
  console.log(selectedItemPrice, "selectedItemPrice ");
  console.log(patientPaidAmount, "patient paid amount");

  //schema for creating creditNote
  const creditNoteShema = {
    invoiceId: "",
    orderId: orderId,
    clientId: "",
    status: "",
    customerInfo: {
      medexUid: orderData?.customerInfo?.medexUid,
      appUserId: orderData?.customerInfo?.appUserId,
      appUserDisplayId: orderData?.customerInfo?.appUserDisplayId,
      fullName: orderData?.customerInfo?.fullName,
      age: "",
      gender: "",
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
    notes: "",
  };
  console.log(amountToRefundToPatient, "amountToRefundToPatient");
  //create new credit note service
  const createCredit = () => {
    console.log(creditNoteShema, "creditNoteShema");
    const result = creditNoteService.createCreditNote(creditNoteShema);
    console.log(result, "post schema of credit");
  };
  console.log(amountToRefundToPatient, "amount to refund to patient");
  return (
    <div>
      <Billinfo patientDetails={patientInfo} />
      {orderData?.employerInfo?.employerAgreementId ? (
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
                {orderData?.employerInfo?.employerAgreementId}
              </span>
            </h1>
            <h1 className="font-bold mr-4">
              Sponsorship Percentage:{" "}
              <span className="font-light ml-2">
                {orderData?.employerInfo?.sponsorshipPercent}%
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
                className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
              >
                SL. NO
              </th>
              <th
                scope="col"
                className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
              >
                Group
              </th>
              <th
                scope="col"
                className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
              >
                Sub Group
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
              <th
                scope="col"
                className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
              >
                STATUS
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
              >
                {/* <input
                  type="checkbox"
                  className="form-check-input  appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 cursor-pointer"
                /> */}
                <span>Select All</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orderData?.lineItems?.map((items: any, idx: any) => (
              <tr key={idx}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {idx + 1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {items?.group?.groupName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {items?.subGroup?.subGroupName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {items?.itemName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {items?.price}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {items?.quantity}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  Open
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <input
                    className="form-check-input  appearance-none h-4 w-4 border border-gray-300 rounded-sm bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none transition duration-200 mt-1 align-top bg-no-repeat bg-center bg-contain float-left mr-2 "
                    type="checkbox"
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
            {orderData?.employerInfo?.employerAgreementId
              ? amountToRefundToEmployer
              : 0}
          </span>
        </h1>
        <h1 className="mr-4">
          Customer To Refund :{" "}
          <span className="">
            {/* {orderData?.payments
              ? Number(orderData?.customerToPay) ===
                Number(amountToRefundToPatient)
                ? orderData?.payments?.reduce(function (
                    accumulator: any,
                    item: any
                  ) {
                    return (
                      Number(accumulator) + Number(item?.paymentAmount) / 100
                    );
                  },
                  0)
                : 0
              : 0} */}
            {selectedItemPrice === 0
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
      <div className=" flex justify-end m-8">
        <button
          onClick={createCredit}
          className="bg-blue-500 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
        >
          Create Credit
        </button>
      </div>
    </div>
  );
}

export default CreditNote;
