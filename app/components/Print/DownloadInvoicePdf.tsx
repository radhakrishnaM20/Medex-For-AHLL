import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ahllbillingService from "../../services/ahllbilling.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";

const DownloadInvoicePdf = () => {
 
  const { authToken, facilityId, orderId }: any = useRouter().query;

  const [invoiceData, setInvoiceData] = useState<any>();
  const [payment, setPayment] = useState<any>();
  let localTotalPaidAmount = 0;

  useEffect(() => {
    const data = ahllbillingService
      .getOrderByOrderIdwithToken(orderId, facilityId, authToken)
      .then((response: any) => {
        setInvoiceData({ ...response?.data?.order });
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  let date, month, year;

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  var a = [
    "",
    "one ",
    "two ",
    "three ",
    "four ",
    "five ",
    "six ",
    "seven ",
    "eight ",
    "nine ",
    "ten ",
    "eleven ",
    "twelve ",
    "thirteen ",
    "fourteen ",
    "fifteen ",
    "sixteen ",
    "seventeen ",
    "eighteen ",
    "nineteen ",
  ];
  var b = [
    "",
    "",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
  ];

  function inWords(num: any) {
    if ((num = num?.toString())?.length > 9) return "overflow";
    let n: any = ("000000000" + num)
      .substr(-9)
      .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return;
    var str = "";
    str +=
      n[1] != 0
        ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) + "crore "
        : "";
    str +=
      n[2] != 0
        ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) + "lakh "
        : "";
    str +=
      n[3] != 0
        ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) + "thousand "
        : "";
    str +=
      n[4] != 0
        ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) + "hundred "
        : "";
    str +=
      n[5] != 0
        ? (str != "" ? "and " : "") +
          (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]]) +
          "only "
        : "";
    return str;
  }

  if (invoiceData?.payments) {
    localTotalPaidAmount = invoiceData?.payments?.reduce(
      (accumulator: any, item: any) => {
        console.log(
          Number(accumulator) + Number(item?.paymentAmount / 100),
          "accumulator"
        );
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  return (
    <>
      <div className="m-4">
        <div className="border border-gray-900"></div>
        <div className="flex flex-row">
          <div className="flex-col">
            <img
              className="h-20 w-60"
              src="https://media.istockphoto.com/photos/simple-image-of-a-striped-barcode-picture-id173843432?b=1&k=20&m=173843432&s=170667a&w=0&h=482TxKTS3fTxafjm_yqareubSl3SCZ5dEyY-BFoiwuM="
            />
          </div>
          <div className="flex-col ml-60 mt-5">
            <div className="font-black text-lg font-serif">Bill Of Supply</div>
          </div>
        </div>
        <div className="pt-4">
          <div className="grid grid-cols-4 gap-4 mt-2 mb-2">
            <div className="font-semibold text-xs font-serif">Name</div>
            <div className="text-xs">
              : {invoiceData?.customerInfo?.fullName}
            </div>
            <div className="font-serif font-semibold text-xs">Email</div>
            <div className="text-xs">: {invoiceData?.customerInfo?.email}</div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-2 mb-2">
            <div className="font-semibold text-xs font-serif">Age/Gender</div>
            <div className="text-xs">
              : {invoiceData?.customerInfo?.age} /{" "}
              {invoiceData?.customerInfo?.gender}{" "}
            </div>
            <div className="font-semibold text-xs font-serif">Date</div>
            <div className="text-xs">: {date + "/" + month + "/" + year}</div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-2 mb-2">
            <div className="font-semibold text-xs font-serif">Contact No</div>
            <div className="text-xs">: {invoiceData?.customerInfo?.phone}</div>
            <div className="font-semibold text-xs font-serif">Referred by</div>
            <div className="text-xs">
              :{" "}
              {invoiceData?.referralInfo?.referrerType == "Doctor"
                ? invoiceData?.referralInfo?.referrerName
                : "--"}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-1 mb-1">
            <div className="font-semibold text-xs font-serif">Address</div>
            <div className="text-xs">
              : {invoiceData?.customerInfo?.address}
            </div>
            <div className="font-semibold text-xs font-serif">Center</div>
            <div className="text-xs">
              : {invoiceData?.facilityInfo?.facilityName}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-1 mb-1 pb-4">
            <div className="font-semibold text-xs font-serif">UHID</div>
            <div className="text-xs">
              : {invoiceData?.customerInfo?.medexUid}{" "}
            </div>
            <div className="font-semibold text-xs font-serif">
              Referral Type
            </div>
            <div className="text-xs">
              :{" "}
              {invoiceData?.referralInfo?.referrerType == "Doctor"
                ? invoiceData?.referralInfo?.referrerType
                : "--"}
            </div>
          </div>
          <div>
            <table className="w-full">
              <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                <th className="font-serif font-semibold text-xs pt-1 pb-1 text-xs">
                  S.NO
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  Item Details
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  Unit Price
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  Quantity
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  Gross Value
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  Tax Amount
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  CGST Rate
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  SGST Rate
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  GIST Rate
                </th>
                <th className="pl-5 font-semibold text-xs font-serif">
                  Net Value
                </th>
              </thead>
              <tbody>
                {invoiceData?.lineItems?.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="pt-3 text-xs">{index + 1}</td>
                    <td className="pl-5 pt-3 text-xs">{item?.itemName}</td>
                    <td className="pl-5 text-xs"> {item?.unitPrice}</td>
                    <td className="pl-5 text-xs">{item?.quantity}</td>
                    <td className="pl-5 text-xs">
                      {item?.unitPrice * item?.quantity}
                    </td>
                    <td className="pl-5 text-xs"> {item?.taxAmount}</td>
                    {item?.taxGroup?.taxes[0].taxPercentage ? (
                      <td className="pl-5 text-xs">
                        {(item?.taxGroup?.taxes[0].taxPercentage / 100) *
                          item?.unitPrice *
                          item?.quantity}
                      </td>
                    ) : null}
                    {item?.taxGroup?.taxes[1].taxPercentage ? (
                      <td className="pl-5 text-xs">
                        {" "}
                        {(item?.taxGroup?.taxes[1].taxPercentage / 100) *
                          item?.unitPrice *
                          item?.quantity}
                      </td>
                    ) : null}
                    {item?.taxGroup?.taxes[2].taxPercentage ? (
                      <td className="pl-5 text-xs">
                        {" "}
                        {(item?.taxGroup?.taxes[2].taxPercentage / 100) *
                          item?.unitPrice *
                          item?.quantity}
                      </td>
                    ) : null}
                    <td className="pl-5 text-xs">{item?.netValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-10">
            <div>
              <div className="flex">
                <div className="border-t-2 pt-2 font-semibold text-xs border-b-2 ml-3 pr-16 border-gray-800">
                  Payments
                </div>
                <div className="border-t-2 pt-2 font-semibold text-xs border-b-2 ml-3 pr-28 border-gray-800">
                  Receipt No
                </div>
                <div className="border-t-2 pt-2 font-semibold text-xs border-b-2 ml-3 pr-20 border-gray-800">
                  Mode
                </div>
                <div className="border-t-2 pt-2 font-semibold text-xs border-b-2 ml-3 pr-20 border-gray-800">
                  Amount Paid
                </div>
              </div>
              {invoiceData?.payments?.map((data: any, idx:any) => (
                <div key={idx} className="flex mt-2">
                  <div className="ml-3 lg:w-28 sm:w-20 text-xs">
                    {dateNew(data?.paymentDate)}
                  </div>
                  <div className="ml-3 lg:w-56 sm:w-36 text-xs">
                    {data?.gatewayReferenceNo ? data?.gatewayReferenceNo : "--"}
                  </div>
                  <div className="ml-6 lg:w-36 sm:w-24 text-xs">
                    {data?.paymentMethod}
                  </div>
                  <div className="ml-3 text-xs">
                    {data?.paymentAmount / 100}
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:mr-10">
              <div className="flex m-2">
                <div className="text-xs font-bold text-gray-800 font-serif">
                  Total Amount:
                </div>
                <div className="text-xs text-gray-600 ml-10">
                  {invoiceData?.totalAmount ? invoiceData?.totalAmount : "--"}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-xs font-bold text-gray-800 font-serif">
                  Amount Paid:
                </div>
                <div className="text-xs text-gray-600 ml-10">
                  {invoiceData?.amountPaid}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-xs font-bold text-gray-800 font-serif">
                  Bill Amount :
                </div>
                <div className="text-xs text-gray-600 ml-10">
                  {invoiceData?.totalAmount}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-xs font-bold text-gray-800 font-serif">
                  Total Discount :
                </div>
                <div className="text-xs text-gray-600 ml-10">
                  {invoiceData?.totalAmount - localTotalPaidAmount}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-xs font-bold text-gray-800 font-serif">
                  Patient Payment :
                </div>
                <div className="text-xs text-gray-600 ml-10">
                  {localTotalPaidAmount}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-6">
            <div>
              <span className="font-semibold text-xs text-gray-800 font-serif">
                Amount in Rupees:
              </span>
              <span className="pl-3 text-xs">
                {inWords(localTotalPaidAmount)}
              </span>
            </div>
            <div className="mr-4 text-xs">
              <span className="font-semibold text-xs text-gray-800 font-serif">
                Authorized Signature :
              </span>
              (Anjali Singh)
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 border-t-2 border-gray-800 mt-16">
        <div className="font-semibold text-md text-gray-900 font-serif pt-4 text-sm">
          Please log on to{" "}
          <a
            className="text-blue-600 underline"
            href="https://www.apollo247.com/"
          >
            www.apollo247.com
          </a>{" "}
          for booking Appointments
        </div>
        <div className="font-semibold text-md text-gray-900 font-serif pt-4 text-sm">
          Consultation validity is only 7 days from the Date of Bill Generation
        </div>
      </div>
    </>
  );
};

export default DownloadInvoicePdf;
