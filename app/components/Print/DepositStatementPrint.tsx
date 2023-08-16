import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import styles from "../../styles/DownloadPopup.module.css";
import Barcode from "react-barcode";
import patientDepositService from "../../services/patientDeposit.service";

const DepositStatementPrint = ({
  download,
  setDownload,
  open,
  paymentId,
}: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup, cashPdfDownload }: any =
    useRouter().query;

  const compareWithPaymentId = paymentId || paymentIdDup;

  console.log(compareWithPaymentId, "compareWithPaymentId");

  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [depositStatementPrintData, setDepositStatementPrintData] =
    useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");
  console.log(router.query.authToken, "router details in prints");
  const preferencesList = useAppSelector((state: any) => state?.preferences);

  const customerId = localStorage.getItem("CustomerId");

  let localTotalPaidAmount = 0;
  let localBalencePaidAmount = 0;

  const DepositHistoryPdfData = async () => {
    await patientDepositService
      .getPatientDepositHistoryByAppUserId(
        customerId ? customerId : router?.query?.appUserId
      )
      .then((response: any) => {
        setDepositStatementPrintData(response?.data?.getHistory);
        console.log(response?.data?.getHistory, "responsethisokkkk");
      })
      .catch((err) => {
        console.log(err);
      });
    //setDepositStatementPrintData(patientDepositHistoryData?.data?.getHistory);
  };

  console.log("patientDepositHistoryData", depositStatementPrintData);

  const HeaderFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  };

  const FooterFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  const PrintFun = () => {
    if (router.query.appUserId) {
      window.print();
    }
  };

  useEffect(() => {
    DepositHistoryPdfData();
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
          "only "
        : "only";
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
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      // let age = `${yearAge} Y`;
      return age;
    }
  };

  if (depositStatementPrintData?.transactionType === "debit") {
    localTotalPaidAmount = depositStatementPrintData?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.transactionAmount / 100)
      },
      0
    );
  }
  if (depositStatementPrintData?.transactionType === "credit") {
    localBalencePaidAmount = depositStatementPrintData?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.transactionAmount / 100)
      },
      0
    );
  }

