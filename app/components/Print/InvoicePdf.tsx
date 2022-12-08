import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
// import { useBarcode } from 'react-barcodes';

const Invoicepdf = ({ download, setDownload, open, setOpen }: any) => {
  const [loading, setLoading] = useState(false);
  const { orderId, paymentId, authToken, facilityId }: any = useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const exchangeToken = localStorage.getItem("exchangeToken");
  const [invoiceData, setInvoiceData] = useState<any>();
  const [headingName, setHeadingName] = useState<any>();
  const [payment, setPayment] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();

  let localTotalPaidAmount = 0;

  useEffect(() => {
    const data = ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        console.log(response?.data?.invoice, "invoice data1");
        setInvoiceData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        console.log(err);
      });

    iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.HEADER_LOGO, authToken)
      .then((headerLogoPref: any) => {
        console.log("headerlogores", headerLogoPref);
        setHeadePref(headerLogoPref);
      })
      .catch((err) => {
        console.log(err);
      });

    iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.FOOTER_CONTENT, authToken)
      .then((footerContentPref: any) => {
        console.log("footerContentPref", footerContentPref);
        setFooterContentPref(footerContentPref);
      })
      .catch((err) => {
        console.log(err);
      });
    //{printInvoicePdf === true ? window.print() : null}
    {
      download === true ? sendWindowUrl() : null;
    }
  }, [download, open]);

  const sendWindowUrl = async () => {
    setLoading(true);

    let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/invoicePdf?orderId=${orderId}&authToken=${exchangeToken}`;

    let billing = blobService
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

        console.log(paymentlist, "response?.data?.order");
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

  useEffect(() => {
    console.log("2ND use effect......");
    getAgeFromEpoch();
    let hasTaxItemsCount = 0;
    let isTaxFoundForAnyItem = false;
    const invoiceItems = invoiceData?.lineItems || [];
    for (const lineItem of invoiceItems) {
      console.log("For Line Item", lineItem?.itemId);
      for (const tax of lineItem?.taxGroup?.taxes || []) {
        console.log("Current Tax Object", tax);
        if (tax?.taxPercentage > 0) {
          isTaxFoundForAnyItem = true;
          hasTaxItemsCount++;
          break;
        }
      }
    }
    let invoiceTitle = "";
    if (hasTaxItemsCount === invoiceItems.length) {
      invoiceTitle = "Tax Invoice";
    } else if (!isTaxFoundForAnyItem) {
      invoiceTitle = "Bill of Supply";
    } else {
      invoiceTitle = "Bill of Supply and Tax Invoice";
    }
    setHeadingName(invoiceTitle);
  }, [invoiceData]);

  const getAgeFromEpoch = () => {
    let ageInEpoch;

    //invoiceData?.customerInfo?.dobInEpoch
    if (invoiceData?.customerInfo?.dobInEpoch) {
      const birthYear =
        // dateNew(invoiceData?.customerInfo?.dobInEpoch)
        new Date(dateNew(invoiceData?.customerInfo?.dobInEpoch)).getFullYear();

      const birtyMonth = new Date(
        dateNew(invoiceData?.customerInfo?.dobInEpoch)
      ).getMonth();
      const birtydate = new Date(
        dateNew(invoiceData?.customerInfo?.dobInEpoch)
      ).getDate();
      const today = new Date();
      console.log(birthYear, today, "dates details", birthYear);
      ageInEpoch = today.getFullYear() - birthYear;
      const m = today.getMonth() - birtyMonth;
      if (m < 0 || (m === 0 && today.getDate() < birtydate)) {
        ageInEpoch--;
      }
      ageInEpoch = Number(ageInEpoch);
      setEpochAge(ageInEpoch);
      console.log(ageInEpoch, "ageeeeeeeeeeeeeee");
      return ageInEpoch;
    }
  };
  console.log(epochAge, "thisaGE");
  console.log("Invoice Data", invoiceData);

  return (
    <>
      <div className="m-2 pl-3 bg-white">
        <div className="flex justify-between">
          <img
            className="h-32 lg:-ml-16"
            src={headerPref?.preferenceInfo?.leftHeaderLogo}
          />
          <img
            className="w-80 h-32 lg:-mr-10"
            src={headerPref?.preferenceInfo?.rightHeaderLogo}
          />
        </div>
        <div className="border border-gray-900"></div>
        <div className="flex flex-col">
          <div className="flex-col p-0">
            {/* <img
              className="h-20 w-60"
              src="https://media.istockphoto.com/photos/simple-image-of-a-striped-barcode-picture-id173843432?b=1&k=20&m=173843432&s=170667a&w=0&h=482TxKTS3fTxafjm_yqareubSl3SCZ5dEyY-BFoiwuM="
            /> */}
            <div className="absolute  h-16 w-16  scale-50  ">
              <Barcode
                options={"height:30px"}
                value={invoiceData?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>
          <div className="text-center ml-8">
            <div className="font-black text-2xl pt-8 font-serif">
              {headingName}
              {/* Bill Of Supply */}
            </div>
          </div>
        </div>
        <div className="mt-6">
          <div className="flex justify-between">
            <div className="flex gap-8">
              <div className="">
                <div className="font-semibold text-s font-serif">Name</div>
                <div className="font-serif font-semibold text-s">
                  Age/Gender
                </div>
                <div className="font-serif font-semibold text-s">
                  Contact No.
                </div>
                <div className="font-serif font-semibold text-s">Address</div>
                <div className="font-serif font-semibold text-s">UHID</div>
              </div>
              <div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
              </div>
              <div>
                <div className="text-s font-serif">
                  {invoiceData?.customerInfo?.fullName
                    ? invoiceData?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {epochAge ? epochAge : "0"} /{" "}
                  {invoiceData?.customerInfo?.gender
                    ? invoiceData?.customerInfo?.gender
                    : "--"}{" "}
                </div>
                <div className="text-s font-serif">
                  {invoiceData?.customerInfo?.phone
                    ? invoiceData?.customerInfo?.phone
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {invoiceData?.customerInfo?.address
                    ? invoiceData?.customerInfo?.address
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {invoiceData?.customerInfo?.appUserDisplayId
                    ? invoiceData?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>
              </div>
            </div>
            <div className="mr-8 flex gap-8">
              <div>
                <div className="font-semibold text-s font-serif">Bill No.</div>
                <div className="font-semibold text-s font-serif">
                  Bill/Reg Date
                </div>
                <div className="font-semibold text-s font-serif">
                  Referred by
                </div>
                <div className="font-semibold text-s font-serif">Center</div>
                <div className="font-semibold text-s font-serif">
                  Emp No/Auth Code
                </div>
              </div>
              <div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
              </div>
              <div>
                <div className="text-s font-serif">
                  {invoiceData?.invoiceDisplayId
                    ? invoiceData?.invoiceDisplayId
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {dateNew(invoiceData?.createdAt)
                    ? dateNew(invoiceData?.createdAt)
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {invoiceData?.referralInfo?.referrerType == "Doctor"
                    ? invoiceData?.referralInfo?.referrerName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {invoiceData?.facilityInfo?.facilityName
                    ? invoiceData?.facilityInfo?.facilityName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {invoiceData?.employerInfo?.employeeId
                    ? invoiceData?.employerInfo?.employeeId
                    : "--"}
                </div>
              </div>
            </div>
          </div>
          {/* <div className="grid grid-cols-4 gap-4">
            <div className="font-semibold text-s font-serif">Name</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.fullName}
            </div>
            <div className="font-semibold text-s font-serif">Bill No.</div>
            <div className="text-s font-serif">
              : {invoiceData?.invoiceDisplayId}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-serif font-semibold text-s">Age/Gender</div>
            <div className="text-s font-serif">
              : {epochAge} / {invoiceData?.customerInfo?.gender}{" "}
            </div>
            <div className="font-semibold text-s font-serif">Bill/Reg Date</div>
            <div className="text-s font-serif">
              : {dateNew(invoiceData?.createdAt)}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-semibold text-s font-serif">Contact No</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.phone}
            </div>
            <div className="font-semibold text-s font-serif">Referred by</div>
            <div className="text-s font-serif">
              :{" "}
              {invoiceData?.referralInfo?.referrerType == "Doctor"
                ? invoiceData?.referralInfo?.referrerName
                : "--"}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-semibold text-s font-serif">Address</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.address}
            </div>
            <div className="font-semibold text-s font-serif">Center</div>
            <div className="text-s font-serif">
              : {invoiceData?.facilityInfo?.facilityName}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-semibold text-s font-serif">UHID</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.appUserDisplayId}
            </div>
            <div className="font-semibold text-s font-serif">
              Emp No/Auth Code
            </div>
            <div className="text-s font-serif">
              :{" "}
              {invoiceData?.employerInfo?.employeeId
                ? invoiceData?.employerInfo?.employeeId
                : "--"}
            </div>
          </div> */}
          <div>
            <table className="w-full ">
              <thead className="p-3 border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-serif font-semibold text-s pt-1 pb-1 text-s">
                    #
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    Department
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    Description of Service
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    SAC Code
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    Quantity
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">Rate</th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    Gross Value
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    Discount Amount
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    Tax Amount
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    CGST Rate
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    CGST Amt
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    SGST/UTGST Rate
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    SGST/UTGST Amt
                  </th>
                  {/* <th className="pl-4 font-semibold text-s font-serif">
                  IGST Rate
                  </th>
                  <th className="pl-4 font-semibold text-s font-serif">
                  IGST Amt
                  </th> */}
                  <th className="pl-4 font-semibold text-s font-serif">
                    Net Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoiceData?.lineItems?.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className=" text-s font-serif text-center">
                      {index + 1}
                    </td>
                    <td className=" text-s text-center font-serif">
                      {item?.departmentInfo?.departmentName
                        ? item?.departmentInfo?.departmentName
                        : "--"}
                    </td>
                    <td className=" text-s text-center font-serif">
                      {item?.itemName ? item?.itemName : "--"}
                    </td>
                    <td className="text-s text-center font-serif">
                      {item?.group?.sacNumber ? item?.group?.sacNumber : "--"}
                    </td>
                    <td className="text-center text-s font-serif">
                      {item?.quantity ? item?.quantity : "--"}
                    </td>
                    <td className="text-center text-s font-serif">
                      {" "}
                      {item?.unitPrice ? item?.unitPrice : "--"}
                    </td>
                    <td className="text-center text-s font-serif">
                      {item?.unitPrice * item?.quantity
                        ? item?.unitPrice * item?.quantity
                        : "--"}
                    </td>
                    <td className="text-center text-s font-serif">
                      {item?.discountInfo?.discountPercent
                        ? (item?.discountInfo?.discountPercent / 100) *
                          (item?.unitPrice * item?.quantity)
                        : "--"}
                    </td>
                    <td className="text-center text-s font-serif">
                      {" "}
                      {item?.taxAmount ? item?.taxAmount : "--"}
                    </td>
                    {item?.taxGroup?.taxes[
                      item?.taxGroup?.taxes.length -
                        item?.taxGroup?.taxes.length
                    ].taxPercentage ? (
                      <td className="text-center text-s font-serif">
                        {
                          item?.taxGroup?.taxes[
                            item?.taxGroup?.taxes.length -
                              item?.taxGroup?.taxes.length
                          ].taxPercentage
                        }
                        %
                      </td>
                    ) : (
                      <td className="text-center text-s font-serif">{"0"}</td>
                    )}
                    {item?.taxGroup?.taxes[
                      item?.taxGroup?.taxes.length -
                        item?.taxGroup?.taxes.length
                    ].taxPercentage ? (
                      <td className="text-center text-s font-serif">
                        {(item?.taxGroup?.taxes[
                          item?.taxGroup?.taxes.length -
                            item?.taxGroup?.taxes.length
                        ].taxPercentage /
                          100) *
                          item?.unitPrice *
                          item?.quantity}
                      </td>
                    ) : (
                      <td className="text-center text-s font-serif">{"0"}</td>
                    )}
                    {item?.taxGroup?.taxes[
                      item?.taxGroup?.taxes.length <= 2
                        ? item?.taxGroup?.taxes.length - 1
                        : item?.taxGroup?.taxes.length - 2
                    ].taxPercentage ? (
                      <td className="text-center text-s font-serif">
                        {" "}
                        {
                          item?.taxGroup?.taxes[
                            item?.taxGroup?.taxes.length <= 2
                              ? item?.taxGroup?.taxes.length - 1
                              : item?.taxGroup?.taxes.length - 2
                          ].taxPercentage
                        }
                        %
                      </td>
                    ) : (
                      <td className="text-center text-s font-serif"> {"0"}</td>
                    )}
                    {item?.taxGroup?.taxes[
                      item?.taxGroup?.taxes.length <= 2
                        ? item?.taxGroup?.taxes.length - 1
                        : item?.taxGroup?.taxes.length - 2
                    ].taxPercentage ? (
                      <td className="text-center text-s font-serif">
                        {" "}
                        {Math.round(
                          (item?.taxGroup?.taxes[
                            item?.taxGroup?.taxes.length <= 2
                              ? item?.taxGroup?.taxes.length - 1
                              : item?.taxGroup?.taxes.length - 2
                          ].taxPercentage /
                            100) *
                            item?.unitPrice *
                            item?.quantity
                        )}
                      </td>
                    ) : (
                      <td className="text-center text-s font-serif"> {"0"}</td>
                    )}
                    {/* {item?.taxGroup?.taxes[item?.taxGroup?.taxes.length>2?(item?.taxGroup?.taxes.length-1):item?.taxGroup?.taxes.length-1]?.taxPercentage ? (
                      <td className="text-center text-s font-serif">
                        {" "}
                        {item?.taxGroup?.taxes[item?.taxGroup?.taxes.length>2?(item?.taxGroup?.taxes.length-1):item?.taxGroup?.taxes.length-1]?.taxPercentage}%
                      </td>
                    ) : (
                      <td className="text-center text-s font-serif"> {"0"}</td>
                    )} */}
                    {/* {item?.taxGroup?.taxes[item?.taxGroup?.taxes.length>2?(item?.taxGroup?.taxes.length-1):item?.taxGroup?.taxes.length-1].taxPercentage ? (
                      <td className="text-center text-s font-serif">
                        {" "}
                        {(item?.taxGroup?.taxes[item?.taxGroup?.taxes.length>2?(item?.taxGroup?.taxes.length-1):item?.taxGroup?.taxes.length-1].taxPercentage / 100) *
                          item?.unitPrice *
                          item?.quantity}
                      </td>
                    ) : (
                      <td className="text-center text-s font-serif"> {"0"}</td>
                    )} */}
                    <td className=" text-s font-serif text-center">
                      {item?.netValue ? item?.netValue : "--"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-10">
            <div>
              <div className="flex">
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 lg:pr-16 sm: pr-10 border-gray-800">
                  Payments
                </div>
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 ml-3 lg:pr-28 sm:pr-20 border-gray-800">
                  Receipt No
                </div>
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 ml-3 lg:pr-20 sm: pr-16 border-gray-800">
                  Mode
                </div>
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 ml-3 lg:pr-20 sm: pr-10 border-gray-800">
                  Amount Paid
                </div>
              </div>
              {invoiceData?.payments?.map((data: any, idx: any) => (
                <div key={idx} className="flex mt-2">
                  <div className=" w-28 text-s font-serif text-left">
                    {dateNew(data?.paymentDate)
                      ? dateNew(data?.paymentDate)
                      : "--"}
                  </div>
                  <div className="w-44 ml-8 text-s font-serif text-left">
                    {data?.paymentDisplayId ? data?.paymentDisplayId : "--"}
                  </div>
                  <div className=" ml-6 w-20 text-s font-serif text-left ">
                    {data?.paymentMethod ? data?.paymentMethod : "--"}
                  </div>
                  <div className="ml-14 text-s font-serif text-right">
                    {data?.paymentAmount / 100
                      ? data?.paymentAmount / 100
                      : "--"}
                  </div>
                </div>
              ))}
            </div>
            <div className="">
              <div className="flex m-2">
                <div className="flex">
                  <div className="ml-4">
                    <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                      Bill Amount
                    </div>
                    <div className="text-s  text-right  font-serif font-bold  text-gray-800 font-serif">
                      Amount Paid
                    </div>
                    <div className="text-s text-right  font-serif font-bold  text-gray-800 font-serif">
                      Total Discount
                    </div>
                    <div className="text-s text-right  font-serif font-bold  text-gray-800 font-serif">
                      Patient Payment
                    </div>
                    <div className="text-s text-right  font-serif font-bold  text-gray-800 font-serif">
                      Patient Due
                    </div>
                  </div>
                  <div className="ml-2">
                    <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                      :
                    </div>
                    <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                      :
                    </div>
                    <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                      :
                    </div>
                    <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                      :
                    </div>
                    <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                      :
                    </div>
                  </div>
                  <div>
                    <div className="text-s font-serif text-gray-600 ml-4">
                      {invoiceData?.totalAmount
                        ? invoiceData?.totalAmount
                        : "--"}
                    </div>
                    <div className="text-s font-serif text-gray-600 ml-4">
                      {localTotalPaidAmount ? localTotalPaidAmount : "--"}
                    </div>
                    <div className="text-s font-serif text-gray-600 ml-4">
                      {invoiceData?.totalAmount - localTotalPaidAmount}
                    </div>
                    <div className="text-s font-serif text-gray-600 ml-4">
                      {localTotalPaidAmount ? localTotalPaidAmount : "--"}
                    </div>
                    <div className="text-s font-serif text-gray-600 ml-4">
                      {localTotalPaidAmount - localTotalPaidAmount}
                    </div>
                  </div>
                </div>
                {/* <div className="text-s font-serif font-bold text-gray-800 font-serif">
                  Total Amount:
                </div>
                <div className="text-s font-serif text-gray-600 ml-4">
                  {invoiceData?.totalAmount ? invoiceData?.totalAmount : "--"}
                </div> */}
              </div>
              {/* <div className="flex gap-8">
                <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                  Bill Amount <span className="ml-9">:</span>
                </div>
                
                <div className="text-s font-serif text-gray-600 ml-4">
                  {invoiceData?.totalAmount}
                </div>
              </div>
              <div className="flex gap-4 ">
                <div className="text-s font-serif  font-bold text-gray-800 font-serif">
                  Amount Paid <span className="ml-7">:</span>
                </div>
                <div className="text-s font-serif text-gray-600 ml-8">
                  {localTotalPaidAmount}
                </div>
              </div>
              <div className="flex gap-12">
                <div className="text-s ml-2 font-serif font-bold text-gray-800 font-serif">
                  Total Discount  <span className="ml-2">:</span>
                </div>
                
                <div className="text-s font-serif text-gray-600 ml-2">
                  {invoiceData?.totalAmount - localTotalPaidAmount}
                </div>
              </div>
              <div className="flex gap-12">
                <div className="text-s font-serif font-bold text-gray-800 font-serif">
                  Patient Payment <span>:</span>
                </div>
                <div className="text-s font-serif text-gray-600">
                  {localTotalPaidAmount}
                </div>
              </div>
              <div className="flex gap-2">
                <div className="text-s ml-6 font-serif font-bold text-gray-800 font-serif">
                  Patient Due <span className="ml-4">:</span>
                </div>
                
                <div className="text-s font-serif text-gray-600 ml-14">
                  {invoiceData?.totalAmount - localTotalPaidAmount}
                </div>
              </div> */}
            </div>
          </div>
          <div className="flex justify-between mt-6">
            <div>
              <span className="font-semibold text-s font-serif text-gray-800 font-serif">
                Amount in Rupees:
              </span>
              <span className="pl-3 text-s font-serif">
                {inWords(localTotalPaidAmount)}
              </span>
            </div>
            <div className="mr-4 text-s font-serif">
              <span className="font-semibold text-xs text-gray-800 font-serif">
                Authorized Signature :
              </span>
              (Anjali Singh)
            </div>
          </div>
          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
        </div>
        <div className=" border-t-2 border-gray-800 mt-16">
          <div className="font-semibold text-md text-gray-900 font-serif pt-4 text-sm">
            {" "}
          </div>
          {/* <div className="font-semibold text-md text-gray-900 font-serif pt-4 text-sm">
            Consultation validity is only 7 days from the Date of Bill
            Generation
          </div> */}
          {/* {footerContentPref?.preferenceInfo?.footer} */}
          <Markup
            className="px-4 text-[11px] "
            content={footerContentPref?.preferenceInfo?.footer}
          />
        </div>
      </div>
    </>
  );
};

export default Invoicepdf;
