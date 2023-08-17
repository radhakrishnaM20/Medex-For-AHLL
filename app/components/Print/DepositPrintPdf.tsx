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

  console.log(compareWithPaymentId, "compareWithPaymentId");

  const [patientDepositData, setPatientDepositData] = useState<any>({});
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  const patientDepsoitHistoryId = localStorage.getItem(
    "patientDepsoitHistoryId"
  );
  console.log(router.query.authToken, "router details in prints");
  const patientDepsoitHistoryID = router.query.patientDepsoitHistoryId;

  let localTotalPaidAmount = 0;

  const DepositHistoryPdfData = async () => {
    await patientDepositService
      .depositHistoryData(
        patientDepsoitHistoryId
          ? patientDepsoitHistoryId
          : patientDepsoitHistoryID
      )
      .then((response: any) => {
        console.log(response, "Patient Deposit");
        setPatientDepositData({ ...response?.data?.depositData });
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
    if (router.query.patientDepsoitHistoryId) {
      window.print();
    }
  };

  useEffect(() => {
    DepositHistoryPdfData();
    HeaderFun();
    FooterFun();

    const myTimeout = setTimeout(PrintFun, 1500);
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
          "Rupees Only "
        : "Rupees Only";
    return str;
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
        monthAge == -1 ? 11 : monthAge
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
  }

  console.log(localTotalPaidAmount, "localTotalPaidAmount");

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  return (
    <>
      <div className={styles.media}>
        <div className="p-4 bg-white">
          <div className="flex print:top-4 print:h-[6rem] print:-pt-[0.375rem]">
            <img className="print:w-[49rem]" src={headerPref} />
          </div>
          <div className="border border-gray-900"></div>
          <div className="flex flex-col ">
            <div className="flex-col">
              <div className="  print:flex	print:-mt-[4.5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                <Barcode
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
                    <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                      Name :
                    </div>
                    <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                      Age/Gender
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                      Contact No
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                      Address :
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                      Department
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.65rem] capitalize break-all font-serif">
                      {patientDepositData?.customerInfo?.fullName
                        ? patientDepositData?.customerInfo?.fullName
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.65rem]  font-serif">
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
                    <div className="lg:text-xs print:text-[.65rem]  font-serif">
                      {patientDepositData?.customerInfo?.phone
                        ? patientDepositData?.customerInfo?.phone
                        : "--"}
                    </div>
                    {console.log(
                      patientDepositData,
                      "patientDepositData?.customerInfo?."
                    )}
                    <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                      {" "}
                      {patientDepositData?.customerInfo?.address?.address
                        ? patientDepositData?.customerInfo?.address?.address
                        : patientDepositData?.customerInfo?.address || "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.65rem]  font-serif">
                      {"GENERAL"}
                      {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                    </div>
                  </div>
                </div>
                <div className="pr-6 flex gap-2">
                  <div>
                    <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                      Receipt No
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                      Receipt Date
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>

                    <div className="font-serif  font-semibold lg:text-xs print:text-[.65rem]">
                      UHID :
                    </div>
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.65rem]  font-serif">
                      {patientDepositData?.paymentInfo?.[0]?.paymentDisplayId
                        ? patientDepositData?.paymentInfo?.[0]?.paymentDisplayId
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.65rem]  font-serif">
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
                    <div className="lg:text-xs print:text-[.65rem]  font-serif">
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
                  <div className="lg:text-xs print:text-[.65rem] text-left font-serif text-gray-800 font-serif">
                    {patientDepositData?.transactionType == "debit"
                      ? "Debit Amount :"
                      : "Deposit Amount :"}
                  </div>
                  {patientDepositData?.transactionType == "debit" ? (
                    <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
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
                    <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                      ₹{" "}
                      {isFloat(Number(localTotalPaidAmount))
                        ? Number(localTotalPaidAmount).toFixed(2)
                        : Number(localTotalPaidAmount) + ".00" || "0.00"}
                    </div>
                  )}
                </div>
                {/* <div className="flex">
                  <div className=" lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                    Against Deposit No. :
                  </div>
                  <div className="lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                    {patientDepositData?.patientDepsoitHistoryId}
                  </div>
                </div> */}
                <div className="flex">
                  <div className=" lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                    {patientDepositData?.transactionType == "debit"
                      ? "Refund Mode :"
                      : "Payment Mode :"}
                  </div>
                  <div className="lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                    {patientDepositData?.paymentInfo?.map(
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
                    )}
                  </div>
                </div>
                <div className="flex">
                  <div className="lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                    Total Amount received against this Deposit :
                  </div>
                  {console.log(
                    patientDepositData?.transactionType == "debit",
                    "patientDepositData?.transactionAmount)/100)"
                  )}
                  <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                    ₹{""}
                    {isFloat(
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
                            100) + ".00"}
                  </div>
                </div>
              </div>

              <div className="flex">
                <div className="">
                  <div className="lg:text-xs  print:text-[.65rem] text-right font-serif  text-gray-800 font-serif">
                    Towards
                  </div>
                </div>
                <div className="">
                  <div className="lg:text-xs  print:text-[.65rem] font-serif  text-gray-800 font-serif">
                    :
                  </div>
                </div>
                <div className="">
                  <div className="lg:text-xs  print:text-[.65rem] font-serif text-gray-600 ml-2">
                    {patientDepositData?.transactionType == "debit"
                      ? "Refund"
                      : "Deposit"}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <div className="">
                <span className=" text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                  Received with Thanks:
                </span>
                <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                  {inWords(
                    Math.round(
                      localTotalPaidAmount > 0
                        ? localTotalPaidAmount
                        : patientDepositData?.transactionAmount / 100
                    )
                  )}
                </span>
              </div>
              <div className="">
                <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                  Signature
                </span>
                <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                  (
                  {patientDepositData?.metaInfo?.user_metadata?.fullName
                    ? patientDepositData?.metaInfo?.user_metadata?.fullName
                    : "--"}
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
