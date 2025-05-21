import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";
import styles from '../../styles/DownloadPopup.module.css';
import Barcode from "react-barcode";
import { MedexOrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import { dobInEpochToAge ,calculateAge} from "../../utilities/commons";

const AllCashPdf = ({ download, setDownload, open }: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup }: any = useRouter().query;
  const pharmacyOrdersService = new PharmacyOrdersService();
  // const compareWithPaymentId = paymentId || paymentIdDup;

  const [invoiceData, setInvoiceData] = useState<any>({});
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [userSignature, setUserSignature] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  // const [payment, setPayment] = useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");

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

  const CashPdfData = () => {
    
    const data = ordersService
    .getOrderByOrderId(
      orderId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      authToken
    )
    .then(async(response: any) => { 
        if (response?.data?.order) {
          await HeaderFun(response?.data?.order?.facilityInfo?.facilityId);
          const paymentlist = response?.data?.order?.payments?.find(
            (paymentlist: any) => {
              
            }
          );
          let resourceId = response?.data?.order?.metaInfo?.updatedBy
          if(resourceId){
            const sig = iamService.getSignature(resourceId).then((res) => {
              setUserSignature(res?.data?.resource)
            }) 
            .catch((err) => {
              // console.log(err);
            });
          }
          setPayment({ ...response?.data?.order, paymentlist });
          setCashPdfData(response?.data?.order);
        } else {
          let result = await pharmacyOrdersService.getOrders({ orderId: orderId });
          await HeaderFun(result?.facilityInfo?.facilityId);
          const paymentlist = result?.payments?.find(
            (paymentlist: any) => {
              
            }
          );
          let resourceId = result?.metaInfo?.updatedBy
          if(resourceId){
            const sig = iamService.getSignature(resourceId).then((res) => {
              setUserSignature(res?.data?.resource)
            }) 
            .catch((err) => {
              // console.log(err);
            });
          }
          setPayment({ ...result, paymentlist });
          setCashPdfData(result);
        }
        // alert(`${JSON.stringify(paymentlist)}-${paymentId}`);
        //sendWindowUrl()
      })
      .catch((err) => {
        // console.log(err);
      });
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
   
  };

  const PrintFun = () => {
    if (router.query.authToken) {
      let printContents: any = document.getElementById("data")?.innerHTML;
      let originalContents = document.body.innerHTML;
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
    }
  };

  // useEffect(() => {
  //   console.log(paymentIdDup, `paymentIdDup`);

  //   InvoicePdfData();
  //   CashPdfData();
  //   HeaderFun();
  //   FooterFun();

  //   const myTimeout = setTimeout(PrintFun, 1500);
  // }, [open]);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        InvoicePdfData(),
        CashPdfData(),
        // HeaderFun(),
        // FooterFun()
      ]);
      
      setTimeout(PrintFun, 1500);
    };
    
    fetchData();
  }, []);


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

  if (cashPdfData?.payments) {
    localTotalPaidAmount = cashPdfData?.payments?.reduce(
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
    <style jsx>
        {`@media print{
    @page{ 
        margin: 0;
        size: A5 landscape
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
                  <div  className="empty-header">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div className="">
                    <div className="flex flex-col ">
                      <div className="flex-col ">
                        <div className=" print:flex	print:-mt-[5rem] print:-mb-[19rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                          //value="890123"
                          height={80}
                          value={cashPdfData?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>
                      <div className=" text-center ml-8">
                        <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-6 print:pt-4 font-serif">
                          Payments
                        </div>
                      </div>
                    </div>
                    <div className="lg:mt-6 print:mt-4">
                      <div className="flex justify-between">
                        <>
                          <div className="flex gap-2">
                            <div className="">
                              <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Name
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                Age/Gender
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                Contact No.
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                Address
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                UHID
                              </div>
                              <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                Department
                              </div>
                              {/* <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                Rate Plan
                              </div> */}
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                  Sponsor
                                </div>
                              ) : null}
                            </div>
                            <div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              {/* <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div> */}
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif lg:text-xs print:text-[.6rem]">:</div>
                              ) : null}
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                                {cashPdfData?.customerInfo?.fullName
                                  ? cashPdfData?.customerInfo?.fullName
                                  : (cashPdfData?.customerInfo?.appUserInfo?.fullName ? cashPdfData?.customerInfo?.appUserInfo?.fullName : "--")}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {calculateAge(cashPdfData?.customerInfo?.appUserInfo?.ageDay,cashPdfData?.customerInfo?.appUserInfo?.ageMonth,cashPdfData?.customerInfo?.appUserInfo?.ageYear)
                                  ? calculateAge(
                                    cashPdfData?.customerInfo?.appUserInfo?.ageDay,cashPdfData?.customerInfo?.appUserInfo?.ageMonth,cashPdfData?.customerInfo?.appUserInfo?.ageYear
                                      )
                                  : "--"}{" "}
                                /{" "}
                                {cashPdfData?.customerInfo?.gender
                                  ? cashPdfData?.customerInfo?.gender
                                  : cashPdfData?.customerInfo?.appUserInfo?.gender ? cashPdfData?.customerInfo?.appUserInfo?.gender : "--"}{" "}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {cashPdfData?.customerInfo?.phone
                                  ? cashPdfData?.customerInfo?.phone
                                  : cashPdfData?.customerInfo?.appUserInfo?.mobileNumber ? cashPdfData?.customerInfo?.appUserInfo?.mobileNumber : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                                {" "}
                                {cashPdfData?.customerInfo?.address
                                  ? cashPdfData?.customerInfo?.address
                                  : (cashPdfData?.customerInfo?.appUserInfo?.temporaryAddress?.address === "undefined" ? "--" : cashPdfData?.customerInfo?.appUserInfo?.temporaryAddress?.address)}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {cashPdfData?.customerInfo?.appUserDisplayId
                                  ? cashPdfData?.customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                { cashPdfData?.orderType.includes("pharmacy") ? "PHARMACY" : "GENERAL"}
                              </div>
                              {/* <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {cashPdfData?.lineItems?.[0]?.rateCardInfo
                                  ?.rateCardName
                                  ? cashPdfData?.lineItems?.[0]?.rateCardInfo
                                      ?.rateCardName
                                  : "--"}
                              </div> */}
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.6rem] font-serif">
                                  {cashPdfData?.employerInfo?.employerName
                                    ? cashPdfData?.employerInfo?.employerName
                                    : "--"}
                                </div>
                              ) : null}
                            </div>
                          </div>
                          <div className=" pr-4 flex gap-2">
                            <div>
                              <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Bill No.
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Registered Date
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Referred by
                              </div>
                              <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Visit ID
                              </div>

                              <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Center
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                  Emp No/Auth Code
                                </div>
                              ) : null}
                            </div>
                            <div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              {/* <div>:</div> */}
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif lg:text-xs print:text-[.6rem]">:</div>
                              ) : null}
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {cashPdfData?.orderBillId
                                  ? cashPdfData?.orderBillId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {dateNew(cashPdfData?.openInfo?.openedAt)
                                  ? dateNew(cashPdfData?.openInfo?.openedAt)
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {" "}
                                {cashPdfData?.referralInfo?.referralName 
                                  ? cashPdfData?.referralInfo?.referralName :
                                    "--" }
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {cashPdfData?.visitDisplayId
                                  ? cashPdfData?.visitDisplayId
                                  : "--"}
                              </div>

                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {cashPdfData?.facilityInfo?.facilityName
                                  ? cashPdfData?.facilityInfo?.facilityName
                                  : "--"}
                              </div>
                              {cashPdfData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.6rem] font-serif">
                                  {" "}
                                  {cashPdfData?.employerInfo?.employeeId
                                    ? cashPdfData?.employerInfo?.employeeId
                                    : "--"}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </>
                      </div>
                      <div>
                        <table className="w-full  lg:mt-4">
                          <thead className="border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-serif text-center font-semibold lg:text-xs print:text-[.6rem]">
                                #
                              </th>
                              <th className="font-semibold text-center lg:text-xs print:text-[.6rem] font-serif">
                                Payment Date
                              </th>
                              <th className="font-semibold text-center lg:text-xs print:text-[.6rem] font-serif">
                                Receipt No.
                              </th>
                              <th className="font-semibold text-left lg:text-xs print:text-[.6rem] font-serif">
                                Payment Mode
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Paid Amount
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {cashPdfData?.payments?.map(
                              (data: any, idx: any) => (
                                <tr key={idx}>
                                  <td className="text-center lg:text-xs print:text-[.6rem] text font-serif">
                                    {idx + 1}
                                  </td>

                                  <td className="text-center pl-10 lg:text-xs print:text-[.6rem] text font-serif">
                                    {dateNew(data?.paymentDate)
                                      ? moment
                                          .unix(data?.paymentDate)
                                          .format(" MMM Do, YYYY, h:mm A")
                                      : "--"}
                                  </td>

                                  <td className="text-center lg:text-xs print:text-[.6rem] text font-serif">
                                    {data?.paymentDisplayId
                                      ? data?.paymentDisplayId
                                      : "--"}
                                  </td>

                                  <td className="text-left lg:text-xs print:text-[.6rem] text font-serif">
                                    {data?.paymentMethod
                                      ? (data?.paymentMethod === "medex_patientDeposit" ? "Deposit" : data?.paymentMethod)
                                      : "--"}
                                  </td>

                                  <td className="text-right lg:text-xs print:text-[.6rem] text font-serif">
                                    {isFloat(Number(data?.paymentAmount) / 100)
                                      ? (Number(data?.paymentAmount) / 100).toFixed(2)
                                      : Number(data?.paymentAmount) / 100 + ".00" ||
                                        "0.00"}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="flex justify-end break-inside-avoid">
                        <div className="flex"></div>
                        <div className="flex lg:m-4 print:pt-2">
                          <div className=" ml-4">
                            <div className="lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total Amount
                            </div>
                            <div className=" lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Discount Amount
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total After Discount
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                              Total Amount Paid
                            </div>
                          </div>
                          <div className="ml-2">
                            <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                              :
                            </div>
                          </div>
                          <div className="">
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(Number(cashPdfData?.totalAmount))
                                ? Number(cashPdfData?.totalAmount).toFixed(2)
                                : Number(cashPdfData?.totalAmount) + ".00" || "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(
                                Number(cashPdfData?.totalAmount -
                                  cashPdfData?.totalAfterDiscount)
                              )
                                ? Number(cashPdfData?.totalAmount -
                                  cashPdfData?.totalAfterDiscount).toFixed(2)
                                : Number(cashPdfData?.totalAmount -
                                    cashPdfData?.totalAfterDiscount) +
                                    ".00" || "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(Number(cashPdfData?.totalAfterDiscount))
                                ? Number(cashPdfData?.totalAfterDiscount).toFixed(2)
                                : Number(cashPdfData?.totalAfterDiscount) + ".00" ||
                                  "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(Number(localTotalPaidAmount))
                                ? Number(localTotalPaidAmount).toFixed(2)
                                : Number(localTotalPaidAmount) + ".00" || "0.00"}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <div className="ml-4">
                          <div className="lg:text-xs print:text-[.6rem] text-right font-serif font-bold  text-gray-800 font-serif">
                            Towards
                          </div>
                        </div>
                        <div className="ml-2">
                          <div className="lg:text-xs print:text-[.6rem] font-serif font-bold  text-gray-800 font-serif">
                            :
                          </div>
                        </div>
                        <div className="">
                          <div className="lg:text-xs print:text-[.6rem] font-serif text-gray-600 ml-4">
                            Settlement
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between lg:mt-4 break-inside-avoid">
                        <div className=" print:w-96">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                            Received With Thanks:
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            {number2text(Number(localTotalPaidAmount))}
                          </span>
                        </div>
                        <div className="">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            (
                            {userSignature?.user_metadata?.fullName
                              ? userSignature?.user_metadata?.fullName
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
export default AllCashPdf;
