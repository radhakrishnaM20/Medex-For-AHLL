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
    console.log(item, "ncjdcbcbbsu");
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
            <div className="  print:flex	print:-mt-[4.5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
              <Barcode
                value={customerInfo?.appUserDisplayId}
              />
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
                <div className="font-serif  font-semibold lg:text-xs print:text-[.65rem]">
                    UHID :
                  </div>
                  
                  <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                    Age/Gender
                    <span className="font-serif lg:text-xs print:text-[.5rem]">
                      :
                    </span>
                  </div>
                  <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                    Receipt No
                    <span className="font-serif lg:text-xs print:text-[.5rem]">
                      :
                    </span>
                  </div>
                  
                  {/* <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                    Address :
                  </div>
                  <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                    Department
                    <span className="font-serif lg:text-xs print:text-[.5rem]">
                      :
                    </span>
                  </div> */}
                </div>

                <div className="lg:ml-6">
                <div className="lg:text-xs print:text-[.65rem]  font-serif">
                    {customerInfo?.appUserDisplayId
                      ? customerInfo?.appUserDisplayId
                      : "--"}
                  </div>
                  
                  <div className="lg:text-xs print:text-[.65rem]  font-serif">
                    
                    {customerInfo?.age
                      ? customerInfo + "Y"
                      : getAgeFromEpoch(
                          dateNew(
                            customerInfo?.dobInEpoch
                          )
                        ) || "--"}{" "}
                    /{" "}
                    {customerInfo?.gender
                      ? customerInfo?.gender
                      : "--"}{" "}
                  </div>
                  <div className="lg:text-xs print:text-[.65rem]  font-serif">
                    {medexDepositData?.depositDisplayId
                      ? medexDepositData?.depositDisplayId
                      : "--"}
                  </div>
                  
                  {console.log(
                    customerInfo,
                    "customerInfo?.customerInfo?."
                  )}
                  {/* <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                    {" "}
                    {customerInfo?.customerInfo?.address?.address
                      ? customerInfo?.customerInfo?.address?.address
                      : customerInfo?.customerInfo?.address || "--"}
                  </div>
                  <div className="lg:text-xs print:text-[.65rem]  font-serif">
                    {"GENERAL"}
                  </div> */}
                </div>
              </div>
              <div className="pr-6 flex gap-2">
                <div>
                <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                    Name :
                  </div>
                  <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                    Contact No
                    <span className="font-serif lg:text-xs print:text-[.5rem]">
                      :
                    </span>
                  </div>
                  <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                    Deposit Date
                    <span className="font-serif lg:text-xs print:text-[.5rem]">
                      :
                    </span>
                  </div>

                  
                </div>

                <div className="lg:ml-6">
                <div className="lg:text-xs print:text-[.65rem] capitalize break-all font-serif">
                    {customerInfo?.fullName
                      ? customerInfo?.fullName
                      : "--"}
                  </div>
                  <div className="lg:text-xs print:text-[.65rem]  font-serif">
                    {customerInfo?.phone
                      ? customerInfo?.phone
                      : "--"}
                  </div>
                  <div className="lg:text-xs print:text-[.65rem]  font-serif">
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
                <div className="lg:text-xs print:text-[.65rem] text-left font-serif text-gray-800 font-serif">
                  Received Amount :
                </div>
                <div className="lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                ₹{isFloat(Number(localTotalPaidAmount)) ? Number(localTotalPaidAmount).toFixed(2) : Number(localTotalPaidAmount) + ".00" }
                </div>
              </div>
              <div className="flex">
                <div className=" lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                 Against :
                </div>
                <div className="lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                {customerInfo?.appUserDisplayId
                      ? customerInfo?.appUserDisplayId
                      : "--"}
                </div>
              </div>
              <div className="flex">
                <div className=" lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                 Mode of Payment :
                </div>
                <div className="lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                  {depositData?.map(
                    (paymentmethod: any, idx: any) =>
                      idx === depositData?.length - 1
                        ? paymentmethod?.paymentMethod==="medex_patientDeposit"?"Deposit":paymentmethod?.paymentMethod
                        : paymentmethod?.paymentMethod==="medex_patientDeposit"?"Deposit" + " ":paymentmethod?.paymentMethod + " , "
                  )}
                </div>
              </div>
              <div className="flex">
                <div className="lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                  Net Amount received against this Diposit :
                </div>
                <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                ₹{isFloat(Number(medexDepositData?.totalAmount)) ? Number(medexDepositData?.totalAmount).toFixed(2) : Number(medexDepositData?.totalAmount) + ".00"}
                </div>
              </div>
              <div className="flex">
                <div className="lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                  Deposit for :
                </div>
                <div className="lg:text-xs print:text-[.65rem] print:w-72 font-bold font-serif text-gray-600 ml-2">
                  {medexDepositData?.skus?.map((item: any) => (item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--") )}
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
                  {"Deposit"}
                </div>
              </div>
            </div>
            
          </div>
          <div className="flex justify-end">
              <div className="">
                <div className="lg:text-xs  print:text-[.65rem] text-right font-serif  text-gray-800 font-serif">
                  Deposit Payee Name
                </div>
              </div>
              <div className="">
                <div className="lg:text-xs  print:text-[.65rem] font-serif  text-gray-800 font-serif">
                  :
                </div>
              </div>
              <div className="">
                <div className="lg:text-xs  print:text-[.65rem] font-serif text-gray-600 ml-2">
                {medexDepositData?.metaInfo?.user_metadata?.fullName}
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
                    localTotalPaidAmount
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
                {medexDepositData?.metaInfo?.user_metadata?.fullName
                  ? medexDepositData?.metaInfo?.user_metadata?.fullName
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
export default DepositCheckoutPrint;
