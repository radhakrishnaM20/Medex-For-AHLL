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
        // console.log(err);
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
        // console.log(err);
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
        .then(async(response: any) => {
          await HeaderFun(response?.data?.order?.facilityInfo?.facilityId);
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
          // console.log(err);
        });
    } else {
      const data = await depositservice
        .depositHistoryByDepositId(depositIdData)
        .then((res) => res.data?.depositData);
        await HeaderFun(data[0]?.facilityInfo?.facilityId);
      setCashPdfData(data);
      setPayment(data[0]?.payments);
    }
  };

  const HeaderFun = async (facilityId:any) => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,authToken,facilityId
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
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
    // HeaderFun();
    // FooterFun();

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
                  <div>
                    <div className="flex flex-col ">
                      <div className="flex-col">
                        <div className="  print:flex	print:-mt-[4.5rem] print:-mb-[16rem] print:-ml-[3.5rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            value={cashPdfData?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>
                      <div className=" text-center ml-8">
                        <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-6 underline underline-offset-8 decoration-4  font-serif">
                          { creditNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credited Receipt" : 'Refunded Receipt'}
                        </div>
                      </div>
                    </div>
                    <div className="mt-6">
                      <div className="flex justify-between">
                        <>
                          <div className="flex lg:gap-2 print:gap-1">
                            <div className="">
                              <div className="font-semibold lg:text-xs print:text-[.65rem]  font-serif">
                                Name
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                Age/Gender
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>
                              <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                                Contact No
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>
                              <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                                Address
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>
                              {creditNote?.patientDepositId ? null : (
                              <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Referred by
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>)}
                              <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                                Department
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>

                              <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                                Sponsor
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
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
                                {(customerInfo?.dobInEpoch)
                                  ? getAgeFromEpoch(customerInfo?.dobInEpoch)
                                  : "--"}{" "}
                                /{" "}
                                {customerInfo?.gender
                                  ? customerInfo?.gender
                                  : "--"}{" "}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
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
                              {creditNote?.patientDepositId ? null : (
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {" "}
                                {creditNote?.referralInfo?.referralName
                                  ? creditNote?.referralInfo?.referralName
                                  : "--"}
                              </div>)}

                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                { creditNote?.orderType === "pharmacy" ? "PHARMACY" : "GENERAL"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {creditNote?.employerInfo?.employerName
                                  ? creditNote?.employerInfo?.employerName
                                  : "--"}
                              </div>
                            </div>
                          </div>
                          <div className=" flex pr-6 lg:gap-2 print:gap-1">
                            <div>
                              <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                                CreditNote Id
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>

                              <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                                Bill No
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>

                              <div className="font-serif  font-semibold lg:text-xs print:text-[.65rem]">
                                UHID
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>
                              {creditNote?.patientDepositId || creditNote?.orderType === "pharmacy" ? null : (
                                <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                                  Visit ID
                                  <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                    :
                                  </span>
                                </div>
                              )}
                              <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                                Center
                                <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                  :
                                </span>
                              </div>
                              {cashPdfData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-semibold  lg:text-xs print:text-[.65rem] font-serif">
                                  Emp No/Auth Code
                                  <span className="font-serif lg:lg:text-xs print:text-[.65rem] print:text-[.5rem]">
                                    :
                                  </span>
                                </div>
                              ) : null}
                            </div>

                            <div className="lg:ml-6">
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {creditNote?.creditNoteDisplayId
                                  ? creditNote?.creditNoteDisplayId
                                  : "--"}
                              </div>

                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {creditNote?.refBillId
                                  ? creditNote?.refBillId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {customerInfo?.appUserDisplayId
                                  ? customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>

                              { !(creditNote?.orderType === "pharmacy") && <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {creditNote?.visitId
                                  ? creditNote?.visitId
                                  : creditNote?.visitDisplayId}
                              </div>}

                              <div className="lg:text-xs print:text-[.65rem]  font-serif">
                                {creditNote?.facilityInfo?.facilityName
                                  ? creditNote?.facilityInfo?.facilityName
                                  : "--"}
                              </div>
                            </div>
                          </div>
                        </>
                      </div>
                      <div className="flex justify-between">
                        <table className="w-full mt-2">
                          <thead className=" border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="text-center font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                #
                              </th>
                              <th className=" text-center break-words font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                {creditNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credited" : "Refunded"} Mode
                              </th>
                              <th className="text-center font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                {creditNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credited" : "Refunded"} Amount
                              </th>

                              <th className="text-center font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                {creditNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credit" : "Refund"} Transaction ID
                              </th>
                              <th className="text-center font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                {creditNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credit" : "Refund"} Transaction Date
                              </th>
                              <th className="text-center font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                { creditNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credit" : "Refund" } Remarks
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {refundedAmountData?.map(
                              (item: any, index: number) => (
                                //item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)
                                <tr key={index}>
                                  <td className="text-center font-serif lg:pt-2 print:pt-1 lg:text-xs print:text-[.65rem]">
                                    {index + 1}
                                  </td>
                                  <td className="text-center w-40 break-words lg:pt-2 print:pt-1 font-serif  lg:text-xs print:text-[.65rem]">
                                    {item?.refundedMode
                                      ? (item?.refundedMode === "medex_patientDeposit" ? "Deposit":item?.refundedMode )
                                      : "--"}
                                  </td>
                                  <td className="text-center font-serif lg:pt-2 print:pt-1 lg:text-xs print:text-[.65rem]">                               
                                    {isFloat(item?.refundedAmount)
                                      ? Number(item?.refundedAmount).toFixed(2)
                                      : item?.refundedAmount + '.00'}
                                  </td>
                                  <td className="text-center ml-5 font-serif lg:pt-2 print:pt-1 lg:text-xs print:text-[.65rem]">
                                    {item?.transactionReferenceNo
                                      ? item?.transactionReferenceNo
                                      : "--"}
                                  </td>
                                  <td className="text-center font-serif lg:pt-2 print:pt-1 lg:text-xs print:text-[.65rem]">
                                    {item?.transactionDate
                                      ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(
                                        item?.transactionDate
                                      )
                                        ? new Date(item?.transactionDate).toLocaleString()
                                        : new Date(
                                          item?.transactionDate * 1000
                                        ).toLocaleString()
                                      : "--"}
                                  </td>

                                  <td className="text-center font-serif lg:pt-2 print:pt-1 lg:text-xs print:text-[.65rem]">
                                    {item?.refundedRemarks
                                      ? item?.refundedRemarks
                                      : "--"}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex justify-between  lg:mt-8 print:pt-4">
                        <div className="">
                          <div className="flex">
                            <div className="lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                              Creditable Amount :
                            </div>
                            <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                            {`₹ ${isFloat(Number(creditNote?.creditAmount))
                                ? Number(creditNote?.creditAmount).toFixed(2)
                                : creditNote?.creditAmount + '.00'}`}
                             
                              {/* {`₹ ${isFloat(creditNote?.creditAmount)
                                ? Number(creditNote?.creditAmount).toFixed(2)
                                : (creditNote?.creditAmount?.toString().endsWith('.00') ? creditNote?.creditAmount : creditNote?.creditAmount + '.00')}`} */}
                            </div>
                          </div>
                          <div className="flex">
                            <div className="lg:text-xs print:text-[.65rem] text-left font-serif   text-gray-800 font-serif">
                              Credited Amount :
                            </div>
                            <div className="lg:text-xs print:text-[.65rem]  font-bold font-serif text-gray-600 ml-2">
                              {`₹ ${isFloat(refundedAmounSUm)
                                ? Number(refundedAmounSUm).toFixed(2)
                                : refundedAmounSUm + '.00'}`}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <div className="">
                          <span className=" text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                            Credited Amount in Rupees:
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                            {number2text(Number(refundedAmounSUm))}
                          </span>
                        </div>
                        <div className="">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.65rem]">
                            Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                            (
                              {userSignature?.user_metadata?.fullName
                                ? userSignature?.user_metadata?.fullName
                                : "--"}
                            {/* {creditNote?.metaInfo?.user_metadata?.fullName
                              ? creditNote?.metaInfo?.user_metadata?.fullName
                              : "--"} */}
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