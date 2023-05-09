import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import { MedexOrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";

const AllCashPdf = ({ download, setDownload, open }: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup }: any = useRouter().query;

  // const compareWithPaymentId = paymentId || paymentIdDup;

  const [invoiceData, setInvoiceData] = useState<any>({});
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  // const [payment, setPayment] = useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");

  const InvoicePdfData = async () => {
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

  const CashPdfData = () => {
    const data = ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        console.log(response, `paymentlist`);
        const paymentlist = response?.data?.order?.payments?.find(
          (paymentlist: any) => {
            // return (
            //   paymentlist?.gatewayReferenceNo === compareWithPaymentId ||
            //   paymentlist?.gatewayReferenceNo === Number(compareWithPaymentId)
            // );
          }
        );
        setPayment({ ...response?.data?.order, paymentlist });
        setCashPdfData(response?.data?.order);
        console.log(cashPdfData, "cashPdfDatacashPdfData");
        // alert(`${JSON.stringify(paymentlist)}-${paymentId}`);
        //sendWindowUrl()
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
    if (router.query.authToken) {
      let printContents: any = document.getElementById("data")?.innerHTML;
      let originalContents = document.body.innerHTML;
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
    }
  };

  useEffect(() => {
    console.log(paymentIdDup, `paymentIdDup`);

    InvoicePdfData();
    CashPdfData();
    HeaderFun();
    FooterFun();

    const myTimeout = setTimeout(PrintFun, 1500);
  }, [open]);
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

  console.log(invoiceData, "invoiceData");

  let localTotalPaidAmount;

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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
  };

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
      <div id="data">
        <div className="p-4 print:-p-4 bg-white">
          <div className="print:top-0 print:fixed">
            <div className="flex justify-between print:-pt-[0.375rem]">
              <img src={headerPref} />
            </div>
            <div className="border border-gray-900"></div>
          </div>
          <table className="w-full">
            <thead>
              <tr>
                <td>
                  <div className="print:p-2">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div>
                    <div className="flex flex-col ">
                      <div className="flex-col ">
                        <div className=" print:flex	print:-mt-[4rem] print:-mb-[16rem] print:-ml-[2.5rem] h-2 w-2 print:w-[12rem] print:h-[12rem] scale-50">
                          <Barcode
                            value={cashPdfData?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>
                      <div className=" text-center ml-8">
                        <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-6 font-serif">
                          Payments
                        </div>
                      </div>
                    </div>
                    <div className="mt-6">
                      <div className="flex justify-between">
                        <>
                          <div className="flex gap-2">
                            <div className="">
                              <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Name
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                Age/Gender
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                Contact No.
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                Address
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                UHID
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                Department
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                Rate Plan
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                  Sponsor
                                </div>
                              ) : null}
                            </div>
                            <div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div>:</div>
                              ) : null}
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.5rem] capitalize font-serif">
                                {cashPdfData?.customerInfo?.fullName
                                  ? cashPdfData?.customerInfo?.fullName
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {getAgeFromEpoch(
                                  dateNew(cashPdfData?.customerInfo?.dobInEpoch)
                                )
                                  ? getAgeFromEpoch(
                                      dateNew(
                                        cashPdfData?.customerInfo?.dobInEpoch
                                      )
                                    )
                                  : "--"}{" "}
                                /{" "}
                                {cashPdfData?.customerInfo?.gender
                                  ? cashPdfData?.customerInfo?.gender
                                  : "--"}{" "}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {cashPdfData?.customerInfo?.phone
                                  ? cashPdfData?.customerInfo?.phone
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {" "}
                                {cashPdfData?.customerInfo?.address
                                  ? cashPdfData?.customerInfo?.address
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {cashPdfData?.customerInfo?.appUserDisplayId
                                  ? cashPdfData?.customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {"GENERAL"}
                                {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {cashPdfData?.lineItems?.[0]?.rateCardInfo
                                  ?.rateCardName
                                  ? cashPdfData?.lineItems?.[0]?.rateCardInfo
                                      ?.rateCardName
                                  : "--"}
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.5rem] font-serif">
                                  {cashPdfData?.employerInfo?.employerName
                                    ? cashPdfData?.employerInfo?.employerName
                                    : "--"}
                                </div>
                              ) : null}
                            </div>
                          </div>
                          <div className=" flex gap-2">
                            <div>
                              <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Bill No.
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Registered Date
                              </div>
                              {/* <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                    Receipt Date
                  </div> */}
                              <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Referred by
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Visit ID
                              </div>

                              <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Center
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Emp No/Auth Code
                                </div>
                              ) : null}
                            </div>
                            <div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              {/* <div>:</div> */}
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div>:</div>
                              ) : null}
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {invoiceData?.invoiceDisplayId
                                  ? invoiceData?.invoiceDisplayId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {dateNew(cashPdfData?.openInfo?.openedAt)
                                  ? dateNew(cashPdfData?.openInfo?.openedAt)
                                  : "--"}
                              </div>
                              {/* <div className="lg:text-xs print:text-[.5rem] font-serif">
                    {dateNew(cashPdfData?.paymentDate)
                      ? moment
                          .unix(cashPdfData?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"}
                  </div> */}
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {" "}
                                {cashPdfData?.referralInfo?.referralType ==
                                "Doctor"
                                  ? cashPdfData?.referralInfo?.referralName ||
                                    "--"
                                  : "Self"}
                              </div>
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {cashPdfData?.orderDisplayId
                                  ? cashPdfData?.orderDisplayId
                                  : "--"}
                              </div>

                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {cashPdfData?.facilityInfo?.facilityName
                                  ? cashPdfData?.facilityInfo?.facilityName
                                  : "--"}
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.5rem] font-serif">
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
                      <div>
                        <table className="w-full  lg:mt-4">
                          <thead className="border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-serif text-center font-semibold lg:text-xs print:text-[.5rem]">
                                #
                              </th>
                              <th className="font-semibold text-center lg:text-xs print:text-[.5rem] font-serif">
                                Payment Date
                              </th>
                              <th className="font-semibold text-center lg:text-xs print:text-[.5rem] font-serif">
                                Receipt No.
                              </th>
                              <th className="font-semibold text-center lg:text-xs print:text-[.5rem] font-serif">
                                Payment Mode
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Paid Amount
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {cashPdfData?.payments?.map(
                              (data: any, idx: any) => (
                                <tr key={idx}>
                                  <td className="text-center lg:text-xs print:text-[.5rem] text font-serif">
                                    {idx + 1}
                                  </td>

                                  <td className="text-center lg:text-xs print:text-[.5rem] text font-serif">
                                    {dateNew(data?.paymentDate)
                                      ? moment
                                          .unix(data?.paymentDate)
                                          .format(" MMM Do, YYYY, h:mm A")
                                      : "--"}
                                  </td>

                                  <td className="text-center lg:text-xs print:text-[.5rem] text font-serif">
                                    {data?.paymentDisplayId
                                      ? data?.paymentDisplayId
                                      : "--"}
                                  </td>

                                  <td className="text-center lg:text-xs print:text-[.5rem] text font-serif">
                                    {data?.paymentMethod
                                      ? data?.paymentMethod
                                      : "--"}
                                  </td>

                                  <td className="text-right lg:text-xs print:text-[.5rem] text font-serif">
                                    {isFloat(data?.paymentAmount / 100)
                                      ? data?.paymentAmount / 100
                                      : data?.paymentAmount / 100 + ".00" ||
                                        "0.00"}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex justify-end">
                        <div className="flex"></div>
                        <div className="flex m-4">
                          <div className=" ml-4">
                            <div className="lg:text-xs print:text-[.5rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total Amount
                            </div>
                            <div className=" lg:text-xs print:text-[.5rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Discount Amount
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total After Discount
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total Amount Paid
                            </div>
                          </div>
                          <div className="ml-2">
                            <div className="lg:text-xs print:text-[.5rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                          </div>
                          <div className="">
                            <div className="lg:text-xs print:text-[.5rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(cashPdfData?.totalAmount)
                                ? cashPdfData?.totalAmount
                                : cashPdfData?.totalAmount + ".00" || "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(
                                cashPdfData?.totalAmount -
                                  cashPdfData?.totalAfterDiscount
                              )
                                ? cashPdfData?.totalAmount -
                                  cashPdfData?.totalAfterDiscount
                                : cashPdfData?.totalAmount -
                                    cashPdfData?.totalAfterDiscount +
                                    ".00" || "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(cashPdfData?.totalAfterDiscount)
                                ? cashPdfData?.totalAfterDiscount
                                : cashPdfData?.totalAfterDiscount + ".00" ||
                                  "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(localTotalPaidAmount)
                                ? localTotalPaidAmount
                                : localTotalPaidAmount + ".00" || "0.00"}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <div className="ml-4">
                          <div className="lg:text-xs print:text-[.5rem] text-right font-serif font-bold  text-gray-800 font-serif">
                            Towards
                          </div>
                        </div>
                        <div className="ml-2">
                          <div className="lg:text-xs print:text-[.5rem] font-serif font-bold  text-gray-800 font-serif">
                            :
                          </div>
                        </div>
                        <div className="">
                          <div className="lg:text-xs print:text-[.5rem] font-serif text-gray-600 ml-4">
                            Settlement
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between mt-4">
                        <div className="print:w-[16rem]">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.5rem]">
                            Received With Thanks:
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.5rem] font-serif">
                            {inWords(Math.round(localTotalPaidAmount))}
                          </span>
                        </div>
                        <div className="">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.5rem]">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.5rem] font-serif">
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
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td>
                  <div className="print:p-4">&nbsp;</div>
                </td>
              </tr>
            </tfoot>
          </table>
          <div className=" border-t-2 border-gray-800 mt-6 break-inside-avoid print:bottom-0 print:fixed">
            <div className="font-semibold text-sm text-gray-900 font-serif pt-4"></div>
            <div>
              <img src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default AllCashPdf;
