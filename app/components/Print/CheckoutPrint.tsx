import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { saveAs } from "file-saver";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import { MedexOrderType } from "../../models/MedexOrder";
import { Button } from "antd";
import { is } from "immer/dist/internal";
import moment from "moment";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";

const CheckoutPrint = ({}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;
  // const orderId = router.query?.orderID;
  // const ID = router.query?.orderId;
  //const authToken = router.query?.authToken;

  const orderId = localStorage.getItem("orderIdForPayments");
  const exchangeToken = localStorage.getItem("exchangeToken");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "loggedInUser");
  const [headerPref, setHeadePref] = useState<any>();
  const [paymentsData, setPaymentsData] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();
  const [paymentsInTenMins, setPaymentsInTenMins] = useState(0);
  const hideContent = true;

  let date, month, year;
  let localTotalPaidAmount = 0;
  console.log(
    loggedInUser?.facilities?.[0]?.facilityId,
    "loggedInUser?.facilities?.[0]?.facilityId"
  );

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  let minutes: any = new Date().getTime();

  useEffect(() => {
    const getCurrentTime: any = moment(new Date()).unix() - 600;
    setPaymentsInTenMins(getCurrentTime);
    console.log(getCurrentTime, "getTemMinutesBeforeTime");
  }, []);

  console.log(paymentsData, "payments data");

  useEffect(() => {
    const data = async () => {
      const res = await ordersService.getOrderByOrderId(
        orderId,
        loggedInUser?.facilities?.[0]?.facilityId,
        authToken
      );
      setPaymentsData(res?.data?.order);
    };
    data();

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
  }, []);

  // useEffect(()=>{
  //   if(paymentsData?.length){
  //     window.print();
  //   }
  // },[paymentsData])

  // const currentTime = moment.unix(paymentsData?.createdAt).format('h:mm A');

  // if(){

  // }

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
      let age = `${yearAge > 0 ? yearAge +"Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      } Mths ${dateAge > 0 ? dateAge +"Days" : ""} `;
      return age;
    }
  };

  if (paymentsData?.payments) {
    localTotalPaidAmount = paymentsData?.payments?.reduce(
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

  const routeBack = () => {
    router.push(`../billing/retailBill?orderId=${orderId}`);
  };

  console.log(moment.unix(paymentsInTenMins), "paymetns date");

  const classNameForPrint = "pt-3 text-center pl-5 text-s font-serif";
  const classNameForDownload = "pt-3 text-left pl-5 text-s font-serif";

  return (
    <>
      <div className="m-2 pl-3 bg-white">
        <div>
          <button
            onClick={() => routeBack()}
            className="inline-flex items-center mx-2 px-2 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Go to Dashboard
          </button>
        </div>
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
          <div className="flex-col ">
            <div className="absolute  h-16 w-16  scale-50">
              <Barcode
                option={"height:50"}
                value={paymentsData?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>

          <div className="text-center ml-8">
            <div className="font-black text-2xl pt-8 font-serif">Payments</div>
          </div>
        </div>
        <div className="">
          <div className="pt-8 flex justify-between"> 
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
                  {paymentsData?.orderType ===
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
                  {paymentsData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div>:</div>
                  ) : null}
                </div>
                <div>
                  <div className="text-s capitalize font-serif">
                    {paymentsData?.customerInfo?.fullName
                      ? paymentsData?.customerInfo?.fullName
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {getAgeFromEpoch(dateNew(paymentsData?.customerInfo?.dobInEpoch)) ? getAgeFromEpoch(dateNew(paymentsData?.customerInfo?.dobInEpoch)) : "--"} /{" "}
                    {paymentsData?.customerInfo?.gender
                      ? paymentsData?.customerInfo?.gender
                      : "--"}{" "}
                  </div>
                  <div className="text-s font-serif">
                    {paymentsData?.customerInfo?.phone
                      ? paymentsData?.customerInfo?.phone
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {" "}
                    {paymentsData?.customerInfo?.address
                      ? paymentsData?.customerInfo?.address
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {paymentsData?.customerInfo?.appUserDisplayId
                      ? paymentsData?.customerInfo?.appUserDisplayId
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {"GENERAL"}
                    {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                  </div>
                  <div className="text-s font-serif">
                    {paymentsData?.lineItems?.rateCardInfo?.rateCardName
                      ? paymentsData?.lineItems?.rateCardInfo?.rateCardName
                      : "--"}
                  </div>
                  {paymentsData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="text-s font-serif">
                      {paymentsData?.employerInfo?.employerName
                        ? paymentsData?.employerInfo?.employerName
                        : "--"}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="mr-8 flex gap-8">
                <div>
                  <div className="font-semibold text-s font-serif">
                    Bill No.
                  </div>
                  <div className="font-semibold text-s font-serif">
                    Registered Date
                  </div>
                  {/* <div className="font-semibold text-s font-serif">
                    Receipt Date
                  </div> */}
                  <div className="font-semibold text-s font-serif">
                    Referred by
                  </div>
                  <div className="font-semibold text-s font-serif">
                    Visit ID
                  </div>
                 
                  <div className="font-semibold text-s font-serif">Center</div>
                  {paymentsData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-semibold text-s font-serif">
                      Emp No/Auth Code
                    </div>
                  ) : null}
                </div>
                <div>
                  <div>:</div>
                  {/* <div>:</div> */}
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  <div>:</div>
                  {paymentsData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div>:</div>
                  ) : null}
                </div>
                <div>
                  <div className="text-s font-serif">
                    {paymentsData?.invoiceDisplayId
                      ? paymentsData?.invoiceDisplayId
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {dateNew(paymentsData?.openInfo?.openedAt)
                      ? dateNew(paymentsData?.openInfo?.openedAt)
                      : "--"}
                  </div>
                  {/* <div className="text-s font-serif">
                    {dateNew(cashPdfData?.paymentDate)
                      ? moment
                          .unix(cashPdfData?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"}
                  </div> */}
                  <div className="text-s font-serif">
                    {" "}
                    {paymentsData?.referralInfo?.referralType == "Doctor"
                      ? paymentsData?.referralInfo?.referralName
                      : "--"}
                  </div>
                  <div className="text-s font-serif">
                    {paymentsData?.orderDisplayId
                      ? paymentsData?.orderDisplayId
                      : "--"}
                  </div>
                  
                  <div className="text-s font-serif">
                    {paymentsData?.facilityInfo?.facilityName
                      ? paymentsData?.facilityInfo?.facilityName
                      : "--"}
                  </div>
                  {paymentsData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="text-s font-serif">
                      {" "}
                      {paymentsData?.employerInfo?.employeeId
                        ? paymentsData?.employerInfo?.employeeId
                        : "--"}
                    </div>
                  ) : null}
                </div>
              </div>
            </>
            </div>
          <div className="flex justify-between mt-10">
            <table className="table-auto">
              <thead className="flex border-t-2 border-b-2 border-gray-800">
                <tr>
                  <div className="font-serif  pt-2 font-bold text-s  ml-3 pr-16 ">
                    S.NO
                  </div>
                </tr>
                <tr>
                  <div className="font-serif pt-2 font-bold text-s  ml-3 pr-20 ">
                    Bill Paid
                  </div>
                </tr>
                <tr>
                  <div className="font-serif pl-10  pt-2 font-bold text-s  ml-3 pr-20 ">
                    Payment Mode
                  </div>
                </tr>
                <tr>
                  <div className="font-serif  pt-2 font-bold text-s  ml-3 pr-20 ">
                    Payment Status
                  </div>
                </tr>
              </thead>
              {paymentsData?.payments?.map((item: any, index: number) => {
                if (item.paymentDate >= paymentsInTenMins) {
                  return (
                    <tbody key={index} className="flex mt-2">
                      <tr>
                        <td className=" font-serif ml-3 pl-4 w-36 text-s">
                          {index + 1}
                        </td>
                      </tr>
                      <tr>
                        <td className=" font-serif	w-52 text-s">
                          {item?.paymentAmount / 100
                            ? item?.paymentAmount / 100
                            : "--"}
                        </td>
                        {console.log(
                          moment.unix(paymentsInTenMins).format("mm "),
                          "moment.unix(item?.paymentDate).format('h:mm A')"
                        )}
                      </tr>
                      <tr>
                        <td className="font-serif w-36 text-s">
                          {item?.paymentMethod ? item?.paymentMethod : "--"}
                        </td>
                      </tr>
                      <tr>
                        <td className="pl-8 font-serif text-s">
                          {item?.paymentStatus ? item?.paymentStatus : "--"}
                        </td>
                      </tr>
                    </tbody>
                  );
                }
              })}
            </table>

            <div className="flex mt-4">
              <div className="ml-4">
                <div className="text-s  font-serif font-bold  text-gray-800 font-serif">
                  Total Amount
                </div>
                <div className="text-s  font-serif font-bold  text-gray-800 font-serif">
                  Amount Paid
                </div>
                <div className="text-s  font-serif font-bold  text-gray-800 font-serif">
                  Amount Due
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
                <div className="text-s font-serif text-gray-600 ml-4">
                  {paymentsData?.totalAmount ? paymentsData?.totalAmount : "--"}
                </div>
                <div className="text-s font-serif text-gray-600 ml-4">
                  {localTotalPaidAmount ? localTotalPaidAmount : "--"}
                </div>
                <div className="text-s font-serif text-gray-600 ml-4">
                  {paymentsData?.totalAmount - localTotalPaidAmount
                    ? paymentsData?.totalAmount - localTotalPaidAmount
                    : "--"}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between mt-4">
            <div>
              <span className="font-bold text-gray-800 font-serif text-s">
                Amount in Rupees:
              </span>
              <span className="pl-2 text-s font-serif">
                {inWords(localTotalPaidAmount)}
              </span>
            </div>
            <div className="text-xs">
              <span className="font-bold text-gray-800 font-serif text-xs">
                Authorized Signature
              </span>
              <span className="pl-3 text-xs font-serif">
                (
                {paymentsData?.metaInfo?.user_metadata?.fullName
                  ? paymentsData?.metaInfo?.user_metadata?.fullName
                  : "--"}
                )
              </span>
            </div>
          </div>
        </div>
        <div className="border-t-2 border-gray-800 mt-16">
          <div className="font-semibold text-md text-gray-900 font-serif pt-4"></div>
          <div>
            <Markup
              className="text-[11px] "
              content={footerContentPref?.preferenceInfo?.footer}
            />
          </div>
        </div>
      </div>
      {/* } */}
    </>
  );
};

export default CheckoutPrint;
