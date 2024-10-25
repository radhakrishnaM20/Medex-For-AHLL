import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import styles from "../../styles/DownloadPopup.module.css";
import { useAppSelector } from "../../redux/hooks";
import creditNoteService from "../../services/creditNote.service";
import {
  dateNew,
  dateNewr,
  dateNewc,
  getOrdersByOrderId,
} from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import Loader from "../Billing/Loader";
import moment from "moment";
import { CreditFor } from "../../models/MedexOrder";

const PostBillingDiscountPdf = ({ orderID }: any) => {
  const [creditNoteData, setCreditNoteData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const { orderId, authToken }: any = useRouter().query;
  const router = useRouter();
  const exchangeToken = localStorage.getItem("exchangeToken");
  const orderIDFromLocalStorage = localStorage.getItem(
    "orderIDFromLocalStorage"
  );
  const [headerPref, setHeadePref] = useState<any>();
  const [ordersData, setOrdersData] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [refundedInfoState, setRefundedInfoState] = useState<any>();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [userSignature, setUserSignature] = useState<any>();

  const getOrdersData = async () => {
    let tempLineItems: any = [];
    const orderData = await getOrdersByOrderId(
      orderID ? orderID : orderIDFromLocalStorage,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setOrdersData(orderData?.order);
    tempLineItems = orderData?.order?.lineItems;

    const data = creditNoteService
      .creditnoteByOrderId(
        orderID ? orderID : orderIDFromLocalStorage,
        authToken
      )
      .then(async (response) => {
        let resourceId = "";
        response?.data?.CreditNote?.map((creditNote: any) => {
          if (creditNote?.creditFor === CreditFor.POSTBILL) {
            setCreditNoteData(creditNote);
            setRefundedInfoState(creditNote?.refundedInfo);
            resourceId = creditNote?.metaInfo?.updatedBy ? creditNote?.metaInfo?.updatedBy : creditNote?.metaInfo?.createdBy
          }
        });
        await iamService.getSignature(resourceId, authToken).then((res) => {
          // console.log(res?.data?.resource, response?.data?.CreditNote, "res?.data?.resource")
          setUserSignature({ ...res?.data?.resource });
        });
      })
      .catch((err) => {
        // console.log(err);
      });

    const getScopesHeader = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setHeadePref(getScopesHeader?.preferenceInfo?.headerLogo);

    const getScopesFooter = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setFooterContentPref(getScopesFooter?.preferenceInfo?.footerLogo);
  };

  const PrintFun = () => {
    if (router.query.authToken) {
      window.print();
    }
  };

  // useEffect(() => {
  //   getOrdersData();

  //   const myTimeout = setTimeout(PrintFun, 1500);
  // }, [orderID ? orderID : orderIDFromLocalStorage]);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([getOrdersData()]);

      setTimeout(PrintFun, 1500);
    };

    fetchData();
  }, []);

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

  function number2text(value: any) {
    var fraction = Math.round(frac(value) * 100);
    var f_text = "";

    if (fraction > 0) {
      f_text = "And " + convert_number(fraction) + " Paise";
    }

    return convert_number(value) + " Rupee " + f_text + " Only";
  }

  function frac(f: any) {
    return f % 1;
  }

  function convert_number(number: any) {
    if (number < 0 || number > 999999999) {
      return "NUMBER OUT OF RANGE!";
    }
    var Gn = Math.floor(number / 10000000); /* Crore */
    number -= Gn * 10000000;
    var kn = Math.floor(number / 100000); /* lakhs */
    number -= kn * 100000;
    var Hn = Math.floor(number / 1000); /* thousand */
    number -= Hn * 1000;
    var Dn = Math.floor(number / 100); /* Tens (deca) */
    number = number % 100; /* Ones */
    var tn = Math.floor(number / 10);
    var one = Math.floor(number % 10);
    var res = "";

    if (Gn > 0) {
      res += convert_number(Gn) + " Crore";
    }
    if (kn > 0) {
      res += (res == "" ? "" : " ") + convert_number(kn) + " Lakh";
    }
    if (Hn > 0) {
      res += (res == "" ? "" : " ") + convert_number(Hn) + " Thousand";
    }

    if (Dn) {
      res += (res == "" ? "" : " ") + convert_number(Dn) + " Hundred";
    }

    var ones = Array(
      "",
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
      "Nine",
      "Ten",
      "Eleven",
      "Twelve",
      "Thirteen",
      "Fourteen",
      "Fifteen",
      "Sixteen",
      "Seventeen",
      "Eighteen",
      "Nineteen"
    );
    var tens = Array(
      "",
      "",
      "Twenty",
      "Thirty",
      "Fourty",
      "Fifty",
      "Sixty",
      "Seventy",
      "Eighty",
      "Ninety"
    );

    if (tn > 0 || one > 0) {
      if (!(res == "")) {
        res += " And ";
      }
      if (tn < 2) {
        res += ones[tn * 10 + one];
      } else {
        res += tens[tn];
        if (one > 0) {
          res += "-" + ones[one];
        }
      }
    }

    if (res == "") {
      res = "zero";
    }
    return res;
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${monthAge == -1 ? 11 : monthAge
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

  return (
    <>
      <style jsx>
        {`@media print{
    @page{ 
        margin: 0;
        size: A5 landscape
    }`}
      </style>
      <div id="data">
        <div className="pl-4 pr-4 bg-white">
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
                        <div className="  print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            height={80}
                            value={
                              creditNoteData?.customerInfo?.appUserDisplayId
                            }
                          />
                        </div>
                      </div>
                      <div className="text-center ml-8">
                        <div className="font-black lg:text-xl print:text-xs lg:pt-6 print:pt-5 font-serif">
                          Post Billing Refund Note
                        </div>
                      </div>
                    </div>
                    <div className="lg:pt-6 print:pt-4">
                      <div className="flex justify-between">
                        <div className="flex lg:gap-4 print:gap-2">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Contact No.
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Address
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              UHID
                            </div>
                          </div>
                          <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                            <div>:</div>
                            <div>:</div>
                            <div>:</div>
                            <div>:</div>
                            <div>:</div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                              {creditNoteData?.customerInfo?.fullName
                                ? creditNoteData?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {getAgeFromEpoch(
                                dateNew(
                                  creditNoteData?.customerInfo?.dobInEpoch
                                )
                              )
                                ? getAgeFromEpoch(
                                  dateNew(
                                    creditNoteData?.customerInfo?.dobInEpoch
                                  )
                                )
                                : "0"}{" "}
                              /{" "}
                              {creditNoteData?.customerInfo?.gender
                                ? creditNoteData?.customerInfo?.gender
                                : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {creditNoteData?.customerInfo?.phone
                                ? creditNoteData?.customerInfo?.phone
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                              {" "}
                              {creditNoteData?.customerInfo?.address
                                ? creditNoteData?.customerInfo?.address
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {creditNoteData?.customerInfo?.appUserDisplayId
                                ? creditNoteData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                          </div>
                        </div>
                        <div className="pr-4 flex lg:gap-4 print:gap-2">
                          <div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Bill No.
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Created Date
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Referred by
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Center
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Emp No/Auth Code
                            </div>
                          </div>
                          <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                            <div>:</div>
                            <div>:</div>
                            <div>:</div>
                            <div>:</div>
                            <div>:</div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {ordersData?.orderBillId
                                ? ordersData?.orderBillId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {dateNew(creditNoteData?.createdAt)
                                ? moment
                                  .unix(creditNoteData?.createdAt)
                                  .format(" MMM Do, YYYY, h:mm A")
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {" "}
                              {ordersData?.referralInfo?.referralName
                                ? ordersData?.referralInfo?.referralName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {creditNoteData?.facilityInfo?.facilityName
                                ? creditNoteData?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {" "}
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
                              <th className="font-semibold text-center  lg:text-xs print:text-[.6rem] font-serif">
                                S.NO
                              </th>
                              <th className="text-left font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Item Details
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Unit Price
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Quantity
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Price
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Tax Amount
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Amount After Discount
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {creditNoteData?.lineItems?.map(
                              (item: any, index: number) => (
                                <tr key={index}>
                                  <td className="text-center lg:text-xs print:text-[.6rem] text font-serif">
                                    {index + 1}
                                  </td>
                                  <td className="text-left break-words lg:text-xs print:text-[.6rem] text font-serif">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                  </td>
                                  <td className="text-right lg:text-xs print:text-[.6rem] text font-serif">
                                    {isFloat(item?.unitPrice)
                                      ? Number(item?.unitPrice).toFixed(2)
                                      : Number(item?.unitPrice) + ".00" ||
                                      "0.00"}
                                  </td>
                                  <td className="text-right lg:text-xs print:text-[.6rem] text font-serif">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>
                                  <td className="text-right lg:text-xs print:text-[.6rem] text font-serif">
                                    {isFloat(item?.price)
                                      ? Number(item?.price).toFixed(2)
                                      : Number(item?.price) + ".00" || "0.00"}
                                  </td>
                                  <td className="text-right lg:text-xs print:text-[.6rem] text font-serif">
                                    {isFloat(item?.taxAmount)
                                      ? Number(item?.taxAmount).toFixed(2)
                                      : Number(item?.taxAmount) + ".00" ||
                                      "0.00"}
                                  </td>
                                  <td className="text-right lg:text-xs print:text-[.6rem] text font-serif">
                                    {isFloat(item?.totalAfterDiscount)
                                      ? Number(
                                        item?.totalAfterDiscount
                                      ).toFixed(2)
                                      : Number(item?.totalAfterDiscount) +
                                      ".00" || "0.00"}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex justify-between lg:mt-6 print:pt-2 break-inside-avoid">
                        <div>
                          <div className="flex">
                            {ordersData?.payments?.length ? (
                              <>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 pr-5 border-gray-800">
                                  Payments
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-3 lg:pr-16 print:pr-20 border-gray-800">
                                  Receipt No
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 lg:pr-16 print:pr-14 ml-4 border-gray-800">
                                  Mode
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-2 pr-5 border-gray-800">
                                  Amount
                                </div>
                              </>
                            ) : null}
                          </div>
                          {ordersData?.payments?.length ? (
                            <>
                              <div className=" lg:text-xs print:text-[.6rem] font-serif font-semibold text-left">
                                Settlement
                              </div>
                              {ordersData?.payments?.map(
                                (data: any, idx: any) => (
                                  <div key={idx} className="flex mt-2">
                                    <div className=" lg:text-xs print:text-[.6rem] font-serif text-left">
                                      {dateNew(data?.paymentDate)
                                        ? dateNew(data?.paymentDate)
                                        : "-"}
                                    </div>
                                    <div className="lg:pl-8 print:pl-8 lg:w-40 print:w-40 lg:text-xs print:text-[.6rem] font-serif text-left">
                                      {data?.paymentDisplayId
                                        ? data?.paymentDisplayId
                                        : "--"}
                                    </div>
                                    <div className="lg:w-20 print:w-16  pl-3 lg:text-xs print:text-[.6rem] break-words font-serif text-left">
                                      {data?.paymentMethod ===
                                        "medex_patientDeposit"
                                        ? "Deposit"
                                        : data?.paymentMethod || "--"}
                                    </div>
                                    <div className="lg:pl-2 w-20  justify-end lg:text-xs print:text-[.6rem] font-serif text-right">
                                      {isFloat(
                                        Number(data?.paymentAmount / 100)
                                      )
                                        ? Number(
                                          data?.paymentAmount / 100
                                        ).toFixed(2)
                                        : Number(data?.paymentAmount) / 100 +
                                        ".00" || "0.00"}
                                    </div>
                                  </div>
                                )
                              )}
                            </>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex justify-between lg:mt-6 print:pt-2 break-inside-avoid">
                        <div>
                          <div className="flex">
                            <>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 pr-4 border-gray-800">
                                Client Type
                              </div>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-3 lg:pr-16 print:pr-16 border-gray-800">
                                Receipt No
                              </div>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 lg:pr-16 print:pr-14 ml-4 border-gray-800">
                                Mode
                              </div>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-2 pr-5 border-gray-800">
                                Credited Amount
                              </div>
                            </>
                          </div>
                          <div className=" lg:text-xs print:text-[.6rem] font-serif font-semibold text-left">
                            Refund
                          </div>
                          {refundedInfoState?.length ?
                            refundedInfoState?.map((context: any) => (
                              <div className="flex lg:pt-2 print:pt-1">
                                <div className=" pl-1 w-18 font-serif lg:text-xs print:text-[.6rem] text-start">
                                  {creditNoteData?.creditTo?.clientType
                                    ? creditNoteData?.creditTo?.clientType
                                    : "--"}
                                </div>
                                <div className="pl-10 w-36 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                                  {context?.transactionDisplayId
                                    ? context?.transactionDisplayId
                                    : " "}
                                </div>
                                <div className="print:pl-7 lg:pl-10 w-24 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                              {context?.paymentGateway === "medex_patientDeposit" ? "Deposit" : context?.paymentGateway}
                                </div>
                                <div className="print:pl-8 lg:pl-10 lg:text-xs print:text-[.6rem] font-serif text-right">
                                  {isFloat(Number(context?.refundedAmount))
                                    ? Number(context?.refundedAmount).toFixed(2)
                                    : Number(context?.refundedAmount) + ".00" ||
                                    "0.00"}
                                </div>
                              </div>
                            ))
                            :
                            <div className="flex lg:pt-2 print:pt-1">
                              <div className=" pl-1 w-18 font-serif lg:text-xs print:text-[.6rem] text-start">
                                {creditNoteData?.creditTo?.clientType
                                  ? creditNoteData?.creditTo?.clientType
                                  : "--"}
                              </div>
                              <div className="pl-10 w-36 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                                {creditNoteData?.creditNoteDisplayId
                                  ? creditNoteData?.creditNoteDisplayId
                                  : "--"}
                              </div>
                              <div className="print:pl-7 lg:pl-10 w-24 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                                {creditNoteData?.refundedInfo?.map(
                                  (item: any, idx: any) =>
                                    idx === creditNoteData?.refundedInfo?.length - 1
                                      ? item?.refundedMode
                                        ? item?.refundedMode ===
                                          "medex_patientDeposit"
                                          ? "Deposit"
                                          : item?.refundedMode
                                        : "--"
                                      : item?.refundedMode ===
                                        "medex_patientDeposit"
                                        ? "Deposit" + " "
                                        : item?.refundedMode + ","
                                )}
                              </div>
                              <div className="print:pl-8 lg:pl-10 lg:text-xs print:text-[.6rem] font-serif text-right">
                                {isFloat(Number(creditNoteData?.creditAmount))
                                  ? Number(creditNoteData?.creditAmount).toFixed(2)
                                  : Number(creditNoteData?.creditAmount) + ".00" ||
                                  "0.00"}
                              </div>
                            </div>
                          }
                        </div>
                        <div className="flex lg:mt-6">
                          <div className="ml-2">
                            <div className="lg:text-xs print:text-[.6rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                              Total After Discount
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                              Refundable Amount
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Final Amount
                            </div>
                          </div>
                          <div className="ml-2">
                            <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                          </div>
                          <div className="ml-2">
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(ordersData?.totalAfterDiscount)
                                ? Number(
                                  ordersData?.totalAfterDiscount
                                ).toFixed(2)
                                : Number(ordersData?.totalAfterDiscount) +
                                ".00"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(creditNoteData?.creditAmount)
                                ? Number(creditNoteData?.creditAmount).toFixed(
                                  2
                                )
                                : Number(creditNoteData?.creditAmount) + ".00"}
                              {/* {item?.totalAfterDiscount ? Math.round(item?.totalAfterDiscount) : "--"} */}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(
                                ordersData?.totalAfterDiscount -
                                creditNoteData?.creditAmount
                              )
                                ? Number(
                                  ordersData?.totalAfterDiscount -
                                  creditNoteData?.creditAmount
                                ).toFixed(2)
                                : ordersData?.totalAfterDiscount -
                                creditNoteData?.creditAmount +
                                ".00"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between lg:mt-10 print:pt-3 break-inside-avoid">
                        <div className="print:w-96">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                            Credited Amount in Rupees:
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            {number2text(Number(creditNoteData?.creditAmount))}
                          </span>
                        </div>
                        <div className="lg:text-xs print:text-[.6rem] font-serif">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            (
                            {userSignature?.user_metadata?.fullName
                              ? userSignature?.user_metadata?.fullName
                              : "--"}
                            {/* {ordersData?.metaInfo?.user_metadata?.fullName
                              ? ordersData?.metaInfo?.user_metadata?.fullName
                              : "--"} */}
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
                  <div className="empty-footer">&nbsp;</div>
                </td>
              </tr>
            </tfoot>
          </table>

          <div className="footer1">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-[6rem] pb-2">
              <img className="print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PostBillingDiscountPdf;
