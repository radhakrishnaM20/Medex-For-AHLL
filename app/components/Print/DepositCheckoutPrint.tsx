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
  console.log(router.query.authToken, "router details in prints");

  const preferencesList = useAppSelector((state: any) => state?.preferences);
  let storePayments: any = [];

  const depositCheckoutPrintFun = async () => {
    await depositservice
      .getDepositHistoryByUhid(depositId ? depositId : depositID)
      .then((response: any) => {
        console.log(response, "deposit data1");

        response?.data?.depositData.forEach((res: any) => {
          if (res?.transactionType === "credit") {
            storePayments = storePayments?.concat(res?.payments);
            setDepositData(storePayments);
            console.log(storePayments, "storePayments");
          }
        });

        setCustomerInfo(response?.data?.depositData?.[0]?.customerInfo);
        // setDepositCompleteData(response?.data?.depositData?.[0]);
        response?.data?.depositData?.map((item: any) => {
          console.log(response?.data?.depositData, "thisdepositedata");
          if (item?.transactionType === "credit") {
            setDepositCompleteData(item);
          }
        });
        //setDepositData({ ...response?.data?.depositData[0]});
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const medexDeposit = async () => {
    await depositservice
      .getDepositsByDepositId(depositId ? depositId : depositID)
      .then((res: any) => {
        console.log(res?.data?.depositData, "medexdepositresponse");
        setMedexDepositData(res?.data?.depositData);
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
    medexDeposit();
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

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    console.log(item, "ncjdcbcbbsu");
    return item;
  };

  return (
    // <>
    //   <style jsx>
    //     {`@media print{
    // @page{
    //     margin: 0;
    //     size: A5 landscape;
    // }`}
    //   </style>
    //   <div id="data">
    //     <div className="pr-4 pl-4 bg-white ">
    //       <div className="header1">
    //         <div className="flex print:h-[6rem] print:w-[49rem] pt-[8px]">
    //           <img src={headerPref} />
    //         </div>
    //         <div className="border border-gray-900"></div>
    //       </div>
    //       <table className="w-full">
    //         <thead>
    //           <tr>
    //             <td>
    //               <div className="empty-header">&nbsp;</div>
    //             </td>
    //           </tr>
    //         </thead>
    //         <tbody>
    //           <tr>
    //             <td>
    //               <div className="">
    //                 <div className="flex flex-col ">
    //                   <div className="flex-col">
    //                     <div className="   print:flex	print:-mt-[5rem] print:-mb-[18rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
    //                       <Barcode
    //                       value={customerInfo?.appUserDisplayId}
    //                       />
    //                     </div>
    //                   </div>
    //                   <div className=" text-center ml-6">
    //                     <div className="font-black lg:text-xl print:text-sm lg:pt-8 print:pt-8 font-serif">
    //                       Deposit Payments
    //                     </div>
    //                   </div>
    //                 </div>
    //                 <div className="mt-6">
    //                   <div className="flex justify-between">
    //                     <>
    //                       <div className="flex lg:gap-4 print:gap-2">
    //                         <div className="">
    //                           <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
    //                             Name
    //                           </div>
    //                           <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
    //                             Age/Gender
    //                           </div>
    //                           <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
    //                             Contact No.
    //                           </div>
    //                           <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
    //                             Address
    //                           </div>
    //                         </div>
    //                         <div>
    //                           <div className="font-serif lg:text-xs print:text-[.65rem]">
    //                             :
    //                           </div>
    //                           <div className="font-serif lg:text-xs print:text-[.65rem]">
    //                             :
    //                           </div>
    //                           <div className="font-serif lg:text-xs print:text-[.65rem]">
    //                             :
    //                           </div>
    //                           <div className="font-serif lg:text-xs print:text-[.65rem]">
    //                             :
    //                           </div>
    //                         </div>
    //                         <div>
    //                           <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
    //                             {customerInfo?.fullName
    //                               ? customerInfo?.fullName
    //                               : "--"}
    //                           </div>
    //                           <div className="lg:text-xs print:text-[.65rem] font-serif">
    //                             {getAgeFromEpoch(
    //                               dateNew(customerInfo?.dobInEpoch)
    //                             )
    //                               ? getAgeFromEpoch(
    //                                   dateNew(customerInfo?.dobInEpoch)
    //                                 )
    //                               : "--"}{" "}
    //                             /{" "}
    //                             {customerInfo?.gender
    //                               ? customerInfo?.gender
    //                               : "--"}{" "}
    //                           </div>
    //                           <div className="lg:text-xs print:text-[.65rem] font-serif">
    //                             {customerInfo?.phone
    //                               ? customerInfo?.phone
    //                               : "--"}
    //                           </div>
    //                           <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
    //                             {" "}
    //                             {customerInfo?.address
    //                               ? customerInfo?.address
    //                               : "--"}
    //                           </div>
    //                         </div>
    //                       </div>
    //                       <div className=" flex pr-6 lg:gap-4 print:gap-2">
    //                         <div>
    //                           <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
    //                             Deposit Id
    //                           </div>
    //                           <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
    //                             Registered Date
    //                           </div>
    //                           <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
    //                             UHID
    //                           </div>
    //                           {/* <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
    //                 Receipt Date
    //               </div> */}
    //                         </div>
    //                         <div>
    //                           <div className="font-serif lg:text-xs print:text-[.65rem]">
    //                             :
    //                           </div>
    //                           <div className="font-serif lg:text-xs print:text-[.65rem]">
    //                             :
    //                           </div>
    //                           <div className="font-serif lg:text-xs print:text-[.65rem]">
    //                             :
    //                           </div>
    //                         </div>
    //                         <div>
    //                           <div className="lg:text-xs print:text-[.65rem] font-serif">
    //                             {depositCompleteData?.depositDisplayId
    //                               ? depositCompleteData?.depositDisplayId
    //                               : "--"}
    //                           </div>
    //                           <div className="lg:text-xs print:text-[.65rem] font-serif">
    //                             {dateNew(depositCompleteData?.createdAt)
    //                               ? dateNew(depositCompleteData?.createdAt)
    //                               : "--"}
    //                           </div>
    //                           <div className="lg:text-xs print:text-[.65rem] font-serif">
    //                             {customerInfo?.appUserDisplayId
    //                               ? customerInfo?.appUserDisplayId
    //                               : "--"}
    //                           </div>
    //                         </div>
    //                       </div>
    //                     </>
    //                   </div>
    //                   <div>
    //                     <table className="w-full  mt-4">
    //                       <thead className="border-t-2 border-b-2 border-gray-800">
    //                         <tr>
    //                           <th className="font-serif text-right font-semibold lg:text-xs print:text-[.65rem]">
    //                             #
    //                           </th>
    //                           <th className="font-semibold text-right lg:text-xs print:text-[.65rem] font-serif">
    //                             Payment Date
    //                           </th>
    //                           <th className="font-semibold text-right lg:text-xs print:text-[.65rem] font-serif">
    //                             Receipt No.
    //                           </th>
    //                           <th className="font-semibold text-right lg:text-xs print:text-[.65rem] font-serif">
    //                             Payment Mode
    //                           </th>
    //                           <th className="text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
    //                             Paid Amount
    //                           </th>
    //                         </tr>
    //                       </thead>
    //                       <tbody>
    //                         {depositData?.map((data: any, idx: any) => (
    //                           <tr key={idx}>
    //                             <td
    //                               className={
    //                                 router.query.authToken
    //                                   ? classNameForPrint
    //                                   : classNameForDownload
    //                               }
    //                             >
    //                               {idx + 1}
    //                             </td>

    //                             <td
    //                               className={
    //                                 router.query.authToken
    //                                   ? classNameForPrint
    //                                   : classNameForDownload
    //                               }
    //                             >
    //                               {dateNew(data?.paymentDate)
    //                                 ? moment
    //                                     .unix(data?.paymentDate)
    //                                     .format(" MMM Do, YYYY, h:mm A")
    //                                 : "--"}
    //                             </td>

    //                             <td
    //                               className={
    //                                 router.query.authToken
    //                                   ? classNameForPrint
    //                                   : classNameForDownload
    //                               }
    //                             >
    //                               {data?.paymentDisplayId
    //                                 ? data?.paymentDisplayId
    //                                 : "--"}
    //                             </td>

    //                             <td
    //                               className={
    //                                 router.query.authToken
    //                                   ? classNameForPrint
    //                                   : classNameForDownload
    //                               }
    //                             >
    //                               {data?.paymentMethod
    //                                 ? data?.paymentMethod ===
    //                                   "medex_patientDeposit"
    //                                   ? "Deposit"
    //                                   : data?.paymentMethod
    //                                 : "--"}
    //                             </td>

    //                             <td
    //                               className={
    //                                 router.query.authToken
    //                                   ? classNameForPrint
    //                                   : classNameForDownload
    //                               }
    //                             >
    //                               {isFloat(data?.paymentAmount / 100)
    //                                 ? Math.floor(data?.paymentAmount / 100)
    //                                 : data?.paymentAmount / 100 + ".00" ||
    //                                   "0.00"}
    //                             </td>
    //                           </tr>
    //                         ))}
    //                       </tbody>
    //                     </table>
    //                   </div>
    //                   <div className="flex justify-end break-inside-avoid">
    //                     <div className="flex"></div>
    //                     <div className="flex lg:mt-4 print:pt-2 ml-4 mr-4">
    //                       <div className=" ml-4">
    //                         <div className="lg:text-xs print:text-[.65rem] text-left font-serif font-bold  text-gray-800 font-serif">
    //                           Total Deposit Amount
    //                         </div>
    //                         <div className="lg:text-xs print:text-[.65rem] text-left font-serif font-bold  text-gray-800 font-serif">
    //                           Total Amount Paid
    //                         </div>
    //                         <div className="lg:text-xs print:text-[.65rem] lg:pt-6 print:pt-3 text-right font-serif font-bold  text-gray-800 font-serif">
    //                           Towards
    //                         </div>
    //                       </div>
    //                       <div className="ml-2">
    //                         <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
    //                           :
    //                         </div>
    //                         <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
    //                           :
    //                         </div>
    //                         <div className="lg:text-xs print:text-[.65rem] lg:pt-6 print:pt-3 font-serif font-bold  text-gray-800 font-serif">
    //                           :
    //                         </div>
    //                       </div>
    //                       <div className="">
    //                         <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
    //                           {isFloat(depositCompleteData?.depositBalanceAfter)
    //                             ? depositCompleteData?.depositBalanceAfter
    //                             : depositCompleteData?.depositBalanceAfter +
    //                                 ".00" || "0.00"}
    //                         </div>
    //                         <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
    //                           {isFloat(localTotalPaidAmount)
    //                             ? Math.floor(localTotalPaidAmount)
    //                             : localTotalPaidAmount + ".00" || "0.00"}
    //                         </div>
    //                         <div className="lg:text-xs print:text-[.65rem] lg:pt-6 print:pt-3 font-serif text-gray-600 ml-4">
    //                           Deposit
    //                         </div>
    //                       </div>
    //                     </div>
    //                   </div>
    //                   {/* <div className="flex justify-end">
    //                   <div className="">
    //                     <div className="lg:text-xs print:text-[.65rem] text-right font-serif font-bold  text-gray-800 font-serif">
    //                       Towards
    //                     </div>
    //                   </div>
    //                   <div className="ml-2">
    //                     <div className="lg:text-xs print:text-[.65rem] font-serif font-bold  text-gray-800 font-serif">
    //                       :
    //                     </div>
    //                   </div>
    //                   <div className="">
    //                     <div className="lg:text-xs print:text-[.65rem] font-serif text-gray-600 ml-4">
    //                       Deposit
    //                     </div>
    //                   </div>
    //                 </div> */}
    //                   <div className="flex justify-between lg:mt-4 break-inside-avoid">
    //                     <div>
    //                       <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.65rem]">
    //                         Received With Thanks:
    //                       </span>
    //                       <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
    //                         {inWords(localTotalPaidAmount)}
    //                       </span>
    //                     </div>
    //                     <div className="">
    //                       <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.65rem]">
    //                         Authorized Signature
    //                       </span>
    //                       <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
    //                         (
    //                         {depositCompleteData?.metaInfo?.user_metadata
    //                           ?.fullName
    //                           ? depositCompleteData?.metaInfo?.user_metadata
    //                               ?.fullName
    //                           : "--"}
    //                         )
    //                       </span>
    //                     </div>
    //                   </div>
    //                 </div>
    //               </div>
    //             </td>
    //           </tr>
    //         </tbody>
    //         <tfoot>
    //           <tr>
    //             <td>
    //               <div className="empty-footer">&nbsp;</div>
    //             </td>
    //           </tr>
    //         </tfoot>
    //       </table>
    //       <div className="footer1">
    //         <div className="border border-gray-900"></div>
    //         <div className="flex print:max-h-[6rem] pb-2 print:w-[49rem]">
    //           <img src={footerContentPref} />
    //         </div>
    //       </div>
    //     </div>
    //   </div>
    // </>
    <>
      <style jsx>
        {`@media print{
    @page{ 
        margin: 0;
        size: A5 landscape;
    }`}
      </style>
      <div id="data">
        <div className="pr-4 pl-4 bg-white">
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
                    <div className="flex flex-col">
                      <div className="flex-col">
                        <div className=" print:flex	print:-mt-[4.5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            // value="0987654321"
                            value={
                              medexDepositData?.customerInfo?.appUserDisplayId
                            }
                            //height={100}
                          />
                        </div>
                      </div>
                      <div className="flex-col text-center ml-8">
                        <div className="font-black lg:text-xl  print:text-[0.875rem] lg:pt-8 print:pt-8 font-serif">
                          Deposit Invoice
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between">
                        <div className="flex gap-2">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.65rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Contact No.
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.65rem]">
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
                            <div className="lg:text-xs print:text-[.65rem] break-words capitalize font-serif">
                              {medexDepositData?.customerInfo?.fullName
                                ? medexDepositData?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem]  font-serif">
                              {getAgeFromEpoch(
                                dateNew(
                                  medexDepositData?.customerInfo?.dobInEpoch
                                )
                              )
                                ? getAgeFromEpoch(
                                    dateNew(
                                      medexDepositData?.customerInfo?.dobInEpoch
                                    )
                                  )
                                : "0"}{" "}
                              /{" "}
                              {medexDepositData?.customerInfo?.gender
                                ? medexDepositData?.customerInfo?.gender
                                : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {medexDepositData?.customerInfo?.phone
                                ? medexDepositData?.customerInfo?.phone
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                              {" "}
                              {medexDepositData?.customerInfo?.address
                                ? medexDepositData?.customerInfo?.address
                                : "--"}
                            </div>

                            
                          </div>
                        </div>
                        <div className="pr-6 flex gap-2">
                          <div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Deposit Id
                            </div>
                            <div className="font-semibold break-after-column lg:text-xs print:text-[.65rem] font-serif">
                              Bill/Reg Date
                            </div>
                            <div className="font-serif break-all font-semibold lg:text-xs print:text-[.65rem]">
                              UHID
                            </div>
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif  lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {medexDepositData?.depositDisplayId
                                ? medexDepositData?.depositDisplayId
                                : "--"}
                            </div>
                            {console.log(
                              medexDepositData?.createdAt,
                              "medexDepositData?.createdAt"
                            )}
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {dateNew(medexDepositData?.createdAt)}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem]  font-serif">
                              {medexDepositData?.customerInfo?.appUserDisplayId
                                ? medexDepositData?.customerInfo
                                    ?.appUserDisplayId
                                : "--"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <table className="w-full ">
                          <thead className=" border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-serif font-semibold lg:text-xs print:text-[.65rem] pt-1 pb-1 lg:text-xs print:text-[.65rem]">
                                #
                              </th>
                              <th className=" font-semibold pl-1  break-words text-center lg:text-xs print:text-[.65rem] font-serif">
                                Department
                              </th>
                              <th className=" break-words pl-1 text-center font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Description of Service
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.65rem] font-serif">
                                SAC Code
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.65rem] font-serif">
                                Qty
                              </th>
                              <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Rate
                              </th>
                              <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Gross Value
                              </th>

                              <th className=" text-right pl-3 font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Tax
                              </th>
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {medexDepositData?.skus?.map(
                              (item: any, index: number) => (
                                <tr key={index}>
                                  <td className=" lg:text-xs print:text-[.65rem] font-serif text-center">
                                    {index + 1}
                                  </td>
                                  <td className="pl-1  lg:text-xs print:text-[.65rem] break-words text-center font-serif">
                                    {item?.chargeHeadInfo?.chargeHeadName
                                      ? item?.chargeHeadInfo?.chargeHeadName
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.65rem] break-words  text-center font-serif">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.65rem] break-words text-center font-serif">
                                    {item?.group?.sacNumber
                                      ? item?.group?.sacNumber
                                      : "--"}
                                  </td>
                                  <td className="pl-1 text-center lg:text-xs print:text-[.65rem] font-serif">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>

                                  <td className="pl-1 text-right  lg:text-xs print:text-[.65rem] font-serif">
                                    {" "}
                                    {isFloat(item?.unitPrice)
                                      ? Number(item?.unitPrice).toFixed(2)
                                      : Number(item?.unitPrice) + ".00" ||
                                        "0.00"}
                                  </td>
                                  {
                                    <td className="pl-1  text-right lg:text-xs print:text-[.65rem] font-serif">
                                      {isFloat(
                                        item?.unitPrice * item?.quantity -
                                          (item?.priceAfterDiscount
                                            ? item?.price -
                                              item?.priceAfterDiscount
                                            : item?.price - item?.price)
                                      )
                                        ? Number(
                                            item?.unitPrice * item?.quantity -
                                              (item?.priceAfterDiscount
                                                ? item?.price -
                                                  item?.priceAfterDiscount
                                                : item?.price - item?.price)
                                          ).toFixed(2)
                                        : item?.unitPrice * item?.quantity -
                                            (item?.priceAfterDiscount
                                              ? item?.price -
                                                item?.priceAfterDiscount
                                              : item?.price - item?.price) +
                                            ".00" || "0.00"}
                                    </td>
                                  }

                                  <td className="pl-1 text-right lg:text-xs print:text-[.65rem] font-serif">
                                    {isFloat(
                                      item?.taxAfterDiscount
                                        ? item?.taxAfterDiscount
                                        : item?.taxAmount
                                    )
                                      ? Number(
                                          item?.taxAfterDiscount
                                            ? item?.taxAfterDiscount
                                            : item?.taxAmount
                                        ).toFixed(2)
                                      : Number(
                                          item?.taxAfterDiscount
                                            ? item?.taxAfterDiscount
                                            : item?.taxAmount
                                        ) + ".00" || "0.00"}
                                  </td>
                                  
                                  <td className="pl-1  lg:text-xs print:text-[.65rem] font-serif text-right">
                                    {isFloat(
                                      Number(
                                        item?.totalAfterDiscount > 0
                                          ? item?.totalAfterDiscount
                                          : item?.netValue
                                      )
                                    )
                                      ? Number(
                                          item?.totalAfterDiscount > 0
                                            ? item?.totalAfterDiscount
                                            : item?.netValue
                                        ).toFixed(2)
                                      : Number(
                                          item?.totalAfterDiscount > 0
                                            ? item?.totalAfterDiscount
                                            : item?.netValue
                                        ) + ".00" || "0.00"}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex justify-between pt-4 break-inside-avoid mt-2 ">
                        <div>
                          <div className="flex">
                            {depositData?.length ? (
                              <>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem] font-serif border-b-2 pr-4 border-gray-800">
                                  Payments
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem] font-serif border-b-2 ml-3 lg:pr-10 print:pr-10 border-gray-800">
                                  Payment Date
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem] font-serif border-b-2 ml-3 lg:pr-16 print:pr-16 border-gray-800">
                                  Receipt No
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem] font-serif border-b-2 lg:pr-16 print:pr-14 ml-4 border-gray-800">
                                  Mode
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.65rem] font-serif border-b-2 ml-2 pr-6 border-gray-800">
                                  Amount
                                </div>
                              </>
                            ) : null}
                          </div>
                          {console.log(depositData, "thisdepositeData")}
                          {depositData?.length ? (
                            <>
                              <div className=" lg:text-xs print:text-[.65rem] font-serif font-semibold text-left">
                                Settlement
                              </div>
                              {depositData?.map(
                                (data: any, idx: any) => (
                                  <div key={idx} className="flex mt-2">
                                    <div className=" lg:pl-3 print:pl-3 lg:w-16 print:w-14 lg:text-xs print:text-[.65rem] font-serif text-left">
                                      {idx +1}
                                    </div>
                                    <div className=" lg:pl-4 print:pl-6 lg:w-32 print:w-28 lg:text-xs print:text-[.65rem] font-serif text-left">
                                      {dateNew(data?.paymentDate)
                                        ? dateNew(data?.paymentDate)
                                        : "-"}
                                    </div>
                                    <div className="lg:pl-4 print:pl-6 lg:w-40 print:w-40 lg:text-xs print:text-[.65rem] font-serif text-left">
                                      {data?.paymentDisplayId
                                        ? data?.paymentDisplayId
                                        : "--"}
                                    </div>
                                    <div className="lg:w-20 print:w-16 lg:text-xs print:text-[.65rem] break-words font-serif text-left">
                                      {data?.paymentMethod ===
                                      "medex_patientDeposit"
                                        ? "Deposit"
                                        : data?.paymentMethod || "--"}
                                    </div>
                                    <div className="pl-2 w-16 justify-end lg:text-xs print:text-[.65rem] font-serif text-right">
                                      {isFloat(data?.paymentAmount / 100)
                                        ? Number(
                                            data?.paymentAmount / 100
                                          ).toFixed(2)
                                        : data?.paymentAmount / 100 + ".00" ||
                                          "0.00"}
                                    </div>
                                  </div>
                                )
                              )}
                            </>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex justify-between mt-2 break-inside-avoid">
                        <div className="lg:text-xs print:text-[.65rem] font-serif">
                          <span className="font-semibold lg:text-xs print:text-[.65rem] text-gray-800 font-serif">
                            Received With Thanks:
                          </span>
                          {medexDepositData?.totalAmount ===
                          medexDepositData?.totalAmount -
                            localTotalPaidAmount ? (
                            <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                              Zero Rupees Only
                            </span>
                          ) : (
                            <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                              {inWords(Math.round(localTotalPaidAmount))}
                            </span>
                          )}
                        </div>
                        <div className="lg:text-xs print:text-[.65rem] font-serif">
                          <span className="font-semibold lg:text-xs print:text-[.65rem] text-gray-800 font-serif">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                            (
                            {medexDepositData?.metaInfo?.user_metadata?.fullName
                              ? medexDepositData?.metaInfo?.user_metadata?.fullName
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
