import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import styles from "../../styles/DownloadPopup.module.css";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import { MedexOrderType } from "../../models/MedexOrder";
import creditNoteService from "../../services/creditNote.service";
import depositservice from "../../services/deposit.service";
import { dobInEpochToAge } from "../../utilities/commons";

const RefundedReceiptPDF = ({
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

  const [invoiceData, setInvoiceData] = useState<any>({});
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [customerInfo, setCustomerInfo] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [creditNote, setCreditNote] = useState<any>();
  const [refundedAmountData, setRefundedAmountData] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const preferencesList = useAppSelector((state: any) => state?.preferences);
  const [depositIdData, setDepositIdData] = useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");
  const creditNoteIdDup = router.query.creditNoteId;
  const [userSignature, setUserSignature] = useState<any>();
  let localTotalPaidAmount = 0;


  const InvoicePdfData = async () => {
    await ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        setInvoiceData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        console.log(err);
      });
  };



  const RefundReceiptPdfData = async () => {
     await creditNoteService
      .getCreditNoteByCreditNoteId(
        creditNoteID ? creditNoteID : creditNoteIdDup,
        authToken
      )
      .then(async(response) => {
        setCreditNote(() => response?.data?.CreditNote);
        setDepositIdData(response?.data?.CreditNote?.depositId);
        setCustomerInfo(() => response?.data?.CreditNote?.customerInfo);
        setRefundedAmountData(response?.data?.CreditNote?.refundedInfo);
        let resourceId = response?.data?.CreditNote?.metaInfo?.updatedBy ? response?.data?.CreditNote?.metaInfo?.updatedBy : response?.data?.CreditNote?.metaInfo?.createdBy
        await iamService.getSignature(resourceId,authToken).then((res) => {
          setUserSignature({ ...res?.data?.resource })
        })
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const OrdersPdfData = async () => {
    if (orderId != null) {
      const data = await ordersService
        .getOrderByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        )
        .then((response: any) => {
          const paymentlist = response?.data?.order?.payments?.find(
            (paymentlist: any) => {
              return (
                paymentlist?.gatewayReferenceNo === compareWithPaymentId ||
                paymentlist?.gatewayReferenceNo === Number(compareWithPaymentId)
              );
            }
          );
          setPayment({ ...response?.data?.order, paymentlist });
          setCashPdfData(() => response?.data?.order);
          // alert(`${JSON.stringify(paymentlist)}-${paymentId}`);
          //sendWindowUrl()
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      const data = await depositservice
        .depositHistoryByDepositId(depositIdData)
        .then((res) => res.data?.depositData);
      setCashPdfData(data);
      setPayment(data[0]?.payments);
    }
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
    if (router.query.authToken) {
      window.print();
    }
  };

  let refundedAmounSUm = Number(
    refundedAmountData?.reduce(function (accumulator: any, item: any) {
      return Number(accumulator) + Number(item?.refundedAmount);
    }, 0)
  );
  useEffect(() => {
    InvoicePdfData();
    OrdersPdfData();
    RefundReceiptPdfData();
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

  function number2text(value : any) {
    var fraction = Math.round(frac(value)*100);
    var f_text  = "";

    if(fraction > 0) {
        f_text = "And "+convert_number(fraction)+" Paise";
    }

    return convert_number(value)+" Rupee "+f_text+" Only";
}

function frac(f : any) {
    return f % 1;
}

function convert_number(number : any)
{
    if ((number < 0) || (number > 999999999)) 
    { 
        return "NUMBER OUT OF RANGE!";
    }
    var Gn = Math.floor(number / 10000000);  /* Crore */ 
    number -= Gn * 10000000; 
    var kn = Math.floor(number / 100000);     /* lakhs */ 
    number -= kn * 100000; 
    var Hn = Math.floor(number / 1000);      /* thousand */ 
    number -= Hn * 1000; 
    var Dn = Math.floor(number / 100);       /* Tens (deca) */ 
    number = number % 100;               /* Ones */ 
    var tn= Math.floor(number / 10); 
    var one=Math.floor(number % 10); 
    var res = ""; 

    if (Gn>0) 
    { 
        res += (convert_number(Gn) + " Crore"); 
    } 
    if (kn>0) 
    { 
            res += (((res=="") ? "" : " ") + 
            convert_number(kn) + " Lakh"); 
    } 
    if (Hn>0) 
    { 
        res += (((res=="") ? "" : " ") +
            convert_number(Hn) + " Thousand"); 
    } 

    if (Dn) 
    { 
        res += (((res=="") ? "" : " ") + 
            convert_number(Dn) + " Hundred"); 
    } 


    var ones = Array("", "One", "Two", "Three", "Four", "Five", "Six","Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen","Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen","Nineteen"); 
var tens = Array("", "", "Twenty", "Thirty", "Fourty", "Fifty", "Sixty","Seventy", "Eighty", "Ninety"); 

    if (tn>0 || one>0) 
    { 
        if (!(res=="")) 
        { 
            res += " And "; 
        } 
        if (tn < 2) 
        { 
            res += ones[tn * 10 + one]; 
        } 
        else 
        { 

            res += tens[tn];
            if (one>0) 
            { 
                res += ("-" + ones[one]); 
            } 
        } 
    }

    if (res=="")
    { 
        res = "zero"; 
    } 
    return res;
}

  let date, month, year;

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  const getAgeFromEpoch = (dob: any) => {
    const dobTimestamp: any = new Date(dob * 1000); // Convert seconds to milliseconds
    const now: any = new Date();

    const diffMilliseconds = now - dobTimestamp;
    const years = diffMilliseconds / (365.25 * 24 * 60 * 60 * 1000); // Approximate year length including leap years
    const yearsInt = Math.floor(years);

    const remainingMonths = (years - yearsInt) * 12;
    const monthsInt = Math.floor(remainingMonths);

    const remainingDays = (remainingMonths - monthsInt) * (365.25 / 12);
    const daysInt = Math.floor(remainingDays);

    return `${yearsInt > 0 ? yearsInt + "Y" : ""} ${monthsInt > 0 ? monthsInt + "M" : ""} ${daysInt > 0 ? daysInt + "D" : ""}`.trim();
  };

  // Example usage
  const dobEpoch = 946684800; // January 1, 2000 (epoch timestamp in seconds)
  const age = getAgeFromEpoch(dobEpoch);




  if (cashPdfData?.payments) {
    localTotalPaidAmount = cashPdfData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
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
        <div className="pr-4 pl-4 bg-white">
          <div className="header1">
            <div className="flex print:h-[6rem] pt-[8px]">
              <img className="print:w-[49rem]" src={headerPref} />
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
      <div className="content">
        <div className="p-10 text-base">
          <table className="w-full border-collapse">
            <tr>
              <td className="p-2 w-1/5 align-top">Patient Name</td>
              <td className="p-2 w-3/5 align-top">:&nbsp{cardiologyData?.customerInfo?.fullName}</td>
              <td className="p-2 w-1/5 align-top">Age</td>
              <td className="p-2 w-3/5 align-top">:&nbsp{dobInEpochToAge(dateNew(cardiologyData?.customerInfo?.dobInEpoch))}</td>
            </tr>
            <tr>
              <td className="p-2 align-top">UHID</td>
              <td className="p-2 align-top">:&nbsp{cardiologyData?.customerInfo?.appUserDisplayId}</td>
              <td className="p-2 align-top">OP Visit No.</td>
              <td className="p-2 align-top">:&nbsp{cardiologyData?.orderInfo?.visitDisplayId}</td>
            </tr>
            <tr>
              <td className="p-2 align-top">Printed On</td>
              <td className="p-2 align-top">:&nbsp{moment(cardiologyData?.reportNotes?.[cardiologyData?.reportNotes?.length - 1]?.updatedAt * 1000).format("DD-MM-YYYY hh:mm A")}</td>
              <td className="p-2 align-top">Adm/Consult Doctor</td>
              <td className="p-2 align-top">:&nbsp{cardiologyData?.conductingDoctorInfo?.conductedByName ? cardiologyData?.conductingDoctorInfo?.conductedByName : "--"}</td>
            </tr>
            <tr>
              <td className="p-2 align-top">Department</td>
              <td className="p-2 align-top">:&nbsp{"Cardiology"}</td>
              <td className="p-2 align-top">Qualification</td>
              <td className="p-2 align-top">:&nbsp{getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--"}</td>
            </tr>
            <tr>
              <td className="p-2 align-top">Registration No.</td>
              <td className="p-2 align-top" colSpan="3">:&nbsp{getEmrResourceInfoFromEMR?.registrationId ? getEmrResourceInfoFromEMR?.registrationId : "--"}</td>
            </tr>
          </table>
        </div>
        <hr className="border-t">
        <div className="text-center p-1">
          {cardiologyData?.serviceType === "AHLL_CARDIOLOGY_CONSULTATION" ? (
            <h3>DEPARTMENT OF CARDIOLOGY</h3>
          ) : (
            <h3>DEPARTMENT OF RADIOLOGY</h3>
          )}
          <hr className="border-t">
          <h4>{cardiologyData?.testName ? cardiologyData?.testName : "--"}</h4>
          <hr className="border-t">
        </div>
        <div>
          <div>
            <div id="background">
              {cardiologyData?.status !== "report_signed_off" ? (
                <p id="bg-text"> Provisional Report</p>
              ) : null}
            </div>
            <div className="notes p-1">
              {objReportNotes?.[objReportNotes.length - 1]?.notes ? objReportNotes?.[objReportNotes.length - 1]?.notes : "No Reports Available"}
            </div>
            <p className="text-center">---End Of The Report---</p>
            <div className="p-1">
              {cardiologyData?.conductingDoctorInfo?.signUrl ? (
                <img className="urlImg" src={cardiologyData?.conductingDoctorInfo?.signUrl} alt="Doctor's Signature"/>
              ) : null}
              <p className="text-right">{cardiologyData?.conductingDoctorInfo?.conductedByName ? cardiologyData?.conductingDoctorInfo?.conductedByName : "--"}</p>
              <div style={{textAlign: "right"}}>
                {getEmrResourceInfoFromEMR?.qualification ? getEmrResourceInfoFromEMR?.qualification : "--"}
              </div>
              <div style={{textAlign: "right"}}>{"Cardiology"}</div>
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
            <div className="flex print:max-h-[6rem] pb-2">
              <img className="print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default RefundedReceiptPDF;

function isFloat(num: number) {
  return typeof num === "number" && !Number.isInteger(num)
}