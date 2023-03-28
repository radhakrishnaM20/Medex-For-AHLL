import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import { MedexOrderType } from "../../models/MedexOrder";

const AllCashPdf = ({download, setDownload, open}: any) => {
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
      // download == true ? sendWindowUrl() : null;
    }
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


  const classNameForPrint = "text-right text-xs text font-serif";
  const classNameForDownload = "text-right text-xs text font-serif";

  if (cashPdfData?.payments) {
    localTotalPaidAmount = cashPdfData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  function isFloat(n : any){
    return Number(n) === n && n % 1 !== 0;
}

  return (
    <>
      <div className="m-2 pl-3 bg-white">
        <div className="flex justify-between">
          <img
            className="h-20"
            src={headerPref?.preferenceInfo?.leftHeaderLogo}
          />
          <img
            className="w-64 h-20 "
            src={headerPref?.preferenceInfo?.rightHeaderLogo}
          />
        </div>
        <div className="border border-gray-900"></div>
        <div className="flex flex-col ">
          <div className="flex-col p-0">
            <div className="  h-2 w-2 scale-50 ">
              <Barcode
                options={"height:30px"}
                value={cashPdfData?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>
          <div className=" text-center ml-8">
            <div className="font-black text-2xl pt-8 font-serif">
              All Payments
            </div>
          </div>
        </div>
        <div className="mt-6">
          <div className="flex justify-between">
            <>
              <div className="flex gap-4">
                <div className="">
                  <div className="font-semibold text-xs font-serif">Name</div>
                  <div className="font-serif font-semibold text-xs">
                    Age/Gender
                  </div>
                  <div className="font-serif font-semibold text-xs">
                    Contact No.
                  </div>
                  <div className="font-serif font-semibold text-xs">Address</div>
                  <div className="font-serif font-semibold text-xs">UHID</div>
                  <div className="font-serif font-semibold text-xs">
                    Department
                  </div>
                  <div className="font-serif font-semibold text-xs">
                    Rate Plan
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-serif font-semibold text-xs">
                      Sponsor
                    </div>
                  ) : null}
                </div>
                <div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div>:</div>
                  ) : null}
                </div>
                <div>
                  <div className="text-xs capitalize font-serif">
                    {cashPdfData?.customerInfo?.fullName
                      ? cashPdfData?.customerInfo?.fullName
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {getAgeFromEpoch(dateNew(cashPdfData?.customerInfo?.dobInEpoch)) ? getAgeFromEpoch(dateNew(cashPdfData?.customerInfo?.dobInEpoch)) : "--"} /{" "}
                    {cashPdfData?.customerInfo?.gender
                      ? cashPdfData?.customerInfo?.gender
                      : "--"}{" "}
                  </div>
                  <div className="text-xs font-serif">
                    {cashPdfData?.customerInfo?.phone
                      ? cashPdfData?.customerInfo?.phone
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {" "}
                    {cashPdfData?.customerInfo?.address
                      ? cashPdfData?.customerInfo?.address
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {cashPdfData?.customerInfo?.appUserDisplayId
                      ? cashPdfData?.customerInfo?.appUserDisplayId
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {"GENERAL"}
                    {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                  </div>
                  <div className="text-xs font-serif">
                    {cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                      ? cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                      : "--"}
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="text-xs font-serif">
                      {cashPdfData?.employerInfo?.employerName
                        ? cashPdfData?.employerInfo?.employerName
                        : "--"}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className=" flex gap-4">
                <div>
                  <div className="font-semibold text-xs font-serif">
                    Bill No.
                  </div>
                  <div className="font-semibold text-xs font-serif">
                    Registered Date
                  </div>
                  {/* <div className="font-semibold text-xs font-serif">
                    Receipt Date
                  </div> */}
                  <div className="font-semibold text-xs font-serif">
                    Referred by
                  </div>
                  <div className="font-semibold text-xs font-serif">
                    Visit ID
                  </div>
                 
                  <div className="font-semibold text-xs font-serif">Center</div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-semibold text-xs font-serif">
                      Emp No/Auth Code
                    </div>
                  ) : null}
                </div>
                <div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  {/* <div>:</div> */}
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  <div className="font-serif font-semibold text-xs">:</div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div>:</div>
                  ) : null}
                </div>
                <div>
                  <div className="text-xs font-serif">
                    {invoiceData?.invoiceDisplayId
                      ? invoiceData?.invoiceDisplayId
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {dateNew(cashPdfData?.openInfo?.openedAt)
                      ? dateNew(cashPdfData?.openInfo?.openedAt)
                      : "--"}
                  </div>
                  {/* <div className="text-xs font-serif">
                    {dateNew(cashPdfData?.paymentDate)
                      ? moment
                          .unix(cashPdfData?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"}
                  </div> */}
                  <div className="text-xs font-serif">
                    {" "}
                    {cashPdfData?.referralInfo?.referralType == "Doctor"
                      ? cashPdfData?.referralInfo?.referralName
                      : "Self"}
                  </div>
                  <div className="text-xs font-serif">
                    {cashPdfData?.orderDisplayId
                      ? cashPdfData?.orderDisplayId
                      : "--"}
                  </div>
                  
                  <div className="text-xs font-serif">
                    {cashPdfData?.facilityInfo?.facilityName
                      ? cashPdfData?.facilityInfo?.facilityName
                      : "--"}
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="text-xs font-serif">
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
                  <th className="font-serif text-right font-semibold text-xs">#</th>
                  <th className="font-semibold text-right text-xs font-serif">
                    Payment Date
                  </th>
                  <th className="font-semibold text-right text-xs font-serif">Receipt No.</th>
                  <th className="font-semibold text-right text-xs font-serif">
                    Payment Mode
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Paid Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {cashPdfData?.payments?.map((data: any, idx: any) => (
                    <tr key={idx}>
                      <td className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }>
                        {idx + 1}
                      </td>
                    
                    
                      <td className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }>
                        {dateNew(data?.paymentDate)
                          ? moment
                              .unix(data?.paymentDate)
                              .format(" MMM Do, YYYY, h:mm A")
                          : "--"}
                      </td>
                   
                    
                      <td className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }>
                        {data?.paymentDisplayId
                          ? data?.paymentDisplayId
                          : "--"}
                      </td>
                    
                   
                      <td className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }>
                        {data?.paymentMethod ? data?.paymentMethod : "--"}
                      </td>
                    
                      <td className={
                      router.query.authToken
                        ? classNameForPrint
                        : classNameForDownload
                    }>
                        {isFloat(data?.paymentAmount / 100)
                          ? Math.floor( data?.paymentAmount / 100)
                          : ( data?.paymentAmount / 100) + ".00" ||  "0.00"}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end">
            <div className="flex"></div>
            <div className="flex m-4">
            <div className=" ml-4">
              <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                Total Amount
              </div>
              <div className=" text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                Discount Amount
              </div>
              <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                Total After Discount
              </div>
              <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                Total Amount Paid
              </div>
            </div>
            <div className="ml-2">
              <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                :
              </div>
              <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                :
              </div>
              <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                :
              </div>
              <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                :
              </div>
            </div>
            <div className="">
              <div className="text-xs text-right font-serif text-gray-600 ml-4">
                {isFloat(cashPdfData?.totalAmount) ? Math.floor(cashPdfData?.totalAmount) : (cashPdfData?.totalAmount)+  ".00" ||  "0.00"}
              </div>
              <div className="text-xs text-right font-serif text-gray-600 ml-4">
                {isFloat(
                  cashPdfData?.totalAmount - cashPdfData?.totalAfterDiscount)
                    ? Math.floor(cashPdfData?.totalAmount - cashPdfData?.totalAfterDiscount)
                    : (cashPdfData?.totalAmount - cashPdfData?.totalAfterDiscount) + ".00" || "0.00"
                }
              </div>
              <div className="text-xs text-right font-serif text-gray-600 ml-4">
                {isFloat(cashPdfData?.totalAfterDiscount)
                  ? Math.floor(cashPdfData?.totalAfterDiscount)
                  :  cashPdfData?.totalAfterDiscount + ".00" || "0.00"}
              </div>
              <div className="text-xs text-right font-serif text-gray-600 ml-4">
                {isFloat(localTotalPaidAmount)
                  ?Math.floor (localTotalPaidAmount)
                  :(localTotalPaidAmount) + ".00" ||"0.00"}
              </div>
            </div>
          </div>
          </div>
          
          <div className="flex justify-end">
            <div className="ml-4">
              <div className="text-xs text-right font-serif font-bold  text-gray-800 font-serif">
                Towards
              </div>
            </div>
            <div className="ml-2">
              <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                :
              </div>
            </div>
            <div className="">
              <div className="text-xs font-serif text-gray-600 ml-4">
                Settlement
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-4">
            <div>
              <span className="font-semibold text-gray-black font-serif text-xs">
              Received With Thanks:
              </span>
              <span className="pl-3 text-xs font-serif">
                {inWords(localTotalPaidAmount)}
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
        <div className=" border-t-2 border-gray-800 mt-6">
          <div className="font-semibold text-sm text-gray-900 font-serif pt-4">
            {" "}
          </div>
          <div>
            {" "}
            <Markup
              className="text-[9px]"
              content={footerContentPref?.preferenceInfo?.footer}
            />
          </div>
        </div>
      </div>
    </>
  );
};
export default AllCashPdf;
