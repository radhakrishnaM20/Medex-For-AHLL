import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import styles from "../../styles/DownloadPopup.module.css";
import Barcode from "react-barcode";
import { MedexOrderType, MedexOrderStatus } from "../../models/MedexOrder";
import depositservice from "../../services/deposit.service";
import moment from "moment";

const DepositServicePrint = ({
  download,
  setDownload,
  open,
  setOpen,
  ApiData,
  customerInfo,
  convertedOrderInfo,
  tableItemData,
  inclusionsPresent,
  headerPref,
  footerPref,
}: any) => {
  const [loading, setLoading] = useState(false);
  const { orderId, paymentId, authToken, facilityId, invoiceDownload }: any =
    useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  // const exchangeToken = localStorage.getItem("exchangeToken");
  // const [tableItemData, setTableItemData] = useState<any>();
  // const [headerPref, setHeadePref] = useState<any>();
  // const [footerContentPref, setFooterContentPref] = useState<any>();
  // const [ordersData, setOrdersData] = useState<any>();
  // const [customerInfo, setCustomerInfo] = useState<any>();
  // const [inclusionsPresent, setInclusionsPresent] = useState<any>();
  // const [convertedOrderInfo, setConvertedOrderInfo] = useState<any>();
  // const preferencesList = useAppSelector((state: any) => state?.preferences);

  let localTotalPaidAmount = 0;

  // const depositId: any = localStorage.getItem("depositId");

  // const getDeposit = async () => {
  //   await depositservice.getDepositsByDepositId(depositId).then(async (res) => {
  //     await HeaderFun(res?.data?.depositData?.facilityInfo?.facilityId);
  //     setCustomerInfo(res?.data?.depositData);
  //     setConvertedOrderInfo(res?.data?.depositData?.convertedInfo?.map((item: any) => (item)))
  //     setTableItemData(() => res?.data?.depositData?.skus);
  //     setInclusionsPresent(res?.data?.depositData?.skus?.[0]?.inclusions);
  //   });
  // };

  // const HeaderFun = async (facilityId: any) => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS,
  //     authToken, facilityId
  //   );
  //   setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  // };

  // const FooterFun = async () => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS,
  //     authToken
  //   );
  //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  // };

  const PrintFun = () => {
    window.print();
  };

  // useEffect(() => {
  //   (async () => {
  //     getDeposit();
  //     HeaderFun();
  //     FooterFun();

  //     const myTimeout = setTimeout(PrintFun, 1500);
  //   })();
  // }, [download, open]);

  // useEffect(() => {
  //   const fetchData = async () => {
  //     await Promise.all([
  //       getDeposit(),
  //       // HeaderFun(),
  //       // FooterFun()
  //     ]);

  //     setTimeout(PrintFun, 2000);
  //   };

  //   fetchData();
  // }, []);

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
        ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) + "Crore "
        : "";
    str +=
      n[2] != 0
        ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) + "Lakh "
        : "";
    str +=
      n[3] != 0
        ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) + "Thousand "
        : "";
    str +=
      n[4] != 0
        ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) + "Hundred "
        : "";
    str +=
      n[5] != 0
        ? (str != "" ? "and " : "") +
          (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]]) +
          "Only "
        : "Only";
    return str;
  }

  if (tableItemData?.payments) {
    localTotalPaidAmount = tableItemData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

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

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    return item;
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

  function calculateConsumedQty(skuId: any) {
    const objConsumedQty = customerInfo?.convertedInfo?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return (
        Number(accumulator) +
        Number(
          item?.convertedOrder?.filter(
            (orderItem: any) => orderItem.itemId === skuId
          )?.length
        )
      );
    },
    0);
    return objConsumedQty;
  }

  function calculateBalanceQty(skuId: any, ActualQty: any) {
    const objConsumedQty = customerInfo?.convertedInfo?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return (
        Number(accumulator) +
        Number(
          item?.convertedOrder?.filter(
            (orderItem: any) => orderItem.itemId === skuId
          )?.length
        )
      );
    },
    0);

    const objCancelledQty = customerInfo?.convertedInfo?.reduce(function (
      accumulator: any,
      item: any
    ) {
      return (
        Number(accumulator) +
        Number(
          item?.convertedOrder?.filter(
            (orderItem: any) =>
              orderItem.itemId === skuId && orderItem?.status === "cancelled"
          )?.length
        )
      );
    },
    0);
    return ActualQty - objConsumedQty + objCancelledQty;
  }
  return (
    <>
      <style jsx>
        {`@media print{
    @page{ 
        margin: 0;
        size: A4 portrait
    }`}
      </style>
      <div id="data">
        <div className="pr-4 pl-4 bg-white ">
          <div className="header1">
            <div className="flex print:h-[6rem] pt-[8px]">
              <img className="print:w-[49rem]" src={headerPref} />
            </div>
            <div className="border border-gray-900"></div>
          </div>
          <table className="w-full">
            <thead>
              <tr>
                <td>
                  <div className="empty-header">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div className="">
                    <div className="flex flex-col">
                      <div className="flex-col">
                        <div className=" print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50  ">
                          <Barcode
                            height={80}
                            value={customerInfo?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>
                      <div className="flex-col text-center ml-8">
                        <div className="font-black lg:text-xl  print:text-[0.875rem] lg:pt-8 print:pt-6  font-serif">
                          Deposit Print
                        </div>
                      </div>
                    </div>
                    <div className="lg:mt-4 print:pt-4">
                      <div className="flex justify-between">
                        <div className="flex gap-2">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.6rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Contact No.
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.6rem]">
                              Address
                            </div>
                            <div className="font-serif break-all font-semibold lg:text-xs print:text-[.6rem]">
                              UHID
                            </div>
                            {/* {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.6rem]">
                                Corporate
                              </div>
                            ) : null} */}
                            {/* {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.6rem]">
                                Plan
                              </div>
                            ) : null} */}
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif  lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            {/* {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                            ) : null}
                            {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                            ) : null} */}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] break-words capitalize font-serif">
                              {customerInfo?.customerInfo?.fullName
                                ? customerInfo?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem]  font-serif">
                              {getAgeFromEpoch(
                                dateNew(customerInfo?.customerInfo?.dobInEpoch)
                              )
                                ? getAgeFromEpoch(
                                    dateNew(
                                      customerInfo?.customerInfo?.dobInEpoch
                                    )
                                  )
                                : "0"}{" "}
                              /{" "}
                              {customerInfo?.customerInfo?.gender
                                ? customerInfo?.customerInfo?.gender
                                : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {customerInfo?.customerInfo?.phone
                                ? customerInfo?.customerInfo?.phone
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                              {" "}
                              {customerInfo?.customerInfo?.address
                                ? customerInfo?.customerInfo?.address
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.6rem]  font-serif">
                              {customerInfo?.customerInfo?.appUserDisplayId
                                ? customerInfo?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                            {/* {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.6rem] line-clamp-1 w-80 break-words uppercase font-serif">
                                {ordersData?.employerInfo?.employerName
                                  ? ordersData?.employerInfo?.employerName
                                  : "--"}
                              </div>
                            ) : null}
                            {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.6rem] break-words w-72 font-serif">
                                {ordersData?.lineItems?.[0]?.agreementInfo
                                  ?.aggrementName
                                  ? ordersData?.lineItems?.[0]?.agreementInfo
                                    ?.aggrementName
                                  : "--"}
                              </div>
                            ) : null} */}
                          </div>
                        </div>
                        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8"></div>
                        <div className="pr-6 flex gap-2">
                          <div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Disposit Id.
                            </div>
                            <div className="font-semibold break-after-column lg:text-xs print:text-[.6rem] font-serif">
                              Created At
                            </div>
                            <div className="font-semibold break-after-avoid lg:text-xs print:text-[.6rem] font-serif">
                              Referred by
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Center
                            </div>
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {customerInfo?.depositDisplayId
                                ? customerInfo?.depositDisplayId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {moment
                                .unix(customerInfo?.createdAt)
                                .format(" MMM Do, YYYY, h:mm A")}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {" "}
                              {customerInfo?.referralInfo?.referralName
                                ? customerInfo?.referralInfo?.referralName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {customerInfo?.facilityInfo?.facilityName
                                ? customerInfo?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <table className="w-full">
                          <thead className=" border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-serif font-semibold lg:text-xs print:text-[.6rem] pt-1 pb-1 lg:text-xs print:text-[.6rem]">
                                S.NO
                              </th>
                              <th className=" font-semibold pl-1  break-words text-center lg:text-xs print:text-[.6rem] font-serif">
                                Item Name
                              </th>
                              {/* <th className=" break-words pl-1 text-center font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Item Code
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.6rem] font-serif">
                                Group
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.6rem] font-serif">
                                Sub Group
                              </th> */}
                              <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Rate
                              </th>
                              <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Unit Price
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Quantity
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Price
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Tax
                              </th>
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {tableItemData ? (
                              tableItemData?.map((contest: any, idx: any) => {
                                return (
                                  <tr>
                                    <td className=" pl-1  lg:text-xs print:text-[.6rem] break-words font-serif">
                                      {idx + 1}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.6rem] break-words text-center font-serif">
                                      <div>
                                        {contest.inclusions.length > 0 ? (
                                          <a className="underline text-center break-words text-grey-700 mt-2 mr-2 cursor-pointer">
                                            {contest?.itemName
                                              ? underscoreWordBreak(
                                                  contest?.itemName
                                                )
                                              : "--"}
                                          </a>
                                        ) : contest?.itemName ? (
                                          contest?.itemName
                                        ) : (
                                          "--"
                                        )}
                                      </div>
                                    </td>

                                    {/* <td className="pl-1  lg:text-xs print:text-[.6rem] break-words text-center font-serif">
                                      {contest?.itemCode
                                        ? contest?.itemCode
                                        : "--"}
                                    </td>

                                    <td className="pl-1  lg:text-xs print:text-[.6rem] break-words text-center font-serif">
                                      {contest?.group?.groupName
                                        ? contest?.group?.groupName
                                        : "--"}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.6rem] break-words text-center font-serif">
                                      {contest?.subGroup?.subGroupName
                                        ? contest?.subGroup?.subGroupName
                                        : "--"}
                                    </td> */}
                                    <td className="pl-1 lg:text-xs print:text-[.6rem] break-words text-right font-serif">
                                      {isFloat(Number(contest?.unitPrice))
                                        ? Number(contest?.unitPrice).toFixed(2)
                                        : Number(contest?.unitPrice) + ".00" ||
                                          "0.00"}
                                    </td>

                                    <td className="pl-1 lg:text-xs print:text-[.6rem] break-words text-right font-serif">
                                      {isFloat(Number(contest?.price))
                                        ? Number(contest?.price).toFixed(2)
                                        : Number(contest?.price) + ".00" ||
                                          "0.00"}
                                    </td>

                                    <td className="pl-1  lg:text-xs print:text-[.6rem] break-words text-right font-serif">
                                      {tableItemData[idx].quantity
                                        ? tableItemData[idx].quantity
                                        : "--"}
                                    </td>

                                    <td className="pl-1  lg:text-xs print:text-[.6rem] break-words text-right font-serif">
                                      {isFloat(
                                        Number(contest?.unitPrice) *
                                          Number(tableItemData[idx]?.quantity)
                                      )
                                        ? (
                                            Number(contest?.unitPrice) *
                                            Number(tableItemData[idx]?.quantity)
                                          ).toFixed(2)
                                        : Number(contest?.unitPrice) *
                                            Number(
                                              tableItemData[idx]?.quantity
                                            ) +
                                            ".00" || "0.00"}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.6rem]  text-right font-serif">
                                      {isFloat(Number(contest?.taxAmount))
                                        ? Number(contest.taxAmount).toFixed(2)
                                        : Number(contest.taxAmount) + ".00" ||
                                          "0.00"}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.6rem] break-words text-right font-serif">
                                      {isFloat(Number(contest?.netValue))
                                        ? Number(contest?.netValue).toFixed(2)
                                        : Number(contest?.netValue) + ".00" ||
                                          "0.00"}
                                    </td>
                                  </tr>
                                );
                              })
                            ) : (
                              <h1></h1>
                            )}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex justify-between lg:mt-2">
                        <div className="w-full lg:pt-8 print:pt-4">
                          <span className="lg:pl-2 w-16 justify-end lg:text-md font-semibold print:text-xs font-serif">
                            Inclusion(s) :{" "}
                          </span>
                          <table className="w-full table-auto">
                            <thead className="border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-2 justify-end lg:text-xs print:text-[.6rem] font-serif text-left"
                                >
                                  S.NO
                                </th>

                                <th
                                  scope="col"
                                  className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                >
                                  Item Name
                                </th>
                                {/* <th
                                  scope="col"
                                  className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                >
                                  SKU Code
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left"
                                >
                                  Group
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left"
                                >
                                  Sub Group
                                </th> */}
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                >
                                  Quantity
                                </th>
                                {customerInfo?.convertedInfo ? (
                                  <th
                                    scope="col"
                                    className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                  >
                                    Used.Qty
                                  </th>
                                ) : null}

                                {customerInfo?.convertedInfo ? (
                                  <th
                                    scope="col"
                                    className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                  >
                                    Balance.Qty
                                  </th>
                                ) : null}
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {tableItemData ? (
                                inclusionsPresent?.map(
                                  (contest: any, idx: any) => {
                                    return (
                                      <tr>
                                        <td className=" lg:pl-2 w-2 justify-end lg:text-xs print:text-[.6rem] font-serif text-left">
                                          {idx + 1}
                                        </td>
                                        {
                                          <td className="lg:pl-2 w-32 justify-end break-words lg:text-xs print:text-[.6rem] font-serif text-center">
                                            {contest?.skuName
                                              ? underscoreWordBreak(
                                                  contest?.skuName
                                                )
                                              : "--"}
                                          </td>
                                        }

                                        {/* <td className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center">
                                          {contest?.skuCode}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left">
                                          {contest?.skuGroup?.skuGroupName
                                            ? contest?.skuGroup?.skuGroupName
                                            : contest?.skuGroup?.skuGroupName}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left">
                                          {contest?.skuSubGroup?.skuSubGroupName
                                            ? contest?.skuSubGroup
                                              ?.skuSubGroupName
                                            : contest?.skuSubGroup
                                              ?.skuSubGroupName}
                                        </td> */}

                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center">
                                          {contest?.skuQuantity}
                                        </td>
                                        {customerInfo?.convertedInfo ? (
                                          <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center">
                                            {calculateConsumedQty(
                                              contest?.skuId
                                            )}
                                          </td>
                                        ) : null}

                                        {customerInfo?.convertedInfo ? (
                                          <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center">
                                            {calculateBalanceQty(
                                              contest?.skuId,
                                              contest?.skuQuantity
                                            )}
                                          </td>
                                        ) : null}
                                      </tr>
                                    );
                                  }
                                )
                              ) : (
                                <tr>
                                  <td
                                    colSpan={100} // Ensures it spans the full table width
                                    className="px-5 py-5 text-center text-md font-semibold text-gray-800"
                                  >
                                    <div className="flex flex-col items-center justify-center my-4">
                                      <img
                                        src="/icons/undraw_no-data.svg"
                                        alt="Empty Icon"
                                        width={100}
                                        height={100}
                                      />
                                      <span className="font-semibold mt-2 text-gray-900">
                                        No Items Added
                                      </span>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      {customerInfo?.convertedInfo ? (
                        <div>
                          <h1 className="pt-8 print:pt-4 lg:pl-2 justify-end lg:text-md font-semibold print:text-xs font-serif">
                            Order Summary :
                          </h1>
                          <table className="w-full table-auto">
                            <thead className="border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-6 justify-end lg:text-xs print:text-[.6rem] font-serif text-left"
                                >
                                  S.NO
                                </th>

                                <th
                                  scope="col"
                                  className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                >
                                  Item Name
                                </th>
                                {/* <th
                                  scope="col"
                                  className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                >
                                  Item Description
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                >
                                  Item Code
                                </th> */}
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left"
                                >
                                  Status
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left"
                                >
                                  Converted at
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center"
                                >
                                  Converted By
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {convertedOrderInfo ? (
                                convertedOrderInfo?.map((item: any, idx: any) =>
                                  item?.convertedOrder?.map((contest: any) => {
                                    return (
                                      <tr>
                                        <td className=" lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left">
                                          {idx + 1}
                                        </td>
                                        {
                                          <td className="lg:pl-2 w-32 justify-end break-words lg:text-xs print:text-[.6rem] font-serif text-center">
                                            {contest?.itemName
                                              ? underscoreWordBreak(
                                                  contest?.itemName
                                                )
                                              : "--"}
                                          </td>
                                        }
                                        {/* <td className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center">
                                          {
                                            contest
                                              ?.itemDescription ? contest
                                              ?.itemDescription
                                              : "--"}
                                        </td>

                                        <td className="lg:pl-2 w-32 justify-end lg:text-xs print:text-[.6rem] font-serif text-center">
                                          {contest
                                            ?.itemCode
                                            ? contest
                                              ?.itemCode
                                            : "--"}
                                        </td> */}
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left">
                                          {contest?.status === "cancelled"
                                            ? "Cancelled"
                                            : item?.description
                                            ? item?.description
                                            : "--"}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-left">
                                          {item?.convertedAt
                                            ? moment
                                                .unix(item?.convertedAt)
                                                .format(" MMM Do, YYYY, h:mm A")
                                            : "--"}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.6rem] font-serif text-center">
                                          {customerInfo?.metaInfo?.userName
                                            ? customerInfo?.metaInfo?.userName
                                            : "--"}
                                        </td>
                                      </tr>
                                    );
                                  })
                                )
                              ) : (
                                <tr>
                                  <td
                                    colSpan={100} // Ensures it spans the full table width
                                    className="px-5 py-5 text-center text-md font-semibold text-gray-800"
                                  >
                                    <div className="flex flex-col items-center justify-center my-4">
                                      <img
                                        src="/icons/undraw_no-data.svg"
                                        alt="Empty Icon"
                                        width={100}
                                        height={100}
                                      />
                                      <span className="font-semibold mt-2 text-gray-900">
                                        No Items Added
                                      </span>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>
                  <div className="empty-footer">&nbsp;</div>
                </td>
              </tr>
            </tfoot>
          </table>
          <div className="footer1">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-[6rem] pb-2">
              <img className=" print:w-[49rem]" src={footerPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DepositServicePrint;
