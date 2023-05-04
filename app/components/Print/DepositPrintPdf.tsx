import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import patientDepositService from "../../services/patientDeposit.service";

const DepositPrintPdf = ({ download, creditNoteData,  open, paymentId,creditNoteID }: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup }: any = useRouter().query;

  const compareWithPaymentId = paymentId || paymentIdDup;

  console.log(compareWithPaymentId, "compareWithPaymentId");

  const [patientDepositData, setPatientDepositData ] = useState<any>({});
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  const patientDepsoitHistoryId = localStorage.getItem("patientDepsoitHistoryId");
  console.log(router.query.authToken, "router details in prints");
  const patientDepsoitHistoryID = router.query.patientDepsoitHistoryId;

  let localTotalPaidAmount = 0;

    const DepositHistoryPdfData = async () => {
      await patientDepositService
        .depositHistoryData(patientDepsoitHistoryId ? patientDepsoitHistoryId : patientDepsoitHistoryID)
        .then((response: any) => {
          console.log(response, "Patient Deposit");
          setPatientDepositData({ ...response?.data?.depositData });
        })
        .catch((err) => {
          console.log(err);
        });
    }

    const HeaderFun = async () => {
      if (preferencesList?.length > 0) {
        const scopesFromPreference = preferencesList?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS);
        console.log(scopesFromPreference, "scopesFromPreference")
        console.log(scopesFromPreference?.[0]?.preferenceInfo, " buttonss");
        let objSort = scopesFromPreference?.[0]?.preferenceInfo?.headerLogo; //?.sort((a: any, b: any) => a?.localeCompare(b))
        setHeadePref(objSort);
        console.log(objSort, `getScopes ? `)
      }
    };
  
    const FooterFun = async () => {
      console.log(preferencesList,'preferencesList')
      if (preferencesList?.length > 0) {
        const scopesFromPreference = preferencesList?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS);
        console.log(scopesFromPreference, "scopesFromPreference")
        console.log(scopesFromPreference?.[0]?.preferenceInfo?.footerLogo, " buttonss");
        let objSort = scopesFromPreference?.[0]?.preferenceInfo?.footerLogo; //?.sort((a: any, b: any) => a?.localeCompare(b))
        setFooterContentPref(objSort);
        console.log(objSort, `getScopes ? `)
      }
    };
  
    const PrintFun = () => {
      if(router.query.patientDepsoitHistoryId){
        window.print();
      }
    }

  useEffect(() => {
   
    DepositHistoryPdfData();
    HeaderFun();
    FooterFun(); 

    const myTimeout = setTimeout(PrintFun, 1500);
    
  }, [download, open, preferencesList]);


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
      // let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
      //   monthAge == -1 ? 11 : monthAge
      // }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      let age = `${yearAge} Y `;
      return age;
    }
  };

  if (patientDepositData?.payments) {
    localTotalPaidAmount = cashPdfData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  console.log(localTotalPaidAmount, "localTotalPaidAmount")

  function isFloat(n : any){
    return Number(n) === n && n % 1 !== 0;
}

  return (
    <>
      <div className="lg:p-4 bg-white">
        <div className="flex justify-between print:-pt-[0.375rem]">
          <img
            // className="h-20 print:h-[4rem]"
            src={headerPref?.preferenceInfo?.leftHeaderLogo}
          />
          {/* <img
            className="w-64 h-20 print:h-[4rem] print:w-[12rem]"
            src={headerPref?.preferenceInfo?.rightHeaderLogo}
          /> */}
        </div>
        <div className="border border-gray-900"></div>
        <div className="flex flex-col ">
          <div className="flex-col print:w-[0.125rem] print:h-[0.125rem]">
            <div className="  h-2 w-2  scale-50 print:-translate-x-4">
              <Barcode
                value={patientDepositData?.customerInfo?.appUserDisplayId}
              />
            </div>
            </div>          
          <div className=" text-center ml-8">
            <div className="font-black lg:text-xl print:text-[0.875rem] pt-8 underline underline-offset-8 decoration-4  font-serif">
             Invoice 
            </div>
          </div>
        </div>
        <div className="mt-6">
          <div className="flex justify-between">
            <>
              <div className="flex lg:gap-2 print:gap-1">
                <div className="">
                  <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">Name :</div>
                  <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                    Age/Gender<span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                  </div>
                  <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                    Contact No<span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                  </div>
                  <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">Address :</div>
                  <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                    Department<span className="font-serif lg:text-xs print:text-[.5rem]">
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
                     {
                      (patientDepositData?.customerInfo?.age)
                      ? patientDepositData?.customerInfo?.age + "Y"
                      : getAgeFromEpoch(
                        dateNew(patientDepositData?.customerInfo?.dobInEpoch)
                      )||  "--"}{" "}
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
                  {console.log(patientDepositData,"patientDepositData?.customerInfo?.")}
                  <div className="lg:text-xs print:text-[.65rem]  font-serif">
                    {" "}
                    {patientDepositData?.customerInfo?.address?.address
                      ? patientDepositData?.customerInfo?.address?.address
                      : "--"}
                  </div>
                  <div className="lg:text-xs print:text-[.65rem]  font-serif">
                    {"GENERAL"}
                    {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                  </div>
                </div>
              </div>
              <div className=" flex lg:gap-2 print:gap-1">
                <div>
                  <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                    Receipt No<span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                  </div>
                  <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                    Receipt Date<span className="font-serif lg:text-xs print:text-[.5rem]">
                        :
                      </span>
                  </div>
                  
                  <div className="font-serif  font-semibold lg:text-xs print:text-[.65rem]">UHID :</div>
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
            {/* ))} */}
          </div>
          <div className="flex justify-between  mt-8">
            <div className="">
            <div className="flex">
              <div className="lg:text-xs print:text-[.65rem] text-left font-serif text-gray-800 font-serif">
                Deposit Amount : 
              </div> 
              <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                Rs. {isFloat(patientDepositData?.paymentInfo?.[0]?.paymentAmount) ? ((patientDepositData?.paymentInfo?.[0]?.paymentAmount)/100).toFixed(2) : (patientDepositData?.paymentInfo?.[0]?.paymentAmount)/100 + ".00" || "0.00"}
              </div>
              </div>
              <div className="flex">
              <div className=" lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                Against Deposit No. :
              </div>
              <div className="lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
                {patientDepositData?.patientDepsoitHistoryId}
              </div>
              </div>
              <div className="flex">
              <div className=" lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                Payment Mode :
              </div>
              <div className="lg:text-xs print:text-[.65rem]  font-serif font-bold text-gray-600 ml-2">
              {patientDepositData?.paymentInfo?.[0]?.paymentMethod ? patientDepositData?.paymentInfo?.[0]?.paymentMethod : "--"}
              </div>
              </div>
              <div className="flex">
              <div className="lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                Net Amount received against this bill :
              </div>
              <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                {isFloat(patientDepositData?.patientDepsoitBalanceBefore + patientDepositData?.transactionAmount)
                  ? "Rs." + ((patientDepositData?.patientDepsoitBalanceBefore + patientDepositData?.transactionAmount)/100).toFixed(2)
                  : ((patientDepositData?.patientDepsoitBalanceBefore + patientDepositData?.transactionAmount)/100) + ".00" || "0.00"}
              </div>
              </div>
                        
              
            </div>
            
            
          </div>
          
          <div className="flex justify-between">
            <div className="print:w-[16rem]">
              <span className=" text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                Received with thanks:
              </span>
              <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                {inWords(Math.round((patientDepositData?.paymentInfo?.[0]?.paymentAmount)/100))}
              </span>
            </div>
            <div className="">
              <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                 Signature
              </span>
              <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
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
        <div className=" border-t-2 border-gray-800 mt-8">
          <div className="font-semibold text-sm text-gray-900 font-serif pt-4">
            {" "}
          </div>
        </div>
      </div>
    </>
  );
};
export default DepositPrintPdf;
