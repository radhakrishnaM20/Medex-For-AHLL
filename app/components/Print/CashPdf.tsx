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
  const { orderId, authToken, paymentIdDup }: any = useRouter().query;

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

  useEffect(() => {
    console.log(paymentIdDup, `paymentIdDup`);
    (async () => {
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
      console.log(payment, "getPreferenceByPreferenceType");
    })();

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
            return (
              paymentlist?.gatewayReferenceNo === compareWithPaymentId ||
              paymentlist?.gatewayReferenceNo === Number(compareWithPaymentId)
            );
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
    {
      download == true ? sendWindowUrl() : null;
    }
  }, [download, open]);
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
    let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/cashPdf?orderId=${orderId}&authToken=${exchangeToken}&paymentIdDup=${compareWithPaymentId}`;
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
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

  const classNameForPrint = "text-center text-s text font-serif";
  const classNameForDownload = "text-left text-s text font-serif";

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
        <div className="flex flex-col ">
          <div className="flex-col p-0">
            <div className="absolute  h-16 w-16  scale-50 ">
              <Barcode
                options={"height:30px"}
                value={cashPdfData?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>
          <div className=" text-center ml-8">
            <div className="font-black text-2xl pt-8 font-serif">
              Bill Of Receipt
            </div>
          </div>
        </div>
        <div className="mt-6">
          <div className="flex justify-between">
            {/* {invoiceData?.lineItems?.map((item: any, index: number) => ( */}
            <>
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
                  <div className="font-serif font-semibold text-s">
                    Department
                  </div>
                  <div className="font-serif font-semibold text-s">
                    Rate Plan
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-serif font-semibold text-s">
                      Sponsor
                    </div>
                  ) : null}
                </div>
                <div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div>:</div>
                  ) : null}
                </div>
                <div>
                  <div className="text-s capitalize font-serif">
                    {cashPdfData?.customerInfo?.fullName
                      ? cashPdfData?.customerInfo?.fullName
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {getAgeFromEpoch(
                      dateNew(invoiceData?.customerInfo?.dobInEpoch)
                    )
                      ? getAgeFromEpoch(
                          dateNew(invoiceData?.customerInfo?.dobInEpoch)
                        )
                      : "--"}{" "}
                    /{" "}
                    {cashPdfData?.customerInfo?.gender
                      ? cashPdfData?.customerInfo?.gender
                      : "--"}{" "}
                  </div>
                  <div className="text-s font-serif">
                    {cashPdfData?.customerInfo?.phone
                      ? cashPdfData?.customerInfo?.phone
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {" "}
                    {cashPdfData?.customerInfo?.address
                      ? cashPdfData?.customerInfo?.address
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {cashPdfData?.customerInfo?.appUserDisplayId
                      ? cashPdfData?.customerInfo?.appUserDisplayId
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {"GENERAL"}
                    {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                  </div>
                  <div className="text-s font-serif">
                    {cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                      ? cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                      : "--"}
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="text-s font-serif">
                      {cashPdfData?.employerInfo?.employerName
                        ? cashPdfData?.employerInfo?.employerName
                        : "--"}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="mr-8 flex gap-8">
                <div>
                  <div className="font-semibold text-s font-serif">
                    Receipt No.
                  </div>
                  <div className="font-semibold text-s font-serif">
                    Receipt Date
                  </div>
                  <div className="font-semibold text-s font-serif">
                    Referred by
                  </div>
                  <div className="font-semibold text-s font-serif">
                    Visit ID
                  </div>
                  <div className="font-semibold text-s font-serif">
                    Registered Date
                  </div>
                  <div className="font-semibold text-s font-serif">Center</div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-semibold text-s font-serif">
                      Emp No/Auth Code
                    </div>
                  ) : null}
                </div>
                <div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div>:</div>
                  ) : null}
                </div>
                <div>
                  <div className="text-s font-serif">
                    {payment?.paymentlist?.paymentDisplayId
                      ? payment?.paymentlist?.paymentDisplayId
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {dateNew(payment?.paymentlist?.paymentDate)
                      ? moment
                          .unix(payment?.paymentlist?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {" "}
                    {invoiceData?.referralInfo?.referralType == "Doctor"
                      ? invoiceData?.referralInfo?.referralName
                      : "Self"}
                  </div>
                  <div className="text-s font-serif">
                    {cashPdfData?.orderDisplayId
                      ? cashPdfData?.orderDisplayId
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {dateNew(cashPdfData?.openInfo?.openedAt)
                      ? dateNew(cashPdfData?.openInfo?.openedAt)
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {invoiceData?.facilityInfo?.facilityName
                      ? invoiceData?.facilityInfo?.facilityName
                      : "--"}
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="text-s font-serif">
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
            <table className="w-full lg:mt-4">
              <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-serif font-semibold text-s">#</th>
                  <th className="font-semibold text-s font-serif">
                    Payment Date
                  </th>
                  <th className="font-semibold text-s font-serif">Bill No.</th>
                  <th className="font-semibold text-s font-serif">
                    Payment Mode
                  </th>
                  <th className="font-semibold text-s font-serif">
                    Paid Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td
                    className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }
                  >
                    {1}
                  </td>
                  <td
                    className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }
                  >
                    {dateNew(payment?.paymentlist?.paymentDate)
                      ? moment
                          .unix(payment?.paymentlist?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"}
                  </td>
                  <td
                    className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }
                  >
                    {invoiceData?.invoiceDisplayId
                      ? invoiceData?.invoiceDisplayId
                      : "--"}
                  </td>
                  <td
                    className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }
                  >
                    {payment?.paymentlist?.paymentMethod
                      ? payment?.paymentlist?.paymentMethod
                      : "--"}
                  </td>
                  <td
                    className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }
                  >
                    {payment?.paymentlist?.paymentAmount / 100
                      ? payment?.paymentlist?.paymentAmount / 100
                      : "--"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">
            <div className="flex"></div>
            <div className="flex m-4">
            <div className=" ml-4">
              <div className="text-s text-left font-serif font-bold  text-gray-800 font-serif">
                Total Amount
              </div>
              <div className=" text-s text-left font-serif font-bold  text-gray-800 font-serif">
                Discount Amount
              </div>
              <div className="text-s text-left font-serif font-bold  text-gray-800 font-serif">
                Total After Discount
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
            </div>
            <div className="">
              <div className="text-s text-right font-serif text-gray-600 ml-4">
                {cashPdfData?.totalAmount ? cashPdfData?.totalAmount : "--"}
              </div>
              <div className="text-s text-right font-serif text-gray-600 ml-4">
                {Math.round(
                  cashPdfData?.totalAmount - cashPdfData?.totalAfterDiscount
                    ? cashPdfData?.totalAmount - cashPdfData?.totalAfterDiscount
                    : 0
                )}
              </div>
              <div className="text-s text-right font-serif text-gray-600 ml-4">
                {cashPdfData?.totalAfterDiscount
                  ? cashPdfData?.totalAfterDiscount
                  : "--"}
              </div>
            </div>
          </div>
          </div>
         
          <div className="flex justify-end">
            <div className="ml-4">
              <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                Towards
              </div>
            </div>
            <div className="ml-2">
              <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                :
              </div>
            </div>
            <div className="">
              <div className="text-s font-serif text-gray-600 ml-4">
                Settlement
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-4">
            <div>
              <span className="font-semibold text-gray-black font-serif text-s">
                Amount in Rupees:
              </span>
              <span className="pl-3 text-s font-serif">
                {inWords(payment?.paymentlist?.paymentAmount/100)}
              </span>
            </div>
            <div className="">
              <span className="font-semibold text-gray-black font-serif text-xs">
                Authorized Signature
              </span>
              <span className="pl-3 text-xs font-serif">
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
        <div className="mt-4 border-t-2 border-gray-800 mt-16">
          <div className="font-semibold text-sm text-gray-900 font-serif pt-4">
            {" "}
          </div>
          <div>
            {" "}
            <Markup
              className="text-[11px]"
              content={footerContentPref?.preferenceInfo?.footer}
            />
          </div>
        </div>
      </div>
    </>
  );
};
export default CashPdf;
