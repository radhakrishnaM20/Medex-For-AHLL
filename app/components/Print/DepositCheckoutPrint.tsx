import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import styles from "../../styles/DownloadPopup.module.css";
import Barcode from "react-barcode";
import depositservice from "../../services/deposit.service";

const DepositCheckoutPrint = ({ apiSchemaData, open }: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { depositId, authToken }: any = useRouter().query;

  const [depositData, setDepositData] = useState<any>();
  const [medexDepositData, setMedexDepositData] = useState<any>();
  const [depositCompleteData, setDepositCompleteData] = useState<any>();
  const [customerInfo, setCustomerInfo] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");
  const depositID = localStorage.getItem("depositId");
  const [userSignature, setUserSignature] = useState<any>();
  const preferencesList = useAppSelector((state: any) => state?.preferences);
  let storePayments: any = [];
  const [depositReceiptNo, setDepositReceiptNo] = useState("");
  const depositCheckoutPrintFun = async () => {
    await depositservice
      .getDepositHistoryByUhid(depositId ? depositId : depositID)
      .then(async (response: any) => {
        // console.log(response?.data, "depositData-123");
        // response?.data?.depositData.forEach((res: any) => {
        //   if (res?.transactionType === "credit") {
        //     if (
        //       res.payments?.some(
        //         (trans: any) =>
        //           !storePayments?.some(
        //             (item: any) => item?.paymentMethod === trans?.paymentMethod
        //           )
        //       )
        //     ) {
        //       storePayments = storePayments?.concat(res?.payments);
        //       console.log(res?.payments, "res?.payments");
        //     }
        //   }
        // });
        // setDepositData([...storePayments]);
        const allPayments: any[] = [];

        response?.data?.depositData.forEach((res: any) => {
          if (res?.transactionType === "credit") {
            // Concatenate the current payments array with allPayments
            allPayments.push(...res?.payments);
            // console.log(res?.payments, "res?.payments");
          }
        });

        // Set DepositData to contain allPayments
        setDepositData(allPayments);
        const objReceipts = allPayments?.reduce((accumulator: any, objDep: any) => {
          if (!accumulator) {
            accumulator = objDep?.paymentDisplayId;
          } else {
            accumulator = accumulator + "," + objDep?.paymentDisplayId;
          }
          return accumulator;
        }, 0);
        setDepositReceiptNo(() => objReceipts);
        setCustomerInfo(response?.data?.depositData?.[0]?.customerInfo);
        // setDepositCompleteData(response?.data?.depositData?.[0]);
        response?.data?.depositData?.map((item: any) => {
          if (item?.transactionType === "credit") {
            setDepositCompleteData(item);
          }
        });
        let resourceId = response?.data?.depositData?.[response?.data?.depositData?.length - 1]?.metaInfo?.updatedBy ? response?.data?.depositData?.[response?.data?.depositData?.length - 1]?.metaInfo?.updatedBy : response?.data?.depositData?.[response?.data?.depositData?.length - 1]?.metaInfo?.createdBy
        await iamService.getSignature(resourceId, authToken).then((res) => {
          setUserSignature({ ...res?.data?.resource })
          //setDepositData({ ...response?.data?.depositData[0]});
        })
      }).catch((err) => {
        // console.log(err);
      });
  }
  // console.log(depositData, "depositData");
  const medexDeposit = async () => {
    await depositservice
      .getDepositsByDepositId(depositId ? depositId : depositID)
      .then(async (res: any) => {
        await HeaderFun(res?.data?.depositData?.facilityInfo?.facilityId);
        setMedexDepositData(res?.data?.depositData);
      });
  };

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
    window.print();
  };

  // useEffect(() => {
  //   depositCheckoutPrintFun();
  //   medexDeposit();
  //   HeaderFun();
  //   FooterFun();

  //   const myTimeout = setTimeout(PrintFun, 1500);
  // }, [open]);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        depositCheckoutPrintFun(),
        medexDeposit(),
        // HeaderFun(),
        // FooterFun(),
      ]);

      setTimeout(PrintFun, 1500);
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${monthAge == -1 ? 11 : monthAge
        }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
  };

  const classNameForPrint =
    "text-right lg:text-xs print:text-[.6rem] text font-serif";
  const classNameForDownload =
    "text-right lg:text-xs print:text-[.6rem] text font-serif";

  if (depositData) {
    localTotalPaidAmount = depositData?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  // const beforePrint = () => {
  //   let printContents: any = document.getElementById("data")?.innerHTML;
  //   let originalContent = document.body.innerHTML;
  //   document.body.innerHTML = printContents;
  //   window.onafterprint = () => {
  //     document.body.innerHTML = originalContent;
  //   };
  // };

  // window.onbeforeprint = beforePrint;

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    return item;
  };

  return (
    <>
      <div className={styles.media}>
        <div className="pl-4 pr-4 pt-2 bg-white">
          <div className="flex print:top-2 print:h-[6rem] print:-pt-[0.375rem]">
            <img className=" print:w-[49rem]" src={headerPref} />
          </div>
          <div className="border border-gray-900"></div>
          <div className="flex flex-col ">
            <div className="flex-col">
              <div className="  print:flex	print:-mt-[4rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                <Barcode height={80} value={customerInfo?.appUserDisplayId} />
              </div>
            </div>
            <div className=" text-center ml-8">
              <div className="font-black lg:text-xl print:text-[0.875rem] pt-8 underline underline-offset-8 decoration-4  font-serif">
                {"Deposit Receipt"}
              </div>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex justify-between">
              <>
                <div className="flex gap-2">
                  <div className="">
                    <div className="font-serif  font-semibold lg:text-xs print:text-[.6rem]">
                      UHID :
                    </div>

                    <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                      Age/Gender
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Deposit Service No
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Receipt No
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>

                    {/* <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                    Address :
                  </div>
                  <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                    Department
                    <span className="font-serif lg:text-xs print:text-[.5rem]">
                      :
                    </span>
                  </div> */}
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {customerInfo?.appUserDisplayId
                        ? customerInfo?.appUserDisplayId
                        : "--"}
                    </div>

                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {customerInfo?.age
                        ? customerInfo + "Y"
                        : getAgeFromEpoch(dateNew(customerInfo?.dobInEpoch)) ||
                        "--"}{" "}
                      / {customerInfo?.gender ? customerInfo?.gender : "--"}{" "}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {medexDepositData?.depositDisplayId
                        ? medexDepositData?.depositDisplayId
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {depositReceiptNo
                        ? depositReceiptNo
                        : "--"}
                    </div>

                    {/* <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                    {" "}
                    {customerInfo?.customerInfo?.address?.address
                      ? customerInfo?.customerInfo?.address?.address
                      : customerInfo?.customerInfo?.address || "--"}
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif">
                    {"GENERAL"}
                  </div> */}
                  </div>
                </div>
                <div className="pr-28 flex gap-2">
                  <div>
                    <div className="font-semibold lg:text-xs print:text-[.6rem]  font-serif">
                      Name :
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Contact No
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Deposit Date
                      <span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                    </div>
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.6rem] capitalize break-all font-serif">
                      {customerInfo?.fullName ? customerInfo?.fullName : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {customerInfo?.phone ? customerInfo?.phone : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {/* {dateNew(payment?.paymentlist?.paymentDate)
                    ? moment
                        .unix(payment?.paymentlist?.paymentDate)
                        .format(" MMM Do, YYYY, h:mm A")
                    : "--"} */}
                      {dateNew(medexDepositData?.createdAt)
                        ? moment
                          .unix(medexDepositData?.createdAt)
                          .format(" MMM Do, YYYY, h:mm A")
                        : "--"}
                    </div>
                  </div>
                </div>
              </>
            </div>
            <div className="flex justify-between  lg:mt-8 print:pt-4">
              <div className="">
                <div className="flex">
                  <div className="lg:text-xs print:text-[.6rem] text-left font-serif text-gray-800 font-serif">
                    Received Amount :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    ₹
                    {isFloat(Number(localTotalPaidAmount))
                      ? Number(localTotalPaidAmount).toFixed(2)
                      : Number(localTotalPaidAmount) + ".00"}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Against :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {customerInfo?.appUserDisplayId
                      ? customerInfo?.appUserDisplayId
                      : "--"}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Mode of Payment :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {/* {depositData?.map((paymentmethod: any, idx: any) =>
                      idx === depositData?.length - 1
                        ? paymentmethod?.paymentMethod ===
                          "medex_patientDeposit"
                          ? "Deposit"
                          : paymentmethod?.paymentMethod
                        : paymentmethod?.paymentMethod ===
                          "medex_patientDeposit"
                        ? "Deposit" + " "
                        : paymentmethod?.paymentMethod + " , "
                    )} */}
                    {depositData?.map((payment: any, index: number) => (
                      <span key={index}>
                        {`${payment?.paymentMethod === "medex_patientDeposit"
                          ? "Deposit"
                          : payment?.paymentMethod
                          } - ${isFloat(Number(payment?.paymentAmount))
                            ? "₹" +
                            Number(payment?.paymentAmount / 100).toFixed(2)
                            : isFloat(Number(payment?.paymentAmount / 100)) ? "₹" + (Number(payment?.paymentAmount / 100)).toFixed(2) : Number(payment?.paymentAmount / 100) + ".00"
                          }`}
                        {index !== depositData.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex">
                  <div className="lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Net Amount received against this Deposit/Refund :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                    ₹
                    {/* {isFloat(Number(medexDepositData?.totalAmount))
                      ? Number(medexDepositData?.totalAmount).toFixed(2)
                      : Number(medexDepositData?.totalAmount) + ".00"} */}
                    {isFloat(Number(localTotalPaidAmount))
                      ? Number(localTotalPaidAmount).toFixed(2)
                      : Number(localTotalPaidAmount) + ".00"}
                  </div>
                </div>
                <div className="flex">
                  <div className="lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Deposit for :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem] print:w-72 font-bold font-serif text-gray-600 ml-2">
                    {medexDepositData?.skus?.map((item: any) =>
                      item?.itemName
                        ? underscoreWordBreak(item?.itemName)
                        : "--"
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
                    {"Deposit"}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="">
                <div className="lg:text-xs  print:text-[.6rem] text-right font-serif  text-gray-800 font-serif">
                  Deposit Payee Name
                </div>
              </div>
              <div className="">
                <div className="lg:text-xs  print:text-[.6rem] font-serif  text-gray-800 font-serif">
                  :
                </div>
              </div>
              <div className="">
                <div className="lg:text-xs  print:text-[.6rem] font-serif text-gray-600 ml-2">
                  {medexDepositData?.metaInfo?.user_metadata?.fullName}
                </div>
              </div>
            </div>
            <div className="flex justify-between">
              <div className="print:w-96">
                <span className=" text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                  Received with Thanks:
                </span>
                <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                  {number2text(Number(localTotalPaidAmount))}
                </span>
              </div>
              <div className="">
                <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                  Signature
                </span>
                <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                  (
                  {userSignature?.user_metadata?.fullName
                    ? userSignature?.user_metadata?.fullName
                    : "--"}
                  {/* {medexDepositData?.metaInfo?.user_metadata?.fullName
                    ? medexDepositData?.metaInfo?.user_metadata?.fullName
                    : "--"} */}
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
export default DepositCheckoutPrint;
