import React, { useEffect } from "react";
import Billinfo from "./Billinfo";
import AHLLBilling from "../../services/ahllbilling.service";
import fulfillmentService from "../../services/fulfillment.service";
import { useAppSelector } from "../../redux/hooks";
import { useState } from "react";
import { useRouter } from "next/router";

function CreditNote() {
  const [orderData, setOrderData] = useState();
  const [patientInfo, setPatientInfo] = useState();
  const [amountToRefundToPatient, setamountToRefundToPatient] = useState(0);
  const [amountToRefundToEmployer, setamountToRefundToEmployer] = useState(0);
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
    let refundAmount = getDataFromOrderId?.data?.orders?.totalAmount;
    // setamountToRefundToPatient(refundAmount);
    const getStatusFromFulfilment = await fulfillmentService.listFulfillments(
      orderId
    );
    console.log(getStatusFromFulfilment, "get status from fulfilment");
  };
  console.log(orderData, "api data in cancel refund");
  useEffect(() => {
    getOrderIdDetails();
  }, [orderId]);

  //itemcheck funtion of checkbox
  const onItemCheck = (e: any, items: any) => {
    let tempList = orderData?.lineItems;
    tempList.map((selectedItem: any) => {
      if (selectedItem?.itemId === items?.itemId) {
        if (e.target.checked) {
          let updateRefundAmountToPatient: any =
            amountToRefundToPatient +
            Number(items?.price) * items?.quantity -
            (Number(items?.price) *
              items?.quantity *
              Number(orderData?.employerInfo?.sponsorshipPercent)) /
              100;
          setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));

          let updateRefundableAmountToEmployer: any =
            amountToRefundToEmployer +
            (Number(items?.price) *
              items?.quantity *
              Number(orderData?.employerInfo?.sponsorshipPercent)) /
              100;
          setamountToRefundToEmployer(
            Math.round(updateRefundableAmountToEmployer)
          );
          console.log(Number(orderData?.customerToPay), "customer to pay");
          console.log(
            orderData?.payments?.reduce(function (accumulator: any, item: any) {
              return Number(accumulator) + Number(item?.paymentAmount) / 100;
            }, 0),
            "paid amount"
          );
          console.log(
            Math.round(updateRefundAmountToPatient),
            "refund to patient"
          );
        } else {
          let updateRefundAmountToPatient: any =
            Number(amountToRefundToPatient) -
            (Number(items?.price) -
              (Number(items?.price) *
                Number(orderData?.employerInfo?.sponsorshipPercent)) /
                100);
          setamountToRefundToPatient(Math.round(updateRefundAmountToPatient));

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
    console.log(e, "e value from checkbox");
  };
  return (
    <div>
      <Billinfo patientDetails={patientInfo} />
      <div className="border  w-full mt-4 ">
        <h1>Employer Details</h1>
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
          {orderData?.payments?.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.paymentAmount) / 100;
          }, 0)}
        </h1>
        <h1 className="ml-4">
          Pending Amount :
          {Number(orderData?.customerToPay) -
            orderData?.payments?.reduce(function (accumulator: any, item: any) {
              return Number(accumulator) + Number(item?.paymentAmount) / 100;
            }, 0)}
        </h1>
        <h1>
          Sponsor To Refund :{" "}
          <span className="">{amountToRefundToEmployer}</span>
        </h1>
        <h1 className="mr-4">
          Customer To Refund :{" "}
          <span className="">
            {Number(orderData?.customerToPay) ===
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
              : 0}
          </span>
        </h1>
        <h1 className="mr-4">
          Customer To Pay :{}
          <span className="">
            {Number(orderData?.customerToPay) -
              Number(amountToRefundToPatient) -
              orderData?.payments?.reduce(function (
                accumulator: any,
                item: any
              ) {
                return Number(accumulator) + Number(item?.paymentAmount) / 100;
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
                0)}
          </span>
        </h1>
      </div>
    </div>
  );
}

export default CreditNote;
