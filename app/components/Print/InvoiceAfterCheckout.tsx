import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import styles from '../../styles/DownloadPopup.module.css';
import Barcode from "react-barcode";
import { MedexOrderType, MedexOrderStatus } from "../../models/MedexOrder";
import moment from "moment";

const InvoiceAfterCheckout = ({
  download,
  setDownload,
  open,
  setOpen,
  ApiData,
}: any) => {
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

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  let localTotalPaidAmount = 0;

  const data = () => {
    const res = ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        console.log(response?.data?.invoice, "invoice data1");
        setInvoiceData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const orderdata = () => {
    const orderdatares = ordersService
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
  };

  const HeaderFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  };

  const FooterFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS
    );
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  const PrintFun = () => {
    window.print();
  };

  useEffect(() => {
    data();
    orderdata();
    HeaderFun();
    FooterFun();

    const myTimeout = setTimeout(PrintFun, 1500);
  }, []);

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    console.log(item, "ncjdcbcbbsu");
    return item;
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
        : "only";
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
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

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  const caclculateCGSTAmt = (item: any) => {
    let taxValue =
      (item?.taxGroup?.taxes[
        item?.taxGroup?.taxes.length - item?.taxGroup?.taxes.length
      ].taxPercentage /
        100) *
      (item?.unitPrice * item?.quantity -
        (item?.price -
          (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));

    console.log(
      isFloat(taxValue),
      "tax value for float",
      taxValue,
      taxValue.toFixed(2)
    );
    if (isFloat(taxValue)) {
      return taxValue.toFixed(2);
    } else {
      return taxValue + ".00";
    }
  };

  const calculateSGSTAmt = (item: any) => {
    let taxValue =
      (item?.taxGroup?.taxes[
        item?.taxGroup?.taxes.length <= 2
          ? item?.taxGroup?.taxes.length - 1
          : item?.taxGroup?.taxes.length - 2
      ].taxPercentage /
        100) *
      (item?.unitPrice * item?.quantity -
        (item?.price -
          (item?.priceAfterDiscount ? item?.priceAfterDiscount : item?.price)));
    if (isFloat(taxValue)) {
      return taxValue.toFixed(2);
    } else {
      return taxValue + ".00";
    }
  };
  const ReloadFun = () => {
    window.location.reload();
  };
  const routeBack = () => {
    router.push(`../billing/retailBill?orderId=${orderId}`);
    let timOut = setTimeout(ReloadFun);
  };

  const beforePrint = () => {
    let printContents: any = document.getElementById("data")?.innerHTML;
    let originalContent = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.onafterprint = () => {
      document.body.innerHTML = originalContent;
    };
  };
  window.onbeforeprint = beforePrint;

  return (
    <>
      <div className={styles.media}>
        <div  className="bg-white-400 cursor-pointer w-6 h-6">
          {(window.onclick = routeBack)}
          <button>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
              />
            </svg>
          </button>
        </div>
        <div id="data">
          <div className="p-4 bg-white">
            <div className="print:fixed print:top-0">
              <div className="flex justify-between ">
                <img src={headerPref} />
              </div>
              <div className="border border-gray-900"></div>
            </div>
            <table className="w-full">
              <thead>
                <tr>
                  <td>
                    <div className="print:h-[80px]">&nbsp;</div>
                  </td>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div className="print:-mt-[1.5rem]">
                      <div className="flex flex-col">
                        <div className="flex-col ">
                          <div className="print:flex  print:-mt-[5.5rem] print:-mb-[16rem] print:-ml-[2.5rem] h-2 w-2 print:w-[15rem] print:h-[15rem] scale-50 ">
                            <Barcode
                              value={
                                invoiceData?.customerInfo?.appUserDisplayId
                              }
                            />
                          </div>
                        </div>
                        <div className="text-center ml-8">
                          <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-2 font-serif">
                            {headingName}
                          </div>
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="flex justify-between">
                          <div className="flex gap-2">
                            <div className="">
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Name
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem] ">
                                Age/Gender
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem] ">
                                Contact No.
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem] ">
                                Address
                              </div>
                              {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem] ">
                                  Employer
                                </div>
                              ) : null}
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem] ">
                                UHID
                              </div>
                            </div>
                            <div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                  :
                                </div>
                              ) : null}
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.65rem]  capitalize font-serif">
                                {invoiceData?.customerInfo?.fullName
                                  ? invoiceData?.customerInfo?.fullName
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {getAgeFromEpoch(
                                  dateNew(invoiceData?.customerInfo?.dobInEpoch)
                                )
                                  ? getAgeFromEpoch(
                                      dateNew(
                                        invoiceData?.customerInfo?.dobInEpoch
                                      )
                                    )
                                  : "0"}{" "}
                                /{" "}
                                {invoiceData?.customerInfo?.gender
                                  ? invoiceData?.customerInfo?.gender
                                  : "--"}{" "}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {invoiceData?.customerInfo?.phone
                                  ? invoiceData?.customerInfo?.phone
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {" "}
                                {invoiceData?.customerInfo?.address
                                  ? invoiceData?.customerInfo?.address
                                  : "--"}
                              </div>
                              {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                  {ordersData?.employerInfo?.employerName
                                    ? ordersData?.employerInfo?.employerName
                                    : "--"}
                                </div>
                              ) : null}
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {invoiceData?.customerInfo?.appUserDisplayId
                                  ? invoiceData?.customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>
                            </div>
                          </div>
                          <div className="lg:mr-8 print:mr-2 flex gap-2">
                            <div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Bill No.
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Bill/Reg Date
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Referred by
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Center
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Emp No/Auth Code
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Prescribed Doctor
                              </div>
                            </div>
                            <div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.65rem] ">
                                :
                              </div>
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {invoiceData?.invoiceDisplayId
                                  ? invoiceData?.invoiceDisplayId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {dateNew(invoiceData?.createdAt)
                                  ? moment
                                      .unix(invoiceData?.createdAt)
                                      .format(" MMM Do, YYYY, h:mm A")
                                  : "--"}{" "}
                                {/* {moment.unix(invoiceData?.createdAt).format('dddd, MMMM Do, YYYY h:mm:ss A')} */}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {" "}
                                {invoiceData?.referralInfo?.referralType ==
                                "Doctor"
                                  ? invoiceData?.referralInfo?.referralName ||
                                    "--"
                                  : "Self"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {invoiceData?.facilityInfo?.facilityName
                                  ? invoiceData?.facilityInfo?.facilityName
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {" "}
                                {ordersData?.employerInfo?.employeeId
                                  ? ordersData?.employerInfo?.employeeId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {ordersData?.prescribedInfo?.doctorName
                                  ? ordersData?.prescribedInfo?.doctorName
                                  : "--"}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <table className="w-full ">
                            <thead className=" border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th className="font-serif font-semibold pt-1 pb-1 lg:text-xs print:text-[.65rem] ">
                                  #
                                </th>
                                <th className="pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  Department
                                </th>
                                <th className="pl-1 font-semibold break-words lg:text-xs print:text-[.65rem]  font-serif">
                                  Description of Service
                                </th>
                                <th className="pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  SAC Code
                                </th>
                                <th className="pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  Qty
                                </th>
                                <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  Rate
                                </th>
                                <th className="text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  Gross Value
                                </th>
                                {ordersData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                  <th className="text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                    Discount
                                  </th>
                                )}
                                {ordersData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <th
                                    scope="col"
                                    className="text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif"
                                  >
                                    Sponsored(%)
                                  </th>
                                ) : null}
                                <th className="text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  Tax Amt
                                </th>
                                {/* {invoiceData?.lineItems?.taxGroup?.taxes?.map((taxItem: any, index: number) => (
                      <th className="pl-3 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                      {taxItem.taxType}
                    </th>
                    ))} */}
                                <th className="text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  CGST Rate
                                </th>
                                <th className="text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  CGST Amt
                                </th>
                                <th className="text-right pl-1 font-semibold break-words lg:text-xs print:text-[.65rem]  font-serif">
                                  SGST/UTGST Rate
                                </th>
                                <th className="text-right pl-1 font-semibold break-words lg:text-xs print:text-[.65rem]  font-serif">
                                  SGST/UTGST Amt
                                </th>
                                <th className="text-right pl-1 font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                  Net Value
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {invoiceData?.lineItems?.map(
                                (item: any, index: number) => (
                                  <tr key={index}>
                                    <td className=" lg:text-xs print:text-[.65rem]  font-serif text-center">
                                      {index + 1}
                                    </td>
                                    <td className=" lg:text-xs print:text-[.65rem]  pl-1 text-center break-words font-serif">
                                      {item?.itemDescription === "Registration"
                                        ? "Registration"
                                        : item?.departmentInfo
                                            ?.departmentName ||
                                          item?.careProviderInfo?.specialityInfo
                                            ?.specialityName ||
                                          item?.inclusions?.[0]?.departmentInfo
                                            ?.departmentName ||
                                          "--"}
                                    </td>
                                    <td className="break-words pl-1 pt-2 lg:text-xs print:text-[.65rem]  text-center font-serif">
                                      {item?.itemName
                                        ? underscoreWordBreak(item?.itemName)
                                        : "--"}
                                    </td>
                                    <td className="lg:text-xs print:text-[.65rem]  pl-1 text-center font-serif">
                                      {item?.group?.sacNumber
                                        ? item?.group?.sacNumber
                                        : "--"}
                                    </td>
                                    <td className="text-center pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                      {item?.quantity ? item?.quantity : "--"}
                                    </td>
                                    <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                      {" "}
                                      {isFloat(item?.unitPrice)
                                        ? item?.unitPrice
                                        : item?.unitPrice + ".00" || "0.00"}
                                    </td>
                                    {
                                      <td className=" text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                        {isFloat(
                                          item?.unitPrice * item?.quantity -
                                            (item?.priceAfterDiscount
                                              ? item?.price -
                                                item?.priceAfterDiscount
                                              : item?.price - item?.price)
                                        )
                                          ? (
                                              item?.unitPrice * item?.quantity -
                                              (item?.priceAfterDiscount
                                                ? item?.price -
                                                  item?.priceAfterDiscount
                                                : item?.price - item?.price)
                                            ).toFixed(2)
                                          : item?.unitPrice * item?.quantity -
                                              (item?.priceAfterDiscount
                                                ? item?.price -
                                                  item?.priceAfterDiscount
                                                : item?.price - item?.price) +
                                              ".00" || "0.00"}
                                      </td>
                                    }
                                    {ordersData?.orderType ===
                                    MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                      <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                        {isFloat(
                                          item?.price - item?.priceAfterDiscount
                                        )
                                          ? (
                                              item?.price -
                                              item?.priceAfterDiscount
                                            ).toFixed(2)
                                          : item?.price -
                                              item?.priceAfterDiscount >
                                            0
                                          ? item?.price -
                                            item?.priceAfterDiscount +
                                            ".00"
                                          : "0.00"}
                                      </td>
                                    )}
                                    {ordersData?.orderType ===
                                    MedexOrderType.CORPORATE_AGREEMENT ? (
                                      <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                        {isFloat(item?.sponsorshipAmount)
                                          ? item?.sponsorshipAmount
                                          : item?.sponsorshipAmount > 0
                                          ? item?.sponsorshipAmount + ".00"
                                          : "0.00"}
                                        <span>
                                          ({item?.sponsorshipInfo?.sponsorship}
                                          %)
                                        </span>
                                      </td>
                                    ) : null}
                                    <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                      {" "}
                                      {isFloat(
                                        item?.taxAfterDiscount
                                          ? item?.taxAfterDiscount
                                          : item?.taxAmount
                                      )
                                        ? (item?.taxAfterDiscount
                                            ? item?.taxAfterDiscount
                                            : item?.taxAmount
                                          ).toFixed(2)
                                        : Number(
                                            item?.taxAfterDiscount
                                              ? item?.taxAfterDiscount
                                              : item?.taxAmount
                                          ) + ".00" || "0.00"}
                                    </td>
                                    {item?.taxGroup?.taxes?.[
                                      item?.taxGroup?.taxes.length -
                                        item?.taxGroup?.taxes.length
                                    ]?.taxPercentage ? (
                                      item?.taxGroup?.taxes[
                                        item?.taxGroup?.taxes.length -
                                          item?.taxGroup?.taxes.length
                                      ].taxPercentage ? (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {
                                            item?.taxGroup?.taxes[
                                              item?.taxGroup?.taxes.length -
                                                item?.taxGroup?.taxes.length
                                            ].taxPercentage
                                          }
                                          %
                                        </td>
                                      ) : (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {"0.00"}
                                        </td>
                                      )
                                    ) : (
                                      <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                        {"0.00"}
                                      </td>
                                    )}
                                    {item?.taxGroup?.taxes?.[
                                      item?.taxGroup?.taxes.length -
                                        item?.taxGroup?.taxes.length
                                    ]?.taxPercentage ? (
                                      item?.taxGroup?.taxes[
                                        item?.taxGroup?.taxes.length -
                                          item?.taxGroup?.taxes.length
                                      ].taxPercentage ? (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {caclculateCGSTAmt(item)}
                                        </td>
                                      ) : (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {"0.00"}
                                        </td>
                                      )
                                    ) : (
                                      <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                        {"0.00"}
                                      </td>
                                    )}
                                    {item?.taxGroup?.taxes?.[
                                      item?.taxGroup?.taxes.length <= 2
                                        ? item?.taxGroup?.taxes.length - 1
                                        : item?.taxGroup?.taxes.length - 2
                                    ]?.taxPercentage ? (
                                      item?.taxGroup?.taxes[
                                        item?.taxGroup?.taxes.length <= 2
                                          ? item?.taxGroup?.taxes.length - 1
                                          : item?.taxGroup?.taxes.length - 2
                                      ].taxPercentage ? (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {" "}
                                          {
                                            item?.taxGroup?.taxes[
                                              item?.taxGroup?.taxes.length <= 2
                                                ? item?.taxGroup?.taxes.length -
                                                  1
                                                : item?.taxGroup?.taxes.length -
                                                  2
                                            ].taxPercentage
                                          }
                                          %
                                        </td>
                                      ) : (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {" "}
                                          {"0.00"}
                                        </td>
                                      )
                                    ) : (
                                      <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                        {" "}
                                        {"0.00"}
                                      </td>
                                    )}
                                    {item?.taxGroup?.taxes?.[
                                      item?.taxGroup?.taxes.length <= 2
                                        ? item?.taxGroup?.taxes.length - 1
                                        : item?.taxGroup?.taxes.length - 2
                                    ]?.taxPercentage ? (
                                      item?.taxGroup?.taxes[
                                        item?.taxGroup?.taxes.length <= 2
                                          ? item?.taxGroup?.taxes.length - 1
                                          : item?.taxGroup?.taxes.length - 2
                                      ].taxPercentage ? (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {" "}
                                          {calculateSGSTAmt(item)}
                                        </td>
                                      ) : (
                                        <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                          {" "}
                                          {"0.00"}
                                        </td>
                                      )
                                    ) : (
                                      <td className="text-right pl-1 lg:text-xs print:text-[.65rem]  font-serif">
                                        {" "}
                                        {"0.00"}
                                      </td>
                                    )}
                                    <td className=" lg:text-xs print:text-[.65rem]  pl-1 font-serif text-right">
                                      {isFloat(
                                        item?.totalAfterDiscount > 0
                                          ? item?.totalAfterDiscount
                                          : item?.netValue
                                      )
                                        ? (item?.totalAfterDiscount > 0
                                            ? item?.totalAfterDiscount
                                            : item?.netValue
                                          ).toFixed(2)
                                        : (item?.totalAfterDiscount > 0
                                            ? item?.totalAfterDiscount
                                            : item?.netValue) + ".00" || "0.00"}
                                    </td>
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                        <div className="flex justify-between mt-6">
                          <div>
                            <div className="flex">
                              {ApiData?.payments || invoiceData?.payments ? (
                                <>
                                  <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem]  font-serif border-b-2 pr-6 border-gray-800">
                                    Payments
                                  </div>
                                  <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem]  font-serif border-b-2 lg:ml-3 print:ml-1 lg:pr-20 print:pr-16 border-gray-800">
                                    Receipt No
                                  </div>
                                  <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem]  font-serif border-b-2 lg:ml-3 print:ml-1 lg:pr-20 print:pr-12 border-gray-800">
                                    Pay Mode
                                  </div>
                                  <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem]  font-serif border-b-2 lg:ml-3 print:ml-1 lg:pr-20 print:pr-4 border-gray-800">
                                    Amount Paid
                                  </div>
                                </>
                              ) : null}
                            </div>
                            {ApiData?.payments || invoiceData?.payments ? (
                              <>
                                {invoiceData?.payments?.map(
                                  (data: any, idx: any) => (
                                    <div key={idx} className="flex mt-2">
                                      <div className=" w-16 lg:text-xs print:text-[.65rem]  font-serif text-left">
                                        {dateNew(data?.paymentDate)
                                          ? dateNew(data?.paymentDate)
                                          : "-"}
                                      </div>
                                      <div className="lg:w-36 print:w-28 lg:ml-8 print:ml-3 lg:text-xs print:text-[.65rem]  font-serif text-left">
                                        {data?.paymentDisplayId
                                          ? data?.paymentDisplayId
                                          : "--"}
                                      </div>
                                      <div className="lg:ml-2 w-20 break-words lg:text-xs print:text-[.65rem]  font-serif text-left ">
                                        {data?.paymentMethod
                                          ? data?.paymentMethod
                                          : "--"}
                                      </div>
                                      <div className="lg:ml-14 print:ml-4 w-16 justify-end lg:text-xs print:text-[.65rem]  font-serif text-right">
                                        {isFloat(data?.paymentAmount / 100)
                                          ? (data?.paymentAmount / 100).toFixed(
                                              2
                                            )
                                          : data?.paymentAmount / 100 + ".00" ||
                                            "0.00"}
                                      </div>
                                    </div>
                                  )
                                )}
                              </>
                            ) : null}
                          </div>

                          <div className="">
                            <div className="flex m-2 print:mt-4">
                              <div className="flex justify-between">
                                <div className="">
                                  <div className="lg:text-xs print:text-[.65rem]  text-left font-serif font-bold  text-gray-800 font-serif">
                                    Bill Amount
                                  </div>
                                  {ordersData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-left font-serif font-bold  text-gray-800 font-serif">
                                      Sponsored Amount
                                    </div>
                                  ) : null}
                                  {ordersData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                    <div className="lg:text-xs print:text-[.65rem]  text-left font-serif font-bold  text-gray-800 font-serif">
                                      Total Discount
                                    </div>
                                  )}
                                  {ApiData?.payments ||
                                  invoiceData?.payments ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-left font-serif font-bold  text-gray-800 font-serif">
                                      Amount Paid
                                    </div>
                                  ) : null}
                                  {ApiData?.payments ||
                                  invoiceData?.payments ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-left  font-serif font-bold  text-gray-800 font-serif">
                                      Patient Payment
                                    </div>
                                  ) : null}
                                  {localTotalPaidAmount -
                                  localTotalPaidAmount ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-left font-serif font-bold  text-gray-800 font-serif">
                                      Patient Due
                                    </div>
                                  ) : null}
                                </div>
                                <div className="lg:ml-2 print:ml-1">
                                  <div className="lg:text-xs print:text-[.65rem]  font-serif  text-gray-800 font-serif">
                                    :
                                  </div>
                                  <div className="lg:text-xs print:text-[.65rem]  font-serif  text-gray-800 font-serif">
                                    :
                                  </div>
                                  {ApiData?.payments ||
                                  invoiceData?.payments ? (
                                    <div className="lg:text-xs print:text-[.65rem]  font-serif  text-gray-800 font-serif">
                                      :
                                    </div>
                                  ) : null}
                                  {ApiData?.payments ||
                                  invoiceData?.payments ? (
                                    <div className="lg:text-xs print:text-[.65rem]  font-serif  text-gray-800 font-serif">
                                      :
                                    </div>
                                  ) : null}
                                </div>
                                <div>
                                  <div className="lg:text-xs print:text-[.65rem]  text-right font-serif text-gray-600 lg:ml-4">
                                    {isFloat(invoiceData?.totalAmount)
                                      ? (invoiceData?.totalAmount).toFixed(2)
                                      : invoiceData?.totalAmount + ".00" ||
                                        "0.00"}
                                  </div>
                                  {ApiData?.payments ||
                                  (invoiceData?.payments &&
                                    ordersData?.orderType !==
                                      MedexOrderType.CORPORATE_AGREEMENT) ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-right font-serif text-gray-600 ml-4">
                                      {isFloat(
                                        invoiceData?.totalAmount -
                                          localTotalPaidAmount
                                      )
                                        ? (
                                            invoiceData?.totalAmount -
                                            localTotalPaidAmount
                                          ).toFixed(2)
                                        : invoiceData?.totalAmount -
                                            localTotalPaidAmount +
                                            ".00" || "0.00"}
                                    </div>
                                  ) : null}
                                  {ordersData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-right font-serif text-gray-600 ml-4">
                                      {isFloat(
                                        invoiceData?.totalAmount -
                                          localTotalPaidAmount
                                      )
                                        ? (
                                            invoiceData?.totalAmount -
                                            localTotalPaidAmount
                                          ).toFixed(2)
                                        : invoiceData?.totalAmount -
                                            localTotalPaidAmount +
                                            ".00" || "0.00"}
                                    </div>
                                  ) : null}
                                  {ApiData?.payments ||
                                  invoiceData?.payments ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-right font-serif text-gray-600 ml-4">
                                      {isFloat(localTotalPaidAmount)
                                        ? localTotalPaidAmount.toFixed(2)
                                        : localTotalPaidAmount + ".00" ||
                                          "0.00"}
                                    </div>
                                  ) : null}
                                  {ApiData?.payments ||
                                  invoiceData?.payments ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-right font-serif text-gray-600 ml-4">
                                      {isFloat(localTotalPaidAmount)
                                        ? localTotalPaidAmount.toFixed(2)
                                        : localTotalPaidAmount + ".00" ||
                                          "0.00"}
                                    </div>
                                  ) : null}
                                  {localTotalPaidAmount -
                                  localTotalPaidAmount ? (
                                    <div className="lg:text-xs print:text-[.65rem]  text-right font-serif text-gray-600 ml-4">
                                      {localTotalPaidAmount -
                                        localTotalPaidAmount}
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-between mt-6">
                          <div className="print:w-[16rem]">
                            <span className="font-semibold lg:text-xs print:text-[.65rem]  font-serif text-gray-800 font-serif">
                              Received With Thanks:
                            </span>
                            {invoiceData?.totalAmount ===
                            invoiceData?.totalAmount - localTotalPaidAmount ? (
                              <span className="pl-3 lg:text-xs print:text-[.65rem]  font-serif">
                                {inWords(
                                  Math.round(
                                    invoiceData?.totalAmount -
                                      localTotalPaidAmount
                                  )
                                )}
                              </span>
                            ) : (
                              <span className="pl-3 lg:text-xs print:text-[.65rem]  font-serif">
                                {inWords(Math.round(localTotalPaidAmount))}
                              </span>
                            )}

                            {console.log(ApiData, "api data in prits")}
                          </div>
                          <div className="lg:text-xs print:text-[.65rem]  font-serif">
                            <span className="font-semibold lg:text-xs print:text-[.65rem]  text-gray-800 font-serif">
                              Authorized Signature
                            </span>
                            <span className="pl-3 lg:text-xs print:text-[.65rem]  font-serif">
                              (
                              {ordersData?.metaInfo?.user_metadata?.fullName
                                ? ordersData?.metaInfo?.user_metadata?.fullName
                                : "--"}
                              )
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>

              <tfoot>
                <tr>
                  <td>
                    <div  className="print:h-[80px]">&nbsp;</div>
                  </td>
                </tr>
              </tfoot>
            </table>
            <div>
              <div className=" border-t-2 border-gray-800 print:fixed print:bottom-0  mt-4 break-inside-avoid">
                <img src={footerContentPref} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InvoiceAfterCheckout;