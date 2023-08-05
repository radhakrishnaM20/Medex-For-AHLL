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
  const [depositCompleteData, setDepositCompleteData] = useState<any>();
  const [customerInfo, setCustomerInfo] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");
  const depositID = localStorage.getItem("depositId");
  console.log(router.query.authToken, "router details in prints");

  const preferencesList = useAppSelector((state: any) => state?.preferences);
  let storePayments: any = []

  const depositCheckoutPrintFun = async () => {
    await depositservice
      .getDepositHistoryByUhid(depositId ? depositId : depositID)
      .then((response: any) => {
        console.log(response, "deposit data1");

        
        response?.data?.depositData.forEach((res : any) => {
          if (res?.transactionType === "credit") {
            storePayments = storePayments?.concat(res?.payments);
            setDepositData(storePayments);
            console.log(storePayments, "storePayments");
          }
        });

        setCustomerInfo(response?.data?.depositData?.[0]?.customerInfo);
       // setDepositCompleteData(response?.data?.depositData?.[0]);
         response?.data?.depositData?.map((item: any)=> {
           console.log(response?.data?.depositData, "thisdepositedata")
          if(item?.transactionType === "credit"){
          setDepositCompleteData(item);
          }
        })
        //setDepositData({ ...response?.data?.depositData[0]});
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
    window.print();
  };

  useEffect(() => {
    depositCheckoutPrintFun();
    HeaderFun();
    FooterFun();

    const myTimeout = setTimeout(PrintFun, 1500);
  }, [open]);

  console.log(depositData, "yothisapiSchemaData");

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
          "Rupees Only "
        : "Rupees Only";
    return str;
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
  };

  const classNameForPrint =
    "text-right lg:text-xs print:text-[.65rem] text font-serif";
  const classNameForDownload =
    "text-right lg:text-xs print:text-[.65rem] text font-serif";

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
        size: A5 landscape;
    }`}
      </style>
      <div id="data">
        <div className="pr-4 pl-4 bg-white ">
          <div className="header1">
            <div className="flex print:h-[6rem] print:w-[49rem] pt-[8px]">
              <img src={headerPref} />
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
                    <div className="flex flex-col ">
                      <div className="flex-col">
                        <div className="   print:flex	print:-mt-[5rem] print:-mb-[18rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode 
                          value={customerInfo?.appUserDisplayId} 
                          />
                        </div>
                      </div>
                      <div className=" text-center ml-6">
                        <div className="font-black lg:text-xl print:text-sm lg:pt-8 print:pt-8 font-serif">
                          Deposit Payments
                        </div>
                      </div>
                    </div>
                    <div className="mt-6">
                      <div className="flex justify-between">
                        <>
                          <div className="flex lg:gap-4 print:gap-2">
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
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                                {customerInfo?.fullName
                                  ? customerInfo?.fullName
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem] font-serif">
                                {getAgeFromEpoch(
                                  dateNew(customerInfo?.dobInEpoch)
                                )
                                  ? getAgeFromEpoch(
                                      dateNew(customerInfo?.dobInEpoch)
                                    )
                                  : "--"}{" "}
                                /{" "}
                                {customerInfo?.gender
                                  ? customerInfo?.gender
                                  : "--"}{" "}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem] font-serif">
                                {customerInfo?.phone
                                  ? customerInfo?.phone
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                                {" "}
                                {customerInfo?.address
                                  ? customerInfo?.address
                                  : "--"}
                              </div>
                            </div>
                          </div>
                          <div className=" flex pr-6 lg:gap-4 print:gap-2">
                            <div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Deposit Id
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Registered Date
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                UHID
                              </div>
                              {/* <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                    Receipt Date
                  </div> */}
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
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.65rem] font-serif">
                                {depositCompleteData?.depositDisplayId
                                  ? depositCompleteData?.depositDisplayId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem] font-serif">
                                {dateNew(depositCompleteData?.createdAt)
                                  ? dateNew(depositCompleteData?.createdAt)
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem] font-serif">
                                {customerInfo?.appUserDisplayId
                                  ? customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>
                            </div>
                          </div>
                        </>
                      </div>
                      <div>
                        <table className="w-full  mt-4">
                          <thead className="border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-serif text-right font-semibold lg:text-xs print:text-[.65rem]">
                                #
                              </th>
                              <th className="font-semibold text-right lg:text-xs print:text-[.65rem] font-serif">
                                Payment Date
                              </th>
                              <th className="font-semibold text-right lg:text-xs print:text-[.65rem] font-serif">
                                Receipt No.
                              </th>
                              <th className="font-semibold text-right lg:text-xs print:text-[.65rem] font-serif">
                                Payment Mode
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Paid Amount
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {depositData?.filter((item: any) => item !== null && item !== undefined)
                            ?.map((data: any, idx: any) => (
                              <tr key={idx}>
                                <td
                                  className={
                                    router.query.authToken
                                      ? classNameForPrint
                                      : classNameForDownload
                                  }
                                >
                                  {idx + 1}
                                </td>

                                <td
                                  className={
                                    router.query.authToken
                                      ? classNameForPrint
                                      : classNameForDownload
                                  }
                                >
                                  {dateNew(data?.paymentDate)
                                    ? moment
                                        .unix(data?.paymentDate)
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
                                  {data?.paymentDisplayId
                                    ? data?.paymentDisplayId
                                    : "--"}
                                </td>

                                <td
                                  className={
                                    router.query.authToken
                                      ? classNameForPrint
                                      : classNameForDownload
                                  }
                                >
                                  {data?.paymentMethod
                                    ? data?.paymentMethod ===
                                      "medex_patientDeposit"
                                      ? "Deposit"
                                      : data?.paymentMethod
                                    : "--"}
                                </td>

                                <td
                                  className={
                                    router.query.authToken
                                      ? classNameForPrint
                                      : classNameForDownload
                                  }
                                >
                                  {isFloat(data?.paymentAmount / 100)
                                    ? Math.floor(data?.paymentAmount / 100)
                                    : data?.paymentAmount / 100 + ".00" ||
                                      "0.00"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex justify-end break-inside-avoid">
                        <div className="flex"></div>
                        <div className="flex lg:mt-4 print:pt-2 ml-4 mr-4">
                          <div className=" ml-4">
                            <div className="lg:text-xs print:text-[.65rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total Deposit Amount
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total Amount Paid
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] lg:pt-6 print:pt-3 text-right font-serif font-bold  text-gray-800 font-serif">
                              Towards
                            </div>
                          </div>
                          <div className="ml-2">
                            <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] lg:pt-6 print:pt-3 font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                          </div>
                          <div className="">
                            <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(depositCompleteData?.depositBalanceAfter)
                                ? depositCompleteData?.depositBalanceAfter
                                : depositCompleteData?.depositBalanceAfter +
                                    ".00" || "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(localTotalPaidAmount)
                                ? Math.floor(localTotalPaidAmount)
                                : localTotalPaidAmount + ".00" || "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] lg:pt-6 print:pt-3 font-serif text-gray-600 ml-4">
                              Deposit
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* <div className="flex justify-end">
                      <div className="">
                        <div className="lg:text-xs print:text-[.65rem] text-right font-serif font-bold  text-gray-800 font-serif">
                          Towards
                        </div>
                      </div>
                      <div className="ml-2">
                        <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
                          :
                        </div>
                      </div>
                      <div className="">
                        <div className="lg:text-xs print:text-[.65rem] font-serif text-gray-600 ml-4">
                          Deposit
                        </div>
                      </div>
                    </div> */}
                      <div className="flex justify-between lg:mt-4 break-inside-avoid">
                        <div>
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                            Received With Thanks:
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                            {inWords(localTotalPaidAmount)}
                          </span>
                        </div>
                        <div className="">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                            (
                            {depositCompleteData?.metaInfo?.user_metadata
                              ?.fullName
                              ? depositCompleteData?.metaInfo?.user_metadata
                                  ?.fullName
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
                  <div className="empty-footer">&nbsp;</div>
                </td>
              </tr>
            </tfoot>
          </table>
          <div className="footer1">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-[6rem] pb-2 print:w-[49rem]">
              <img src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default DepositCheckoutPrint;
