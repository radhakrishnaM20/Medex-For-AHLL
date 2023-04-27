import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { saveAs } from "file-saver";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import { MedexOrderType } from "../../models/MedexOrder";

const CashPdf = ({ download, setDownload, open, paymentId }: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup, cashPdfDownload }: any =
    useRouter().query;

  const compareWithPaymentId = paymentId || paymentIdDup;

  console.log(compareWithPaymentId, "compareWithPaymentId");

  const [invoiceData, setInvoiceData] = useState<any>({});
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();

  // const [payment, setPayment] = useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");
  console.log(router.query.authToken, "router details in prints");

  let localTotalPaidAmount = 0;

  const InvoiceData = async () => {
    await ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        console.log(response, "invoice data1");

        //console.log(paymentlist, response, "response");
        setInvoiceData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const CashPdfData = async () => {
    if (cashPdfDownload) {
      const data = await ordersService
        .getOrderByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        )

        .then((response: any) => {
          console.log(response, `paymentlist`);
          const paymentlist = response?.data?.order?.payments?.filter(
            (paymentlist: any) => {
              return (
                paymentlist?.gatewayReferenceNo === compareWithPaymentId ||
                paymentlist?.gatewayReferenceNo === Number(compareWithPaymentId)
              );
            }
          );

          setCashPdfData(response?.data?.order);
          console.log(paymentlist, "paymentlist-1");
          let date = paymentlist?.[0]?.paymentDate;

          var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
          let unixdata = new Date(dateString).setMinutes(
            new Date(dateString).getMinutes() + 330
          );
          paymentlist[0].paymentDate = new Date(dateString).setMinutes(
            new Date(dateString).getMinutes() + 330
          );

          setPayment([...paymentlist]);
          console.log(
            payment?.[0]?.paymentDate,
            dateString,
            "date string coming123"
          );
          console.log(cashPdfData, "cashPdfDatacashPdfData");
          // alert(`${JSON.stringify(paymentlist)}-${paymentId}`);
          //sendWindowUrl()
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      const data = await ordersService
        .getOrderByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        )
        .then((response: any) => {
          console.log(response, `paymentlist`);
          const paymentlist = response?.data?.order?.payments?.filter(
            (paymentlist: any) => {
              return (
                paymentlist?.gatewayReferenceNo === compareWithPaymentId ||
                paymentlist?.gatewayReferenceNo === Number(compareWithPaymentId)
              );
            }
          );

          setCashPdfData(response?.data?.order);
          console.log(paymentlist, "paymentlist-1");
          let date = paymentlist?.[0]?.paymentDate;

          var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
          let unixdata = new Date(dateString);
          paymentlist[0].paymentDate = new Date(dateString);

          setPayment([...paymentlist]);
          console.log(
            payment?.[0]?.paymentDate,
            dateString,
            "date string coming123"
          );
          console.log(cashPdfData, "cashPdfDatacashPdfData");
          // alert(`${JSON.stringify(paymentlist)}-${paymentId}`);
          //sendWindowUrl()
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const HeaderFun = async () => {
    await iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.HEADER_LOGO, authToken)
      .then((headerLogoPref: any) => {
        console.log("headerlogores", headerLogoPref);
        setHeadePref(headerLogoPref);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const FooterFun = async () => {
    await iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.FOOTER_CONTENT, authToken)
      .then((footerContentPref: any) => {
        console.log("footerContentPref", footerContentPref);
        setFooterContentPref(footerContentPref);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const PrintFun = () => {
    if (router.query.authToken) {
      window.print();
    }
  };

  useEffect(() => {
    setPayment(() => []);
    (async () => {
      InvoiceData();
      CashPdfData();
      HeaderFun();
      FooterFun();

      const myTimeout = setTimeout(PrintFun, 1500);

      {
        download == true ? sendWindowUrl() : null;
      }
    })();
  }, [download, cashPdfDownload, compareWithPaymentId, open]);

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
  const sendWindowUrl = () => {
    setLoading(true);
    let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/cashPdf?orderId=${orderId}&authToken=${exchangeToken}&paymentIdDup=${compareWithPaymentId}&cashPdfDownload=true`;
    // let windowUrl = 'localhost:3000' + window.location.pathname + window.location.search

    blobService
      .sendWindowurl(windowUrl)
      .then((response: any) => {
        console.log(response.data, "sendWindowUrl-pdf");
        //const paymentlist = invoiceData?.payments;
        saveAs(
          response.data,
          `${invoiceData?.customerInfo?.fullName}_cash.pdf`
        );
        if (response?.status === 201) {
          window.close();
          setLoading(false);
        }
        //  setPayment({ ...response?.data?.invoice, paymentlist });
      })
      .catch((err) => console.log(err.message));
  };
  console.log(invoiceData, "invoiceData");

  let date, month, year;

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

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
      // let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
      //   monthAge == -1 ? 11 : monthAge
      // }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      let age = `${yearAge} Y`;
      return age;
    }
  };

  const classNameForPrint =
    "text-center lg:lg:text-xs print:text-[.65rem] text font-serif";
  const classNameForDownload =
    "text-left lg:lg:text-xs print:text-[.65rem] text font-serif";

  if (cashPdfData?.payments) {
    localTotalPaidAmount = cashPdfData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  return (
    <>
      <div>
        <div className="lg:p-4 print:-p-4 bg-white">
          <div className="flex justify-between  print:-pt-[0.375rem]">
            <img
              className="h-20 h-20 print:h-[3rem]"
              src={headerPref?.preferenceInfo?.leftHeaderLogo}
            />
            <img
              className="w-64 h-20 w-64 h-20 print:h-[3rem] print:w-[12rem]"
              src={headerPref?.preferenceInfo?.rightHeaderLogo}
            />
          </div>
          <div className="border border-gray-900"></div>
          <div className="flex flex-col  ">
            <div className="flex-col print:w-[0.125rem] print:h-[0.125rem]">
              <div className=" h-2 w-2  scale-50  print:-translate-x-4">
                <Barcode value={cashPdfData?.customerInfo?.appUserDisplayId} />
              </div>
            </div>
            <div className=" text-center ml-8">
              <div className="font-black  lg:text-xl print:text-[0.875rem] pt-8 underline underline-offset-8 decoration-4  font-serif">
                Receipt
              </div>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex justify-between">
              <>
                <div className="flex gap-2">
                  <div className="">
                    <div className="font-semibold lg:lg:text-xs print:text-[.65rem]  font-serif">
                      Name{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold lg:lg:text-xs print:text-[.65rem]">
                      Age/Gender{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:lg:text-xs print:text-[.65rem]">
                      Contact No.{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:lg:text-xs print:text-[.65rem]">
                      Address{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold lg:lg:text-xs print:text-[.65rem] font-serif">
                      Referred by{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:lg:text-xs print:text-[.65rem]">
                      Department{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:lg:text-xs print:text-[.65rem]">
                      Rate Plan{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:lg:text-xs print:text-[.65rem]">
                      Sponsor{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                  </div>

                  <div className="lg:ml-6 ">
                    <div className="lg:lg:text-xs print:text-[.65rem] break-all font-serif">
                      {cashPdfData?.customerInfo?.fullName
                        ? cashPdfData?.customerInfo?.fullName
                        : "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem] font-serif">
                      {getAgeFromEpoch(
                        dateNew(cashPdfData?.customerInfo?.dobInEpoch)
                      )
                        ? getAgeFromEpoch(
                            dateNew(cashPdfData?.customerInfo?.dobInEpoch)
                          )
                        : "--"}
                      /
                      {cashPdfData?.customerInfo?.gender
                        ? cashPdfData?.customerInfo?.gender
                        : "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {cashPdfData?.customerInfo?.phone
                        ? cashPdfData?.customerInfo?.phone
                        : "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {" "}
                      {cashPdfData?.customerInfo?.address
                        ? cashPdfData?.customerInfo?.address
                        : "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {" "}
                      {invoiceData?.referralInfo?.referralType == "Doctor"
                        ? invoiceData?.referralInfo?.referralName || "--"
                        : "Self"}
                    </div>

                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {"GENERAL"}
                      {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                        ? cashPdfData?.lineItems?.[0]?.rateCardInfo
                            ?.rateCardName
                        : cashPdfData?.lineItems?.[1]?.rateCardInfo
                            ?.rateCardName || "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem] break-words font-serif">
                      {cashPdfData?.employerInfo?.employerName
                        ? cashPdfData?.employerInfo?.employerName
                        : "--"}
                    </div>
                  </div>
                </div>
                <div className=" flex gap-2">
                  <div>
                    <div className="font-semibold  lg:lg:text-xs print:text-[.65rem] font-serif">
                      Receipt No.{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:lg:text-xs print:text-[.65rem] font-serif">
                      Receipt Date{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>

                    <div className="font-serif  font-semibold lg:lg:text-xs print:text-[.65rem]">
                      UHID{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:lg:text-xs print:text-[.65rem] font-serif">
                      Visit ID{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:lg:text-xs print:text-[.65rem] font-serif">
                      Registered Date{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:lg:text-xs print:text-[.65rem] font-serif">
                      Center{" "}
                      <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    {cashPdfData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <div className="font-semibold  lg:lg:text-xs print:text-[.65rem] font-serif">
                        Emp No/Auth Code{" "}
                        <span className="font-serif lg:lg:text-xs print:text-[.5rem]">
                          :
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {payment?.[0]?.paymentDisplayId
                        ? payment?.[0]?.paymentDisplayId
                        : "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {/* {dateNew(payment?.paymentlist?.paymentDate)
                      ? moment
                          .unix(payment?.paymentlist?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"} */}
                      {/* {dateNew(new Date(payment?.paymentlist?.paymentDate))}
                      {dateNew(payment?.paymentlist?.paymentDate)
                      ? moment
                          .unix(payment?.paymentlist?.paymentDate)
                          .format(" h:mm A")
                      : "--"} */}
                      {moment(payment?.[0]?.paymentDate).format("lll")}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {cashPdfData?.customerInfo?.appUserDisplayId
                        ? cashPdfData?.customerInfo?.appUserDisplayId
                        : "--"}
                    </div>

                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {cashPdfData?.orderDisplayId
                        ? cashPdfData?.orderDisplayId
                        : "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {dateNew(cashPdfData?.openInfo?.openedAt)
                        ? dateNew(cashPdfData?.openInfo?.openedAt)
                        : "--"}
                    </div>
                    <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                      {cashPdfData?.facilityInfo?.facilityName
                        ? cashPdfData?.facilityInfo?.facilityName
                        : "--"}
                    </div>
                    {cashPdfData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <div className="lg:lg:text-xs print:text-[.65rem]  font-serif">
                        {" "}
                        {cashPdfData?.employerInfo?.employeeId
                          ? cashPdfData?.employerInfo?.employeeId
                          : "--"}
                      </div>
                    ) : null}
                  </div>
                </div>
              </>
              {/* ))} */}
            </div>
            <div className="flex justify-between  mt-8">
              <div className="">
                <div className="flex">
                  <div className="lg:lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                    Received Amount :
                  </div>
                  <div className="lg:lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                    Rs.{" "}
                    {isFloat(payment?.[0]?.paymentAmount / 100)
                      ? payment?.[0]?.paymentAmount / 100
                      : payment?.[0]?.paymentAmount / 100 + ".00" || "0.00"}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                    Against Bill No. :
                  </div>
                  <div className="lg:lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                    {invoiceData?.invoiceDisplayId}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                    Payment Mode :
                  </div>
                  <div className="lg:lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                    {payment?.[0]?.paymentMethod}
                  </div>
                </div>
                <div className="flex">
                  <div className="lg:lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                    Net Amount received against this bill :
                  </div>
                  <div className="lg:lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                    {isFloat(cashPdfData?.totalAfterDiscount)
                      ? "Rs." + cashPdfData?.totalAfterDiscount
                      : cashPdfData?.totalAfterDiscount + ".00" || "0.00"}
                  </div>
                </div>
              </div>
              {localTotalPaidAmount === cashPdfData?.totalAfterDiscount ? (
                <div className="flex">
                  <div className="">
                    <div className="lg:lg:text-xs print:text-[.65rem] text-right font-serif  text-gray-800 font-serif">
                      Towards
                    </div>
                  </div>
                  <div className="">
                    <div className="lg:lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                      :
                    </div>
                  </div>
                  <div className="">
                    <div className="lg:lg:text-xs print:text-[.65rem] font-serif text-gray-600 ml-2">
                      Settlement
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex">
                  <div className="">
                    <div className="lg:lg:text-xs print:text-[.65rem] text-right font-serif  text-gray-800 font-serif">
                      Towards
                    </div>
                  </div>
                  <div className="">
                    <div className="lg:lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                      :
                    </div>
                  </div>
                  <div className="">
                    <div className="lg:lg:text-xs print:text-[.65rem] font-serif text-gray-600 ml-2">
                      Advance
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <div className="print:w-[16rem]">
                <span className=" text-gray-black font-serif lg:lg:text-xs print:text-[.65rem]">
                  Received with thanks:
                </span>
                <span className="pl-2 lg:lg:text-xs print:text-[.65rem] font-serif">
                  {inWords(Math.round(payment?.[0]?.paymentAmount / 100))}
                </span>
              </div>
              <div className="">
                <span className="font-semibold text-gray-black font-serif lg:lg:text-xs print:text-[.65rem]">
                  Signature
                </span>
                <span className="pl-3 lg:lg:text-xs print:text-[.65rem] font-serif">
                  (
                  {cashPdfData?.metaInfo?.user_metadata?.fullName
                    ? cashPdfData?.metaInfo?.user_metadata?.fullName
                    : "--"}
                  )
                </span>
              </div>
            </div>
          </div>
          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
          <div className=" border-t-2 border-gray-800 mt-8">
            <div className="font-semibold text-sm text-gray-900 font-serif pt-4">
              {" "}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default CashPdf;
