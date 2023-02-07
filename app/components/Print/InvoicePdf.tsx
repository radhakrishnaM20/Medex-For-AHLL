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
import { MedexOrderType, MedexOrderStatus } from "../../models/MedexOrder";
import moment from "moment";
// import { useBarcode } from 'react-barcodes';

const Invoicepdf = ({ download, setDownload, open, setOpen, ApiData }: any) => {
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
  const [ordersData, setOrdersData] = useState<any>();
  const [grossValue, setGrossValue] = useState();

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

    const orderdata = ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        console.log(response, `paymentlist`);
        setOrdersData(response?.data?.order);
        console.log(ordersData, "cashPdfDatacashPdfData");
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
    "One ",
    "Two ",
    "Three ",
    "Four ",
    "Five ",
    "Six ",
    "Seven ",
    "Eight ",
    "Nine ",
    "Ten ",
    "Eleven ",
    "Twelve ",
    "Thirteen ",
    "Fourteen ",
    "Fifteen ",
    "Sixteen ",
    "Seventeen ",
    "Eighteen ",
    "Nineteen ",
  ];
  var b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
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
    //getAgeFromEpoch();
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

  // const getAgeFromEpoch = () => {
  //   let ageInEpoch;

  //   //invoiceData?.customerInfo?.dobInEpoch
  //   if (invoiceData?.customerInfo?.dobInEpoch) {
  //     const birthYear =
  //       // dateNew(invoiceData?.customerInfo?.dobInEpoch)
  //       new Date(dateNew(invoiceData?.customerInfo?.dobInEpoch)).getFullYear();

  //     const birtyMonth = new Date(
  //       dateNew(invoiceData?.customerInfo?.dobInEpoch)
  //     ).getMonth();
  //     const birtydate = new Date(
  //       dateNew(invoiceData?.customerInfo?.dobInEpoch)
  //     ).getDate();
  //     const today = new Date();
  //     console.log(birthYear, today, "dates details", birthYear);
  //     ageInEpoch = today.getFullYear() - birthYear;
  //     const m = today.getMonth() - birtyMonth;
  //     if (m < 0 || (m === 0 && today.getDate() < birtydate)) {
  //       ageInEpoch--;
  //     }
  //     ageInEpoch = Number(ageInEpoch);
  //     setEpochAge(ageInEpoch);
  //     console.log(ageInEpoch, "ageeeeeeeeeeeeeee");
  //     return ageInEpoch;
  //   }
  // };

  const getAgeFromEpoch = (dob: any) => {
    let monthAge: any;

    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      } Mths ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

  console.log(epochAge, "thisaGE");
  console.log("Invoice Data", invoiceData);
  //console.log((new Date(invoiceData?.createdAt).getMilliseconds()),"bshytfffsrooogsb")
  console.log(
    Math.floor(new Date(invoiceData?.createdAt).getTime() / 1000.0),
    "bshytfffsrooogsb"
  );

  return (
    <>
      <div className="m-2 pl-3 bg-onPrimary">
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
                {ordersData?.orderType ===
                MedexOrderType.CORPORATE_AGREEMENT ? (
                  <div className="font-serif font-semibold text-s">
                    Employer
                  </div>
                ) : null}
                <div className="font-serif font-semibold text-s">UHID</div>
              </div>
              <div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                {ordersData?.orderType ===
                MedexOrderType.CORPORATE_AGREEMENT ? (
                  <div>:</div>
                ) : null}
                <div>:</div>
              </div>
              <div>
                <div className="text-s capitalize font-serif">
                  {invoiceData?.customerInfo?.fullName
                    ? invoiceData?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {getAgeFromEpoch(
                    dateNew(invoiceData?.customerInfo?.dobInEpoch)
                  )
                    ? getAgeFromEpoch(
                        dateNew(invoiceData?.customerInfo?.dobInEpoch)
                      )
                    : "0"}{" "}
                  /{" "}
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
                {ordersData?.orderType ===
                MedexOrderType.CORPORATE_AGREEMENT ? (
                  <div className="text-s font-serif">
                    {ordersData?.employerInfo?.employerName
                      ? ordersData?.employerInfo?.employerName
                      : "--"}
                  </div>
                ) : null}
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
                {/* {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                        <div className="font-semibold text-s font-serif">
                          Rate Plan
                        </div>): null} */}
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
                    ? moment
                        .unix(invoiceData?.createdAt)
                        .format(" MMM Do, YYYY, h:mm A")
                    : "--"}{" "}
                  {/* {moment.unix(invoiceData?.createdAt).format('dddd, MMMM Do, YYYY h:mm:ss A')} */}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {invoiceData?.referralInfo?.referralType == "Doctor"
                    ? invoiceData?.referralInfo?.referralName
                    : "Self"}
                </div>
                <div className="text-s font-serif">
                  {invoiceData?.facilityInfo?.facilityName
                    ? invoiceData?.facilityInfo?.facilityName
                    : "--"}
                </div>
                {ordersData?.orderType ===
                MedexOrderType.CORPORATE_AGREEMENT ? (
                  <div></div>
                ) : null}
                <div className="text-s font-serif">
                  {" "}
                  {ordersData?.employerInfo?.employeeId
                    ? ordersData?.employerInfo?.employeeId
                    : "--"}
                </div>
              </div>
            </div>
          </div>
          <div>
            <table className="w-ful table-fixed  ">
              <thead className="p-3 border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-serif font-semibold text-s pt-1 pb-1 text-s">
                    #
                  </th>
                  <th className="pl-3 font-semibold text-s font-serif">
                    Department
                  </th>
                  <th className="pl-4 font-semibold text-s font-serif">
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
                  {ordersData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? null : (
                    <th className="pl-3 font-semibold text-s font-serif">
                      Discount Amount
                    </th>
                  )}
                  {ordersData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <th
                      scope="col"
                      className="pl-3 font-semibold text-s font-serif"
                    >
                      Sponsored Amount (Percent)
                    </th>
                  ) : null}
                  <th className="pl-3 font-semibold text-s font-serif">
                    Tax Amount
                  </th>
                  {/* {invoiceData?.lineItems?.taxGroup?.taxes?.map((taxItem: any, index: number) => (
                      <th className="pl-3 font-semibold text-s font-serif">
                      {taxItem.taxType}
                    </th>
                    ))} */}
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
                    <td className="break-all text-s  text-center font-serif">
                      {item?.itemName ? item?.itemName : "--"}
                    </td>
                    <td className="text-s text-center font-serif">
                      {item?.group?.sacNumber ? item?.group?.sacNumber : "--"}
                    </td>
                    <td className="text-center text-s font-serif">
                      {item?.quantity ? item?.quantity : "--"}
                    </td>
                    <td className="text-center pl-2 text-s font-serif">
                      {" "}
                      {item?.unitPrice ? item?.unitPrice : "--"}
                    </td>
                    <td className="text-center pl-2 text-s font-serif">
                      {item?.unitPrice * item?.quantity
                        ? Math.round(item?.unitPrice * item?.quantity) -
                          (item?.priceAfterDiscount
                            ? item?.price - item?.priceAfterDiscount
                            : item?.price)
                        : "--"}
                    </td>
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <td className="text-center text-s font-serif">
                        {item?.discountInfo?.discount
                          ? Math.round(item?.price - item?.priceAfterDiscount)
                          : "--"}
                      </td>
                    )}
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <td className="text-center text-s font-serif">
                        {item?.sponsorshipAmount}
                        <span>({item?.sponsorshipInfo?.sponsorship}%)</span>
                      </td>
                    ) : null}
                    <td className="text-center text-s font-serif">
                      {" "}
                      {item?.taxAfterDiscount
                        ? Math.round(item?.taxAfterDiscount)
                        : item?.taxAmount}
                    </td>
                    {/* {item?.taxGroup?.taxes?.map((taxItem: any, index: number) => (
                       <td className="text-center text-s font-serif">
                       {" "}
                       {taxItem?.taxPercentage ? taxItem?.taxPercentage : "--"}
                     </td>
                    ))} */}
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
                        {Math.round(
                          (item?.taxGroup?.taxes[
                            item?.taxGroup?.taxes.length -
                              item?.taxGroup?.taxes.length
                          ].taxPercentage /
                            100) *
                            (item?.unitPrice * item?.quantity -
                              (item?.price - item?.priceAfterDiscount))
                        )}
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
                            (item?.unitPrice * item?.quantity -
                              (item?.price - item?.priceAfterDiscount))
                        )}
                      </td>
                    ) : (
                      <td className="text-center text-s font-serif"> {"0"}</td>
                    )}
                    <td className=" text-s font-serif text-center">
                      {item?.totalAfterDiscount >= 0
                        ? Math.round(item.totalAfterDiscount)
                        : item?.netValue
                        ? Math.round(item?.netValue)
                        : "--"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-10">
            <div>
              <div className="flex">
                {ApiData?.payments || invoiceData?.payments ? (
                  <>
                    <div className="border-t-2 pt-2 pl-3 font-semibold text-s font-serif border-b-2 pr-4 border-gray-800">
                      Payments
                    </div>
                    <div className="border-t-2 pt-2 pl-8 font-semibold text-s font-serif border-b-2 ml-3 pr-10 border-gray-800">
                      Receipt No
                    </div>
                    <div className="border-t-2 pt-2 pl-10 font-semibold text-s font-serif border-b-2 ml-3 pr-16 border-gray-800">
                      Pay Mode
                    </div>
                    <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 ml-3 pr-2 border-gray-800">
                      Amount Paid
                    </div>
                  </>
                ) : null}
              </div>
              {ApiData?.payments || invoiceData?.payments ? (
                <>
                  {invoiceData?.payments?.map((data: any, idx: any) => (
                    <div key={idx} className="flex mt-2">
                      <div className="pl-3 w-28 text-s font-serif text-left">
                        {dateNew(data?.paymentDate)
                          ? dateNew(data?.paymentDate)
                          : "-"}
                      </div>
                      <div className="w-44 text-s font-serif text-left">
                        {data?.paymentDisplayId ? data?.paymentDisplayId : "--"}
                      </div>
                      <div className="text-center w-20 text-s font-serif text-left ">
                        {data?.paymentMethod ? data?.paymentMethod : "--"}
                      </div>
                      <div className="ml-28 text-s font-serif text-right">
                        {data?.paymentAmount / 100
                          ? data?.paymentAmount / 100
                          : "--"}
                      </div>
                    </div>
                  ))}
                </>
              ) : null}
            </div>

            <div className="">
              <div className="flex m-2">
                <div className="flex">
                  <div className="ml-4">
                    <div className="text-s text-right  font-serif font-bold  text-gray-800 font-serif">
                      Bill Amount
                    </div>
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <div className="text-s text-right  font-serif font-bold  text-gray-800 font-serif">
                        Sponsored Amount
                      </div>
                    ) : null}
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <div className="text-s text-right  font-serif font-bold  text-gray-800 font-serif">
                        Total Discount
                      </div>
                    )}
                    {ApiData?.payments || invoiceData?.payments ? (
                      <div className="text-s  text-right  font-serif font-bold  text-gray-800 font-serif">
                        Amount Paid
                      </div>
                    ) : null}
                    {ApiData?.payments || invoiceData?.payments ? (
                      <div className="text-s  text-right font-serif font-bold  text-gray-800 font-serif">
                        Patient Payment
                      </div>
                    ) : null}
                    {localTotalPaidAmount - localTotalPaidAmount ? (
                      <div className="text-s text-right  font-serif font-bold  text-gray-800 font-serif">
                        Patient Due
                      </div>
                    ) : null}
                  </div>
                  <div className="ml-2">
                    <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                      :
                    </div>
                    <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                      :
                    </div>
                    {ApiData?.payments || invoiceData?.payments ? (
                      <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                        :
                      </div>
                    ) : null}
                    {ApiData?.payments || invoiceData?.payments ? (
                      <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                        :
                      </div>
                    ) : null}
                  </div>
                  <div>
                    <div className="text-s text-right font-serif text-gray-600 ml-4">
                      {invoiceData?.totalAmount
                        ? invoiceData?.totalAmount
                        : "--"}
                    </div>
                    {console.log(ApiData, invoiceData, "data for rederint")}
                    {ApiData?.payments || invoiceData?.payments ? (
                      <div className="text-s text-right font-serif text-gray-600 ml-4">
                        {invoiceData?.totalAmount - localTotalPaidAmount}
                      </div>
                    ) : null}
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <div className="text-s text-right font-serif text-gray-600 ml-4">
                        {invoiceData?.totalAmount - localTotalPaidAmount}
                      </div>
                    ) : null}
                    {ApiData?.payments || invoiceData?.payments ? (
                      <div className="text-s text-right font-serif text-gray-600 ml-4">
                        {localTotalPaidAmount ? localTotalPaidAmount : "--"}
                      </div>
                    ) : null}
                    {ApiData?.payments || invoiceData?.payments ? (
                      <div className="text-s text-right font-serif text-gray-600 ml-4">
                        {localTotalPaidAmount ? localTotalPaidAmount : "--"}
                      </div>
                    ) : null}
                    {localTotalPaidAmount - localTotalPaidAmount ? (
                      <div className="text-s text-right font-serif text-gray-600 ml-4">
                        {localTotalPaidAmount - localTotalPaidAmount}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-6">
            <div>
              <span className="font-semibold text-s font-serif text-gray-800 font-serif">
                Amount in Rupees:
              </span>
              {invoiceData?.totalAmount ===
              invoiceData?.totalAmount - localTotalPaidAmount ? (
                <span className="pl-3 text-s font-serif">
                  {inWords(invoiceData?.totalAmount - localTotalPaidAmount)}
                </span>
              ) : (
                <span className="pl-3 text-s font-serif">
                  {inWords(localTotalPaidAmount)}
                </span>
              )}

              {console.log(ApiData, "api data in prits")}
            </div>
            <div className="text-s font-serif">
              <span className="font-semibold text-xs text-gray-800 font-serif">
                Authorized Signature
              </span>
              <span className="pl-3 text-xs font-serif">
                (
                {ordersData?.metaInfo?.user_metadata?.fullName
                  ? ordersData?.metaInfo?.user_metadata?.fullName
                  : "--"}
                )
              </span>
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
