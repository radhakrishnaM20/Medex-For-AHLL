import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ahllbillingService from "../../services/ahllbilling.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";

const Invoicepdf = ({
  download,
  setDownload,
  open,
  setOpen,
  printInvoicePdf,
  setPrintInvoicePdf,
}: any) => {
  const [loading, setLoading] = useState(false);
  const { orderId, paymentId, authToken }: any = useRouter().query;
  console.log(download, "downloadPFFFF");
  //alert(printInvoicePdf)
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const exchangeToken = localStorage.getItem("exchangeToken");
  const [invoiceData, setInvoiceData] = useState<any>();
  const [payment, setPayment] = useState<any>();

  let localTotalPaidAmount = 0;

  useEffect(() => {
    const data = ahllbillingService
      .getOrderByOrderIdwithToken(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        console.log(response?.data?.order, "invoice data1");
        setInvoiceData({ ...response?.data?.order });
      })
      .catch((err) => {
        console.log(err);
      });
    //{printInvoicePdf === true ? window.print() : null}
    {
      download === true ? sendWindowUrl() : null;
    }
  }, [download, open]);

  console.log(orderId, "invoice data");

  console.log(invoiceData, "InvoiceDataaaaa");

  const sendWindowUrl = async () => {
    setLoading(true);

    let windowUrl = `https://ahll.play.medeintegra.app/print/invoicePdf?orderId=${orderId}&authToken=${exchangeToken}`;

    let billing = ahllbillingService
      .sendWindowurl(windowUrl)
      .then((response: any) => {
        console.log(response, "this is the response");

        const paymentlist = invoiceData?.payments;
        // ?.find(
        //   (paymentlist: any) => paymentlist?.paymentId === paymentId
        // );

        saveAs(
          response.data,
          `${invoiceData?.customerInfo?.fullName}_invoice.pdf`
        );
        if (response?.status === 201) {
          window.close();
          setLoading(false);
        }
        setPayment({ ...response?.data?.order, paymentlist });

        console.log(
          response?.data?.order,
          paymentlist,
          "response?.data?.order"
        );
      })
      .catch((err) => console.log(err.message));
    //setOpen(false)
  };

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

  console.log(localTotalPaidAmount, "tempTotalPaidAmount");

  return (
    <>
      <div className="divide-y-2 pb-10 m-6">
        <div className="row flex justify-between mb-4">
          <div className="col">
            <img
              className="w-30 h-30 "
              // src="data:image/png;base64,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"
              src="https://www.apolloclinic.com/assets/images/logo.png"
            ></img>
          </div>
          <div className="self-center justify-center">
            <h1 className="text-4xl text-gray-600">Apollo Clinics </h1>
            <p className="text-sm text-gray-500 text-center mt-4">{`Facility : ${invoiceData?.facilityInfo?.facilityName}`}</p>
          </div>
          <div className="self-center">
            <p className="text-sm text-gray-500 text-center mt-4 mr-4">{`Date : 
            ${date + "/" + month + "/" +year}
            `}
            </p>
          </div>
          {/* <div className="col pr-6">
        </div> */}
        </div>
        <div>
          <div className="font-semibold text-xl mt-4 ml-3 text-gray-600">
            Customer Details:
          </div>
          <div className="ml-3 pt-2 pb-3 grid grid-cols-2 gap-2 w-full">
            <div className="text-sm text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">UHID: </span>
              {invoiceData?.customerInfo?.appUserDisplayId}
            </div>
            {invoiceData?.customerInfo?.fullName ? (
              <div className="text-md text-gray-700 pt-3 pb-1">
                <span className="text-lg text-gray-500">Name:</span>
                {invoiceData?.customerInfo?.fullName}
              </div>
            ) : null}
            {/* {invoiceData?.customerInfo?.fullName ? (
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Name:</span>
              {invoiceData?.customerInfo?.fullName}
            </div>
           ) : null} */}
            {invoiceData?.customerInfo?.email ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Email: </span>
                {invoiceData?.customerInfo?.email}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.age ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Age: </span>
                {invoiceData?.customerInfo?.age}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.gender ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Gender: </span>
                {invoiceData?.customerInfo?.gender}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.phone ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Phone: </span>
                {invoiceData?.customerInfo?.phone}
              </div>
            ) : null}
            {invoiceData?.facilityInfo?.facilityName ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Center: </span>
                {invoiceData?.facilityInfo?.facilityName}
              </div>
            ) : null}
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Order Id: </span>
              {orderId}
              {/* {invoiceData?.order?.orderId} */}
            </div>
            {invoiceData?.customerInfo?.address ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Address: </span>
                {invoiceData?.customerInfo?.address}
              </div>
            ) : null}
          </div>
        </div>
        <div className="ml-3 pt-3 pb-3 grid grid-cols-2 gap-4 w-full">
          {invoiceData?.referralInfo?.referrerType == "Doctor" ? (
            <>
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Referred By: </span>
                {invoiceData?.referralInfo?.referrerType}
              </div>
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Referrer Name: </span>
                {invoiceData?.referralInfo?.referrerName}
              </div>
            </>
          ) : (
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Referred By: </span>
              {invoiceData?.referralInfo?.referrerType}
            </div>
          )}
        </div>
        <table className="min-w-full divide-y divide-gray-300 w-full">
          <thead className="bg-gray-50">
            <tr className="pl-3">
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                S.NO
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Item Details
              </th>
              <th
                scope="col"
                className="py-3.5 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Unit Price
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Quantity
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                {" "}
                Gross Value
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Tax Amount
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                CGST Rate
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                SGST Rate
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                GIST Rate
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Net Value
              </th>
            </tr>
          </thead>
          <tbody>
            {invoiceData?.lineItems?.map((item: any, index: number) => (
              <tr key={index}>
                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                  {index + 1}
                </td>
                {/* <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
              {item?.rateCardName}
            </td>
            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
              {item?.group?.groupName}
            </td>
            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
              {item?.subGroup?.subGroupName}
            </td> */}
                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                  {item?.itemName}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                  {item?.unitPrice}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                  {item?.quantity}
                </td>
                <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                  {item?.unitPrice * item?.quantity}
                </td>
                <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                  {item?.taxAmount}
                </td>
                {item?.taxGroup?.taxes[0].taxPercentage ? (
                  <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                    {(item?.taxGroup?.taxes[0].taxPercentage / 100) *
                      item?.unitPrice *
                      item?.quantity}
                  </td>
                ) : null}
                {item?.taxGroup?.taxes[1].taxPercentage ? (
                  <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                    {(item?.taxGroup?.taxes[1].taxPercentage / 100) *
                      item?.unitPrice *
                      item?.quantity}
                  </td>
                ) : null}
                {item?.taxGroup?.taxes[2].taxPercentage ? (
                  <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                    {(item?.taxGroup?.taxes[2].taxPercentage / 100) *
                      item?.unitPrice *
                      item?.quantity}
                  </td>
                ) : null}
                <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                  {item?.netValue}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-b">
          <dl className="grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 lg:grid-cols-2 md:divide-y-0 md:divide-x">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Total Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {invoiceData?.totalAmount}
                </div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Amount Paid
              </dt>
              {/* {invoiceData?.payments?.paymentAmount/100} */}
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {localTotalPaidAmount}
                  {/* {tempTotalPaidAmount} */}
                  {/* {invoiceData?.payments?.[0]?.paymentAmount/100} */}
                  {/* {invoiceData?.customerToPay} */}
                </div>
              </dd>
            </div>
          </dl>
        </div>
        <div>
          <div className="">
            <table>
              <thead className="bg-gray-50">
                <tr className="pl-3">
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Payments Settlements
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Receipt No
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Mode
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Amount Paid
                  </th>
                </tr>
              </thead>
              {invoiceData?.payments?.map((data: any) => (
                <tr>
                  <td className="whitespace-nowrap px-3 py-4 pl-6 text-sm text-gray-500">
                    {dateNew(data?.paymentDate)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm pl-6 text-gray-500">
                    {data?.gatewayReferenceNo}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm pl-6 text-gray-500">
                    {data?.paymentMethod}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4  text-sm pl-6 text-gray-500">
                    {data?.paymentAmount / 100}
                  </td>
                </tr>
              ))}
            </table>
            <div>Amount in Rupees:</div>
            <div className="text-sm text-gray-500">
              {inWords(localTotalPaidAmount)}
            </div>
          </div>
          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
        </div>

        <div className="flex justify-between my-4 mx-1">
          <div className="mb-2 mt-4">
            {/* <p className="text-gray-500">{`Sponser Amount :`}</p> */}
          </div>
          {/* <div className="mb-2 mt-4">
            <p className="mb-16 text-gray-500">{`Signature`}</p>
            <p className="text-gray-500">{`(Authorised Person)`}</p>
          </div> */}
          <div className="text-gray-500">
            <span>Bill amount : &nbsp; </span>
            Rs.{invoiceData?.totalAmount}
            <br />
            <span>Total Discount : &nbsp; </span>
            Rs.{invoiceData?.totalAmount - localTotalPaidAmount}
            <br />
            <span>Patient Payment : &nbsp; </span>
            Rs.{localTotalPaidAmount}
            <br />
            <p className="pt-4 mb-16 text-gray-500">{`Authorized Signature`}</p>
          </div>
        </div>

        <div className="flex justify-between ">
          <div className="flex divide-x mt-4">
            <div className="col my-4 mr-1 self-center">
              <img
                className="w-30 h-30 "
                src="https://www.apolloclinic.com/assets/images/logo.png"
                // src="data:image/png;base64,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"
              ></img>
            </div>
            <div className="grid grid-cols-1 my-4 ">
              <p className="text-xs text-gray-500">{`Facility :${invoiceData?.facilityInfo?.facilityName} `}</p>
              <p className="text-xs text-gray-500">{`Address : 1-1-2A, Kondapur , Hyderabad , 500090 , Telangana`}</p>
              <h1 className="text-xs text-gray-500 mb-1">
                {" "}
                APOLLO SPECIALTY HOSPITALS PRIVATE LIMITED
              </h1>
              <p className="text-xs text-gray-500 mb-1">{`Visit Us:www.apollocradle.com || Write to us :Kondapur@apollocradle.com`}</p>
              <p className="text-xs text-gray-500">{`Regd.Office : 1-10-162/2 , Kondapur , Hyderabad , 500090, Telangana`}</p>
            </div>
          </div>
          <div className="mt-8 border-l-4 border-gray-300">
            <h1 className="text-sm text-gray-500 ml-2">{`GSTIN:36AADCN1803G1ZU`}</h1>
            <p className="text-xs text-gray-500 ml-2">{`Address:  1-1-2A, Kondapur , Hyderabad , 500090 , Telangana`}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Invoicepdf;
