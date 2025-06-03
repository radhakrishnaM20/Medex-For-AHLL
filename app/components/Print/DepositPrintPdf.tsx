import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import styles from "../../styles/DownloadPopup.module.css";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import patientDepositService from "../../services/patientDeposit.service";

const DepositPrintPdf = ({
  download,
  creditNoteData,
  open,
  paymentId,
  creditNoteID,
}: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup }: any = useRouter().query;
  const compareWithPaymentId = paymentId || paymentIdDup;

  const [patientDepositData, setPatientDepositData] = useState<any>({});
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [payment, setPayment] = useState<any>();

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  const patientDepsoitHistoryId = localStorage.getItem(
    "patientDepsoitHistoryId"
  );

  const paymentDisplayId = router.query.patientDepsoitHistoryId;

  let localTotalPaidAmount = 0;

  const DepositHistoryPdfData = async () => {
    await patientDepositService
      .depositHistoryData(
        patientDepsoitHistoryId
      )
      .then(async (response: any) => {
        await HeaderFun(response?.data?.depositData?.facilityInfo?.facilityId);
        const paymentList = response?.data?.depositData?.paymentInfo?.filter(
          (paymentlist: any) => {
            return (
              paymentlist?.paymentDisplayId === paymentDisplayId
            );
          }
        )
        setPayment(paymentList);
        setPatientDepositData({ ...response?.data?.depositData });
      })
      .catch((err) => {
        // console.log(err);
      });
  };
  // console.log(payment, "setPayment")

  const HeaderFun = async (facilityId: any) => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS, authToken, facilityId
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  // const FooterFun = async () => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS
  //   );
  //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  // };

  const PrintFun = () => {
    if (router.query.patientDepsoitHistoryId) {
      window.print();
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        DepositHistoryPdfData(),
        // HeaderFun(),
        //  FooterFun()
      ]);

      setTimeout(PrintFun, 2000);
    };

    fetchData();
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${monthAge == -1 ? 11 : monthAge
        }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
  };

  if (patientDepositData?.paymentInfo) {
    localTotalPaidAmount = patientDepositData?.paymentInfo?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  } else if (patientDepositData?.refundInfo) {
    localTotalPaidAmount = patientDepositData?.refundInfo?.reduce(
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
      <div className={styles.media}>
        <div className="p-4 bg-white">
          <div className="flex print:top-2 print:h-[6rem] print:-pt-[0.375rem]">
            <img className="print:w-[49rem]" src={headerPref} />
          </div>
          <div className="border border-gray-900"></div>
          <div className="flex flex-col ">
            <div className="flex-col">
              <div className="  print:flex	print:-mt-[4rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                <Barcode
                  height={80}
                  value={patientDepositData?.customerInfo?.appUserDisplayId}
                />
              </div>
            </div>
            <div className=" text-center ml-8">
              <div className="font-black lg:text-xl print:text-[0.875rem] pt-8 underline underline-offset-8 decoration-4  font-serif">
                {patientDepositData?.transactionType == "debit"
                  ? "Refund"
                  : "Deposit Receipt"}
              </div>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex justify-between">
              <>
                <div className="flex gap-2">
                  <div className="">
                    <div className="font-semibold lg:text-xs print:text-[.6rem]  font-serif">
                      Name :
                    </div>
                    <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                      Age/Gender
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Contact No
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Address :
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Department
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.6rem] capitalize break-all font-serif">
                      {patientDepositData?.customerInfo?.fullName
                        ? patientDepositData?.customerInfo?.fullName
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {patientDepositData?.customerInfo?.age
                        ? patientDepositData?.customerInfo?.age + "Y"
                        : getAgeFromEpoch(
                          dateNew(
                            patientDepositData?.customerInfo?.dobInEpoch
                          )
                        ) || "--"}{" "}
                      /{" "}
                      {patientDepositData?.customerInfo?.gender
                        ? patientDepositData?.customerInfo?.gender
                        : "--"}{" "}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {patientDepositData?.customerInfo?.phone
                        ? patientDepositData?.customerInfo?.phone
                        : "--"}
                    </div>

                    <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                      {" "}
                      {patientDepositData?.customerInfo?.address?.address
                        ? patientDepositData?.customerInfo?.address?.address
                        : patientDepositData?.customerInfo?.address || "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {"GENERAL"}
                      {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                    </div>
                  </div>
                </div>
                <div className="pr-6 flex gap-2">
                  <div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Receipt No
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Receipt Date
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>

                    <div className="font-serif  font-semibold lg:text-xs print:text-[.6rem]">
                      UHID :
                    </div>
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {payment?.[0]?.paymentDisplayId
                        ? payment?.[0]?.paymentDisplayId
                        : patientDepositData?.paymentInfo ? patientDepositData?.paymentInfo?.[0]?.paymentDisplayId : patientDepositData?.refundInfo?.[0]?.paymentDisplayId}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {/* {dateNew(payment?.paymentlist?.paymentDate)
                      ? moment
                          .unix(payment?.paymentlist?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"} */}
                      {dateNew(patientDepositData?.createdAt)
                        ? moment
                          .unix(patientDepositData?.createdAt)
                          .format(" MMM Do, YYYY, h:mm A")
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {patientDepositData?.customerInfo?.appUserDisplayId
                        ? patientDepositData?.customerInfo?.appUserDisplayId
                        : "--"}
                    </div>
                  </div>
                </div>
              </>
            </div>
            <div className="flex justify-between  mt-8">
              <div className="">
                <div className="flex">
                  <div className="lg:text-xs print:text-[.6rem] text-left font-serif text-gray-800 font-serif">
                    {patientDepositData?.transactionType == "debit"
                      ? "Debit Amount :"
                      : "Deposit Amount :"}
                  </div>
                  {patientDepositData?.transactionType == "debit" ? (
                    <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                      ₹{" "}
                      {isFloat(
                        Number(patientDepositData?.transactionAmount) / 100
                      )
                        ? Number(
                          patientDepositData?.transactionAmount / 100
                        ).toFixed(2)
                        : Number(patientDepositData?.transactionAmount) / 100 +
                        ".00" || "0.00"}
                    </div>
                  ) : (
                    <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                      ₹{" "}
                      {isFloat(Number(payment?.[0]?.paymentAmount ? (payment?.[0]?.paymentAmount / 100) : localTotalPaidAmount))
                        ? Number(payment?.[0]?.paymentAmount ? payment?.[0]?.paymentAmount / 100 : localTotalPaidAmount).toFixed(2)
                        : Number(payment?.[0]?.paymentAmount ? payment?.[0]?.paymentAmount / 100 : localTotalPaidAmount) + ".00" || "0.00"}
                    </div>
                  )}
                </div>
                {/* <div className="flex">
                  <div className=" lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Against Deposit No. :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {patientDepositData?.patientDepsoitHistoryId}
                  </div>
                </div> */}
                <div className="flex">
                  <div className=" lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    {patientDepositData?.transactionType == "debit"
                      ? "Refund Mode :"
                      : "Payment Mode :"}
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {/* {patientDepositData?.paymentInfo?.map(
                      (paymentmethod: any, idx: any) =>
                        idx === patientDepositData?.paymentInfo?.length - 1
                          ? paymentmethod?.paymentMethod ===
                            "medex_patientDeposit"
                            ? "Deposit"
                            : paymentmethod?.paymentMethod
                          : paymentmethod?.paymentMethod ===
                            "medex_patientDeposit"
                          ? "Deposit"
                          : paymentmethod?.paymentMethod + " , "
                    )} */}
                    {payment?.[0]?.paymentMethod ? (payment?.[0]?.paymentMethod === "medex_patientDeposit" ? "Deposit" : payment?.[0]?.paymentMethod) : patientDepositData?.paymentInfo ? patientDepositData?.paymentInfo?.map(
                      (paymentmethod: any, idx: any) =>
                        idx === patientDepositData?.paymentInfo?.length - 1
                          ? paymentmethod?.paymentMethod ===
                            "medex_patientDeposit"
                            ? "Deposit"
                            : paymentmethod?.paymentMethod
                          : paymentmethod?.paymentMethod ===
                            "medex_patientDeposit"
                            ? "Deposit"
                            : paymentmethod?.paymentMethod + " , "
                    ) : patientDepositData?.refundInfo?.map(
                      (paymentmethod: any, idx: any) =>
                        idx === patientDepositData?.refundInfo?.length - 1
                          ? paymentmethod?.paymentMethod ===
                            "medex_patientDeposit"
                            ? "Deposit"
                            : paymentmethod?.paymentMethod
                          : paymentmethod?.paymentMethod ===
                            "medex_patientDeposit"
                            ? "Deposit"
                            : paymentmethod?.paymentMethod + " , "
                    )}
                  </div>
                </div>
                <div className="flex">
                  <div className="lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Total Amount received against this Deposit/Refund :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                    {/* ₹{""} */}
                    {/* {isFloat(
                      patientDepositData?.transactionType == "debit"
                        ? (parseInt(
                            patientDepositData?.patientDepsoitBalanceBefore
                          ) -
                            parseInt(patientDepositData?.transactionAmount)) /
                            100
                        : (parseInt(
                            patientDepositData?.patientDepsoitBalanceBefore
                          ) +
                            parseInt(patientDepositData?.transactionAmount)) /
                            100
                    )
                      ? (patientDepositData?.transactionType == "debit"
                          ? (parseInt(
                              patientDepositData?.patientDepsoitBalanceBefore
                            ) -
                              parseInt(patientDepositData?.transactionAmount)) /
                            100
                          : (parseInt(
                              patientDepositData?.patientDepsoitBalanceBefore
                            ) +
                              parseInt(patientDepositData?.transactionAmount)) /
                            100
                        ).toFixed(2)
                      : (patientDepositData?.transactionType == "debit"
                          ? (parseInt(
                              patientDepositData?.patientDepsoitBalanceBefore
                            ) -
                              parseInt(patientDepositData?.transactionAmount)) /
                            100
                          : (parseInt(
                              patientDepositData?.patientDepsoitBalanceBefore
                            ) +
                              parseInt(patientDepositData?.transactionAmount)) /
                            100) + ".00"} */}
                    {patientDepositData?.transactionType == "debit" ? (
                      <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                        ₹{" "}
                        {isFloat(
                          Number(patientDepositData?.transactionAmount) / 100
                        )
                          ? Number(
                            patientDepositData?.transactionAmount / 100
                          ).toFixed(2)
                          : Number(patientDepositData?.transactionAmount) /
                          100 +
                          ".00" || "0.00"}
                      </div>
                    ) : (
                      <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                        ₹{" "}
                        {isFloat(Number(payment?.[0]?.paymentAmount ? (payment?.[0]?.paymentAmount / 100) : localTotalPaidAmount))
                          ? Number(payment?.[0]?.paymentAmount ? payment?.[0]?.paymentAmount / 100 : localTotalPaidAmount).toFixed(2)
                          : Number(payment?.[0]?.paymentAmount ? payment?.[0]?.paymentAmount / 100 : localTotalPaidAmount) + ".00" || "0.00"}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex">
                <div className="">
                  <div className="lg:text-xs  print:text-[.6rem] text-right font-serif  text-gray-800 font-serif">
                    Towards
                  </div>
                </div>
                <div className="">
                  <div className="lg:text-xs  print:text-[.6rem] font-serif  text-gray-800 font-serif">
                    :
                  </div>
                </div>
                <div className="">
                  <div className="lg:text-xs  print:text-[.6rem] font-serif text-gray-600 ml-2">
                    {patientDepositData?.transactionType == "debit"
                      ? "Refund"
                      : "Deposit"}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <div className="print:w-96">
                <span className=" text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                  Received with Thanks:
                </span>
                <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                  {number2text(
                    Number(
                      payment?.[0]?.paymentAmount > 0
                        ? payment?.[0]?.paymentAmount / 100
                        : patientDepositData?.transactionAmount / 100
                    )
                  )}
                </span>
              </div>
              <div className="">
                <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                  Signature
                </span>
                {/* {console.log(payment, "payment")} */}
                <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                  (
                  {payment?.[0]?.fullName
                    ? payment?.[0]?.fullName
                    : patientDepositData?.metaInfo?.user_metadata?.fullName}
                  )
                </span>
              </div>
            </div>
          </div>
          <div className="print:fixed print:bottom-4 ">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-[6rem]">
              <img className="print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default DepositPrintPdf;
