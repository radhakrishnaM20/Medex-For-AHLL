import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { PREFERENCE_TYPES } from "../../constants";
import styles from '../../styles/DownloadPopup.module.css';
import Barcode from "react-barcode";
import { MedexOrderType } from "../../models/MedexOrder";
import moment from "moment";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";

const CheckoutPrint = ({}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;

  const orderId = localStorage.getItem("orderIdForPayments");
  const exchangeToken = localStorage.getItem("exchangeToken");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "loggedInUser");
  const [headerPref, setHeadePref] = useState<any>();
  const [paymentsData, setPaymentsData] = useState<any>();
  const [printAfterData, setPrintAfterData] = useState<any>(false);
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [paymentsInTenMins, setPaymentsInTenMins] = useState(0);

  const preferencesList = useAppSelector((state: any) => state?.preferences);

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

  const data = async () => {
    const res = await ordersService.getOrderByOrderId(
      orderId,
      loggedInUser?.facilities?.[0]?.facilityId,
      authToken
    );
    setPaymentsData(()=>res?.data?.order);
    setPrintAfterData(true);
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

  console.log(printAfterData, "printAfterData");

  useEffect(() => {
    data();
    HeaderFun();
    FooterFun();

    const myTimeout = setTimeout(PrintFun, 1500);
  }, []);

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

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  return (
    <>
    <div className={styles.media}>
      <div className="p-4 bg-white">
        <div>
          <button onClick={() => routeBack()}>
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
        <div className="print:fixed print:top-0">
          <div className="flex justify-between">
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
                      <div className="print:flex	print:-mt-[7rem] print:-mb-[16rem] print:-ml-[2.5rem] h-2 w-2 print:w-[15rem] print:h-[15rem] scale-50">
                        <Barcode
                          value={paymentsData?.customerInfo?.appUserDisplayId}
                        />
                      </div>
                    </div>

                    <div className="text-center ml-8">
                      <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 font-serif">
                        Payments
                      </div>
                    </div>
                  </div>
                  <div className="">
                    <div className="lg:mt-4 print:mt-2 flex justify-between">
                      <>
                        <div className="flex gap-2">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Contact No.
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Address
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              UHID
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Department
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Rate Plan
                            </div>
                            {paymentsData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                Sponsor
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
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            {paymentsData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div>:</div>
                            ) : null}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                              {paymentsData?.customerInfo?.fullName
                                ? paymentsData?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {getAgeFromEpoch(
                                dateNew(paymentsData?.customerInfo?.dobInEpoch)
                              )
                                ? getAgeFromEpoch(
                                    dateNew(
                                      paymentsData?.customerInfo?.dobInEpoch
                                    )
                                  )
                                : "--"}{" "}
                              /{" "}
                              {paymentsData?.customerInfo?.gender
                                ? paymentsData?.customerInfo?.gender
                                : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {paymentsData?.customerInfo?.phone
                                ? paymentsData?.customerInfo?.phone
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {" "}
                              {paymentsData?.customerInfo?.address
                                ? paymentsData?.customerInfo?.address
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {paymentsData?.customerInfo?.appUserDisplayId
                                ? paymentsData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {"GENERAL"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {paymentsData?.lineItems?.rateCardInfo
                                ?.rateCardName
                                ? paymentsData?.lineItems?.rateCardInfo
                                    ?.rateCardName
                                : "--"}
                            </div>
                            {paymentsData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.65rem] font-serif">
                                {paymentsData?.employerInfo?.employerName
                                  ? paymentsData?.employerInfo?.employerName
                                  : "--"}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        <div className="lg:mr-8 print:mr-4 flex gap-2">
                          <div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Bill No.
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Registered Date
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Referred by
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Visit ID
                            </div>

                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Center
                            </div>
                            {paymentsData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Emp No/Auth Code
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
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            {paymentsData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div>:</div>
                            ) : null}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {paymentsData?.invoiceInfo?.invoiceDisplayId
                                ? paymentsData?.invoiceInfo?.invoiceDisplayId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {dateNew(paymentsData?.openInfo?.openedAt)
                                ? dateNew(paymentsData?.openInfo?.openedAt)
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {" "}
                              {paymentsData?.referralInfo?.referralType ==
                              "Doctor"
                                ? paymentsData?.referralInfo?.referralName ||
                                  "--"
                                : "Self"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {paymentsData?.orderDisplayId
                                ? paymentsData?.orderDisplayId
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {paymentsData?.facilityInfo?.facilityName
                                ? paymentsData?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                            {paymentsData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.65rem] font-serif">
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
                    <div className="flex justify-between lg:mt-8 print:mt-[1rem]">
                      <table className="table-auto">
                        <thead className="flex border-t-2 border-b-2 border-gray-800">
                          <tr>
                            <div className="font-serif  font-bold lg:text-xs print:text-[.65rem] lg:ml-3 print:ml-1 lg:pr-6 print:pr-3">
                              S.No
                            </div>
                          </tr>
                          <tr>
                            <div className="font-serif font-bold lg:text-xs print:text-[.65rem]  lg:ml-3 print:ml-1 lg:pr-12 print:pr-6">
                              Amt Paid
                            </div>
                          </tr>
                          <tr>
                            <div className="font-serif  font-bold lg:text-xs print:text-[.65rem]  lg:ml-3 print:ml-1 lg:pr-20 print:pr-10 ">
                              Mode
                            </div>
                          </tr>
                          <tr>
                            <div className="font-serif  font-bold lg:text-xs print:text-[.65rem] lg:pr-20 print:pr-10">
                              Payment Status
                            </div>
                          </tr>
                        </thead>
                        {paymentsData?.payments?.map(
                          (item: any, index: number) => {
                            if (item.paymentDate >= paymentsInTenMins) {
                              return (
                                <tbody key={index} className="flex mt-2">
                                  <tr>
                                    <td className=" font-serif lg:pl-4 print:pl-2 lg:text-xs print:text-[.65rem]">
                                      {index + 1}
                                    </td>
                                  </tr>
                                  <tr>
                                    <td className=" justify-end text-right font-serif lg:w-24 print:w-[4rem] lg:text-xs print:text-[.65rem]">
                                      {isFloat(item?.paymentAmount / 100)
                                        ? item?.paymentAmount / 100
                                        : item?.paymentAmount / 100 + ".00" ||
                                          "0.00"}
                                    </td>
                                    {console.log(
                                      moment
                                        .unix(paymentsInTenMins)
                                        .format("mm "),
                                      "moment.unix(item?.paymentDate).format('h:mm A')"
                                    )}
                                  </tr>
                                  <tr>
                                    <td className="font-serif lg:pl-16 break-words lg:w-48 print:pl-8 print:w-[7rem] lg:text-xs print:text-[.65rem]">
                                      {item?.paymentMethod
                                        ? item?.paymentMethod
                                        : "--"}
                                    </td>
                                  </tr>
                                  <tr>
                                    <td className=" font-serif lg:text-xs print:text-[.65rem]">
                                      {item?.paymentStatus
                                        ? item?.paymentStatus
                                        : "--"}
                                    </td>
                                  </tr>
                                </tbody>
                              );
                            }
                          }
                        )}
                      </table>

                      <div className="flex mt-4">
                        <div className="">
                          <div className="lg:text-xs print:text-[.65rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                            Total Amount
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                            Total After Discount
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                            Amount Paid
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                            Amount Due
                          </div>
                        </div>
                        <div className="">
                          <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
                            :
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
                            :
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
                            :
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
                            :
                          </div>
                        </div>
                        <div className="">
                          <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                            {isFloat(paymentsData?.totalAmount)
                              ? paymentsData?.totalAmount
                              : paymentsData?.totalAmount + ".00" || "0.00"}
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                            {isFloat(paymentsData?.totalAfterDiscount)
                              ? paymentsData?.totalAfterDiscount
                              : paymentsData?.totalAfterDiscount + ".00" ||
                                "0.00"}
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                            {isFloat(localTotalPaidAmount)
                              ? localTotalPaidAmount
                              : localTotalPaidAmount + ".00" || "0.00"}
                          </div>
                          <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                            {isFloat(
                              paymentsData?.totalAfterDiscount -
                                localTotalPaidAmount
                            )
                              ? paymentsData?.totalAfterDiscount -
                                localTotalPaidAmount
                              : paymentsData?.totalAfterDiscount -
                                  localTotalPaidAmount +
                                  ".00" || "0.00"}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between mt-4">
                      <div className="print:w-[16rem]">
                        <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.65rem]">
                          Received With Thanks:
                        </span>
                        <span className="pl-2 lg:text-xs print:text-[.65rem] font-serif">
                          {inWords(Math.round(localTotalPaidAmount))}
                        </span>
                      </div>
                      <div className="lg:text-xs print:text-[.65rem]">
                        <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.65rem]">
                          Authorized Signature
                        </span>
                        <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                          (
                          {paymentsData?.metaInfo?.user_metadata?.fullName
                            ? paymentsData?.metaInfo?.user_metadata?.fullName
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
                <div className="">&nbsp;</div>
              </td>
            </tr>
          </tfoot>
        </table>
        <div className=" border-t-2 border-gray-800  print:fixed print:bottom-0 mt-2 break-inside-avoid">
          <div className="font-semibold lg:text-xs print:text-[.65rem] text-gray-900 font-serif">
            {" "}
          </div>
          <img src={footerContentPref} />
        </div>
      </div>
      </div>
    </>
  );
};

export default CheckoutPrint;
