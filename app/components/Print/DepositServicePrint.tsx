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
}: any) => {
  const [loading, setLoading] = useState(false);
  const { orderId, paymentId, authToken, facilityId, invoiceDownload }: any =
    useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const exchangeToken = localStorage.getItem("exchangeToken");
  const [tableItemData, setTableItemData] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [ordersData, setOrdersData] = useState<any>();
  const [customerInfo, setCustomerInfo] = useState<any>();
  const [inclusionsPresent, setInclusionsPresent] = useState<any>();
  const preferencesList = useAppSelector((state: any) => state?.preferences);

  let localTotalPaidAmount = 0;

  const depositId: any = localStorage.getItem("depositId");

  console.log(depositId, "depositId");

  const getDeposit = async () => {
    await depositservice.getDepositsByDepositId(depositId).then((res) => {
      console.log(res?.data?.depositData, `Deposit data api call`);
      setCustomerInfo(res?.data?.depositData);
      setTableItemData(() => res?.data?.depositData?.skus);
      setInclusionsPresent(res?.data?.depositData?.skus?.[0]?.inclusions);
    });
  };
  console.log(customerInfo, "tableItemData");

  const HeaderFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  };

  const FooterFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  const PrintFun = () => {
      window.print();
  };

  useEffect(() => {
    (async () => {
      getDeposit();
      HeaderFun();
      FooterFun();

      const myTimeout = setTimeout(PrintFun, 1500);
    })();
  }, [download, open]);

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

  const caclculateCGSTAmt = (item: any) => {
    console.log(
      item?.taxGroup?.taxes[
        item?.taxGroup?.taxes.length - item?.taxGroup?.taxes.length
      ].taxPercentage,
      "forTaxCaluculation"
    );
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

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    console.log(item, "ncjdcbcbbsu");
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

  return (
    <>
      <div id="data" className={styles.media}>
        <div className="p-4 bg-white ">
          <div className="print:fixed print:top-0">
            <div className="flex print:max-h-16 print:w-auto">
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
                  <div className="print:-mt-[2rem]">
                    <div className="flex flex-col">
                      <div className="flex-col">
                        <div className=" print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[2.5rem] h-2 w-2 print:w-[15rem] print:h-[15rem] scale-50  ">
                          <Barcode value={customerInfo?.appUserDisplayId} />
                        </div>
                      </div>
                      <div className="flex-col text-center ml-8">
                        <div className="font-black lg:text-xl  print:text-[0.875rem] lg:pt-8 print:pt-4 font-serif">
                          Deposit Print
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between">
                        <div className="flex gap-2">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.65rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Contact No.
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.65rem]">
                              Address
                            </div>
                            <div className="font-serif break-all font-semibold lg:text-xs print:text-[.65rem]">
                              UHID
                            </div>
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.65rem]">
                                Corporate
                              </div>
                            ) : null}
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.65rem]">
                                Plan
                              </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif  lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.65rem]">
                                :
                              </div>
                            ) : null}
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.65rem]">
                                :
                              </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.65rem] break-words capitalize font-serif">
                              {customerInfo?.customerInfo?.fullName
                                ? customerInfo?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem]  font-serif">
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
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {customerInfo?.customerInfo?.phone
                                ? customerInfo?.customerInfo?.phone
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] break-after-auto font-serif">
                              {" "}
                              {customerInfo?.customerInfo?.address
                                ? customerInfo?.customerInfo?.address
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.65rem]  font-serif">
                              {customerInfo?.customerInfo?.appUserDisplayId
                                ? customerInfo?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.65rem] line-clamp-1 w-80 break-words uppercase font-serif">
                                {ordersData?.employerInfo?.employerName
                                  ? ordersData?.employerInfo?.employerName
                                  : "--"}
                              </div>
                            ) : null}
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.65rem] break-words w-72 font-serif">
                                {ordersData?.lineItems?.[0]?.agreementInfo
                                  ?.aggrementName
                                  ? ordersData?.lineItems?.[0]?.agreementInfo
                                      ?.aggrementName
                                  : "--"}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        <div className="overflow-x-auto sm:-mx-6 lg:-mx-8"></div>
                        <div className="pr-6 flex gap-2">
                          <div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Disposit Id.
                            </div>
                            <div className="font-semibold break-after-column lg:text-xs print:text-[.65rem] font-serif">
                              Created At
                            </div>
                            <div className="font-semibold break-after-avoid lg:text-xs print:text-[.65rem] font-serif">
                              Referred by
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Center
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Prescribed Doctor
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Emp No/Auth Code
                            </div>
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {customerInfo?.depositDisplayId
                                ? customerInfo?.depositDisplayId
                                : "--"}
                            </div>
                            {console.log(
                              customerInfo?.createdAt,
                              "customerInfo?.createdAt"
                            )}
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {moment
                                .unix(customerInfo?.createdAt)
                                .format(" MMM Do, YYYY, h:mm A")}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {" "}
                              {customerInfo?.referralInfo?.referralType ==
                              "Doctor"
                                ? customerInfo?.referralInfo?.referralName ||
                                  "--"
                                : "Self"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {customerInfo?.facilityInfo?.facilityName
                                ? customerInfo?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {ordersData?.prescribedInfo?.doctorName
                                ? ordersData?.prescribedInfo?.doctorName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {ordersData?.employerInfo?.employeeId
                                ? ordersData?.employerInfo?.employeeId
                                : "--"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <table className="w-full">
                          <thead className=" border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-serif font-semibold lg:text-xs print:text-[.65rem] pt-1 pb-1 lg:text-xs print:text-[.65rem]">
                                #
                              </th>
                              <th className=" font-semibold pl-1  break-words text-center lg:text-xs print:text-[.65rem] font-serif">
                                Item Name
                              </th>
                              <th className=" break-words pl-1 text-center font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Item Code
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.65rem] font-serif">
                                Group
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.65rem] font-serif">
                                Sub Group
                              </th>
                              <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Rate
                              </th>
                              <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Unit Price
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Quantity
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Price
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Tax
                              </th>
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {tableItemData ? (
                              tableItemData?.map((contest: any, idx: any) => {
                                console.log(contest, "packageName");
                                return (
                                  <tr>
                                    <td className=" pl-1  lg:text-xs print:text-[.65rem] break-words font-serif">
                                      {idx + 1}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-center font-serif">
                                      <div>
                                        {contest.inclusions.length > 0 ? (
                                          <a className="underline text-center text-grey-700 mt-2 mr-2 cursor-pointer">
                                            {contest?.itemName
                                              ? contest?.itemName
                                              : "--"}
                                          </a>
                                        ) : contest?.itemName ? (
                                          contest?.itemName
                                        ) : (
                                          "--"
                                        )}
                                      </div>
                                    </td>

                                    <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-center font-serif">
                                      {contest?.itemCode
                                        ? contest?.itemCode
                                        : "--"}
                                    </td>

                                    <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-center font-serif">
                                      {contest?.group?.groupName
                                        ? contest?.group?.groupName
                                        : "--"}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-center font-serif">
                                      {contest?.subGroup?.subGroupName
                                        ? contest?.subGroup?.subGroupName
                                        : "--"}
                                    </td>
                                    <td className="pl-1 lg:text-xs print:text-[.65rem] break-words text-right font-serif">
                                      {contest?.unitPrice
                                        ? contest?.unitPrice
                                        : "--"}
                                    </td>

                                    <td className="pl-1 lg:text-xs print:text-[.65rem] break-words text-right font-serif">
                                      {contest?.price ? contest?.price : "--"}
                                    </td>

                                    <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-right font-serif">
                                      {tableItemData[idx].quantity
                                        ? tableItemData[idx].quantity
                                        : "--"}
                                    </td>

                                    <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-right font-serif">
                                      {Number(contest?.unitPrice) *
                                        Number(tableItemData[idx]?.quantity)}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.65rem]  text-right font-serif">
                                      {Math.round(
                                        contest?.taxAmount
                                          ? contest.taxAmount
                                          : "0"
                                      )}
                                    </td>
                                    <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-right font-serif">
                                      {contest?.netValue
                                        ? contest?.netValue
                                        : "--"}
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

                      <div className="flex justify-between mt-2">
                        <div className="w-full pt-8">
                          <span className="lg:pl-2 w-16 justify-end lg:text-md font-semibold print:text-xs font-serif">Available Service(s) : </span>
                          <table className="w-full table-auto">
                            <thead className="border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  S.NO
                                </th>

                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-center"
                                >
                                  Item Name
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  SKU Code
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  Group
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  Sub Group
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  QUANTITY
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {tableItemData ? (
                                inclusionsPresent?.map(
                                  (contest: any, idx: any) => {
                                    {
                                      console.log(
                                        contest,
                                        "tableItemData?.inclusions"
                                      );
                                    }
                                    return (
                                      <tr>
                                        <td className=" lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {idx + 1}
                                        </td>
                                        {
                                          <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-center">
                                            {contest?.skuName}
                                          </td>
                                        }

                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.skuCode}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.skuGroup?.skuGroupName
                                            ? contest?.skuGroup?.skuGroupName
                                            : contest?.skuGroup?.skuGroupName}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.skuSubGroup?.skuSubGroupName
                                            ? contest?.skuSubGroup
                                                ?.skuSubGroupName
                                            : contest?.skuSubGroup
                                                ?.skuSubGroupName}
                                        </td>

                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.skuQuantity}
                                        </td>
                                      </tr>
                                    );
                                  }
                                )
                              ) : (
                                <tr>
                                  <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                                    No Items Added
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      {customerInfo?.convertedInfo ? (
                        <div>
                          <h1 className="pt-8 lg:pl-2 justify-end lg:text-md font-semibold print:text-xs font-serif">Order Summary :</h1>
                          <table className="w-full table-auto">
                            <thead className="border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  #
                                </th>

                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-center"
                                >
                                  Item Name
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  Item Description
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  Item Code
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  Status
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  Converted at
                                </th>
                                <th
                                  scope="col"
                                  className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left"
                                >
                                  Converted By
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {customerInfo ? (
                                customerInfo?.convertedInfo?.map(
                                  (contest: any, idx: any) => {
                                    {
                                      console.log(
                                        contest,
                                        "tableItemData?.inclusions"
                                      );
                                    }
                                    return (
                                      <tr>
                                        <td className=" lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {idx + 1}
                                        </td>
                                        {
                                          <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-center">
                                            {contest?.convertedOrder?.[0]
                                              ?.itemName
                                              ? contest?.convertedOrder?.[0]
                                                  ?.itemName
                                              : "--"}
                                          </td>
                                        }
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.convertedOrder?.[0]
                                            ?.itemDescription
                                            ? contest?.convertedOrder?.[0]
                                                ?.itemDescription
                                            : "--"}
                                        </td>

                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.convertedOrder?.[0]
                                            ?.itemCode
                                            ? contest?.convertedOrder?.[0]
                                                ?.itemCode
                                            : "--"}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.description
                                            ? contest?.description
                                            : "--"}
                                        </td>
                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.convertedAt
                                            ? moment
                                                .unix(contest?.convertedAt)
                                                .format(" MMM Do, YYYY, h:mm A")
                                            : "--"}
                                        </td>

                                        <td className="lg:pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-left">
                                          {contest?.convertedBy
                                            ? contest?.convertedBy
                                            : "--"}
                                        </td>
                                      </tr>
                                    );
                                  }
                                )
                              ) : (
                                <tr>
                                  <td className="pl-5 pr-5 pb-5 text-end block text-md font-large text-gray-800 sm:mt-px sm:pt-4">
                                    No Items Added
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                      <div className="pt-8">
                          <table >
                              <thead className="border-t-2 border-b-2 border-gray-800">
                                  <tr>
                                      <td  className=" pl-4 font-semibold lg:text-sm print:text-[.65rem] font-serif">
                                          Total Amount
                                      </td>
                                      <td  className=" pl-4 font-semibold lg:text-sm print:text-[.65rem] font-serif">
                                      Available Deposited Amount
                                      </td>
                                      <td  className=" pl-4 font-semibold lg:text-sm print:text-[.65rem] font-serif">
                                      Total Amount Due
                                      </td>
                                  </tr>
                              </thead>
                              <tbody>
                                  <tr>
                                      <td className=" lg:text-sm print:text-[.65rem] font-serif text-right">
                                          {customerInfo?.totalAmount}
                                      </td>
                                      <td className=" lg:text-sm print:text-[.65rem] font-serif text-right">
                                          {customerInfo?.availableAmount}
                                      </td>
                                      <td className=" lg:text-sm print:text-[.65rem] font-serif text-right">
                                          {customerInfo?.totalAmount - customerInfo?.paidAmount}
                                      </td>
                                  </tr>
                              </tbody>
                          </table>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>
                  <div className="print:h-[80px]">&nbsp;</div>
                </td>
              </tr>
            </tfoot>
          </table>
          <div className="print:fixed print:bottom-0 ">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-16 print:w-auto">
              <img src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DepositServicePrint;