//   if (depositStatementPrintData) {
//     localBalencePaidAmount = depositStatementPrintData?.reduce(
//       (accumulator: any, item: any) => {
//         return Number(accumulator) + Number(item?.transactionType === "debit" ? item?.patientDepsoitBalanceBefore / 100 - item?.transactionAmount / 100 + "0.00" : item?.patientDepsoitBalanceBefore /
//               100 +
//               item?.transactionAmount / 100 +
//             ".00");
//       },
//       0
//     );
//   }

  console.log(localTotalPaidAmount, "localBalencePaidAmount")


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
        size: A5 landscape
    }`}
      </style>
      <div id="data">
        <div className="pr-4 pl-4  bg-white">
        <div className="header1">
            <div className="flex print:h-[6rem] pt-[8px]">
              <img className=" print:w-[49rem]" src={headerPref} />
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
                  <div>
                    <div className="flex flex-col">
                      <div className="flex-col">
                        <div className="  print:flex print:-mt-[4.5rem] print:-mb-[16rem] print:-ml-[3.5rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            value={
                              depositStatementPrintData?.[0]?.customerInfo
                                ?.appUserDisplayId
                            }
                          />
                        </div>
                      </div>
                      <div className=" text-center ml-8">
                        <div className="font-black  lg:text-xl  print:text-md pt-6 decoration-4  font-serif">
                          Deposit Statement
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 print:mt-2 p-4">
                      <div className="flex justify-between">
                        <>
                          <div className="flex gap-2">
                            <div className="">
                              <div className="font-serif  font-semibold lg:text-md  print:text-xs">
                                UHID
                                <span className="font-serif lg:text-md print:text-xs">
                                  :
                                </span>
                              </div>

                              <div className="font-serif font-semibold lg:text-md  print:text-xs">
                                Age/Gender
                                <span className="font-serif lg:text-md print:text-xs">
                                  :
                                </span>
                              </div>
                            </div>
                            <div className="lg:ml-6 ">
                              <div className="lg:text-md  print:text-xs  font-serif">
                                {depositStatementPrintData?.[0]?.customerInfo
                                  ?.appUserDisplayId
                                  ? depositStatementPrintData?.[0]?.customerInfo
                                      ?.appUserDisplayId
                                  : "--"}
                              </div>
                              <div className="lg:text-md  print:text-xs font-serif">
                                {depositStatementPrintData?.[0]?.customerInfo
                                  ?.age >= 0
                                  ? depositStatementPrintData?.[0]?.customerInfo?.age + "Y"
                                  : "--"}
                                /
                                {depositStatementPrintData?.[0]?.customerInfo
                                  ?.gender
                                  ? depositStatementPrintData?.[0]?.customerInfo
                                      ?.gender
                                  : "--"}
                              </div>
                            </div>
                          </div>
                          <div className="pr-6 flex gap-2">
                            <div>
                              <div className="font-semibold lg:text-md  print:text-xs  font-serif">
                                Name
                                <span className="font-serif lg:text-md print:text-xs">
                                  :
                                </span>
                              </div>
                              <div className="font-serif font-semibold  lg:text-md  print:text-xs">
                                Contact No
                                <span className="font-serif lg:text-md print:text-xs">
                                  :
                                </span>
                              </div>
                            </div>

                            <div className="lg:ml-6">
                              <div className="lg:text-md  print:text-xs break-all font-serif">
                                {depositStatementPrintData?.[0]?.customerInfo
                                  ?.fullName
                                  ? depositStatementPrintData?.[0]?.customerInfo
                                      ?.fullName
                                  : "--"}
                              </div>
                              <div className="lg:text-md  print:text-xs  font-serif">
                                {depositStatementPrintData?.[0]?.customerInfo
                                  ?.phone
                                  ? depositStatementPrintData?.[0]?.customerInfo
                                      ?.phone
                                  : "--"}
                              </div>
                            </div>
                          </div>
                        </>
                      </div>
                      <div className="mt-8">
                        <div className="">
                          <table className="w-full table-auto border-collapse border-2 border-secondary-700">
                            <thead className="">
                              <tr className="border-2 border-secondary-700 lg:p-2 print:p-1 font-serif">
                                <th className="border-2 border-secondary-700 lg:p-2 print:p-1 font-serif">
                                  Bill/Deposit No.
                                </th>
                                <th className="border-2 border-secondary-700 lg:p-2 print:p-1 font-serif">
                                  Deposit Date
                                </th>
                                <th className="border-2 border-secondary-700 lg:p-2 print:p-1 font-serif">
                                  Payment Mode
                                </th>
                                <th className="border-2 border-secondary-700 lg:p-2 print:p-1 font-serif">
                                  Credit
                                </th>
                                <th className="border-2 border-secondary-700 lg:p-2 print:p-1 font-serif">
                                  Debit
                                </th>
                                <th className="border-2 border-secondary-700 lg:p-2 print:p-1 print:p-1 font-serif">
                                  Balance
                                </th>
                                <th className="border-2 border-secondary-700 lg:p-2 print:p-1 font-serif">
                                  Deposit Type
                                </th>
                              </tr>
                            </thead>
                            <tbody className="">
                              {depositStatementPrintData?.map((item: any) => (
                                <>
                                  <tr>
                                    <td className="text-xs font-serif border-2 border-secondary-700 lg:p-2 print:p-1 lg:pr-8 print:pr-4">
                                      {item?.paymentInfo
                                        ? item?.paymentInfo?.map(
                                            (paymentDisplayId: any, idx: any) =>
                                              idx ===
                                              item?.paymentInfo?.length - 1
                                                ? paymentDisplayId?.paymentDisplayId
                                                : paymentDisplayId?.paymentDisplayId +
                                                  " , "
                                          )
                                        : "--"}
                                    </td>

                                    <td className="text-xs font-serif border-2 border-secondary-700 lg:p-2 print:p-1 lg:pr-8 print:pr-4">
                                      {item?.createdAt
                                        ? dateNew(item?.createdAt)
                                        : "--"}
                                    </td>
                                    <td className="text-xs font-serif border-2 border-secondary-700 lg:p-2 print:p-1 lg:pr-8 print:pr-4">
                                      {item?.paymentInfo?.[0]?.paymentMethod
                                        ? item?.paymentInfo?.map(
                                            (paymentmethod: any, idx: any) =>
                                              idx ===
                                              item?.paymentInfo?.length - 1
                                                ? paymentmethod?.paymentMethod==="medex_patientDeposit"?"Deposit":paymentmethod?.paymentMethod
                                                : paymentmethod?.paymentMethod==="medex_patientDeposit"?"Deposit":paymentmethod?.paymentMethod + " , "
                                          )
                                        : "--"}
                                    </td>
                                    <td className="text-xs font-serif border-2 border-secondary-700 lg:p-2 print:p-1 lg:pr-8 print:pr-4">
                                      {item?.transactionType === "credit"
                                        ? isFloat(item?.transactionAmount / 100) ? Number(item?.transactionAmount / 100).toFixed(2) : Number(item?.transactionAmount/100) + ".00"
                                        : "0.00"}
                                    </td>
                                    <td className="text-xs font-serif border-2 border-secondary-700 lg:p-2 print:p-1 lg:pr-8 print:pr-4">
                                      {item?.transactionType === "debit"
                                        ? isFloat(item?.transactionAmount / 100) ? Number(item?.transactionAmount/ 100).toFixed(2) : Number(item?.transactionAmount/100) + ".00"
                                        : "0.00"}
                                    </td>
                                    <td className="text-xs font-serif border-2 border-secondary-700 lg:p-2 print:p-1 lg:pr-8 print:pr-4">
                                      {item?.transactionType === "debit"
                                        ? isFloat((item?.patientDepsoitBalanceBefore) /
                                        100 -
                                      (item?.transactionAmount) / 100) ?  Number((item?.patientDepsoitBalanceBefore) /
                                            100 -
                                          (item?.transactionAmount) / 100).toFixed(2) : Number((item?.patientDepsoitBalanceBefore) /
                                          100 -
                                        (item?.transactionAmount) / 100) +
                                        ".00"
                                        : isFloat((item?.patientDepsoitBalanceBefore) /
                                        100 +
                                      (item?.transactionAmount) / 100) ? Number((item?.patientDepsoitBalanceBefore) /
                                      100 +
                                    (item?.transactionAmount) / 100).toFixed(2) : Number((item?.patientDepsoitBalanceBefore) /
                                            100 +
                                          (item?.transactionAmount) / 100) +
                                          ".00"}
                                    </td>
                                    <td className="text-xs uppercase font-serif border-2 border-secondary-700  print:p-1 lg:p-2 lg:pr-8 print:pr-4">
                                      {item?.transactionType
                                        ? item?.transactionType
                                        : "--"}
                                    </td>
                                  </tr>
                                </>
                              ))}
                            </tbody>
                            {/* <thead>
                            <tr>
                                <th className="col-span-2 lg:p-2 print:p-1 print:p-1 font-serif">
                                    
                                </th>
                                <th className="col-span-2 lg:p-2 print:p-1 print:p-1 font-serif">
                                    
                                </th>
                                <th className="col-span-2 lg:p-2 print:p-1 print:p-1 font-serif">
                                    Total
                                </th>
                                <th className="col-span-2 border-2 border-secondary-700 lg:p-2 print:p-1 print:p-1 font-serif">
                                    {isFloat(localTotalPaidAmount) ? localTotalPaidAmount : localTotalPaidAmount + "0.00"}
                                </th>
                                <th className="col-span-2 border-2 border-secondary-700 lg:p-2 print:p-1 print:p-1 font-serif">
                                {isFloat(localTotalPaidAmount) ? localTotalPaidAmount : localTotalPaidAmount + "0.00"}
                                </th>
                                <th className="col-span-2 border-2 border-secondary-700 lg:p-2 print:p-1 print:p-1 font-serif">
                                {depositStatementPrintData?.transactionType === "debit"
                                        ? depositStatementPrintData?.patientDepsoitBalanceBefore /
                                            100 -
                                            depositStatementPrintData?.transactionAmount / 100 +
                                          ".00"
                                        : depositStatementPrintData?.patientDepsoitBalanceBefore /
                                            100 +
                                            depositStatementPrintData?.transactionAmount / 100 +
                                          ".00"}
                                </th>
                            </tr>
                            </thead> */}
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th>
                  <div className="empty-footer">&nbsp;</div>
                </th>
              </tr>
            </tfoot>
          </table>
          <div className="footer1">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-[6rem] pb-2">
              <img className=" print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default DepositStatementPrint;
