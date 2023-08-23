import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { PREFERENCE_TYPES } from "../../constants";
import styles from "../../styles/DownloadPopup.module.css";
import Barcode from "react-barcode";
import { MedexOrderType } from "../../models/MedexOrder";
import moment from "moment";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";

const CheckoutPrint = ({}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;

  const orderId = localStorage.getItem("orderIdForPayments");
  const exchangeToken = localStorage.getItem("exchangeToken");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(loggedInUser, "loggedInUser");
  const [headerPref, setHeadePref] = useState<any>();
  const [paymentsData, setPaymentsData] = useState<any>();
  const [printAfterData, setPrintAfterData] = useState<any>(false);
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [paymentsInTenMins, setPaymentsInTenMins] = useState(0);

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  let date, month, year;
  let localTotalPaidAmount = 0;
  console.log(
    loggedInUser?.facilities?.[0]?.facilityId,
    "loggedInUser?.facilities?.[0]?.facilityId"
  );

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  let minutes: any = new Date().getTime();

  useEffect(() => {
    const getCurrentTime: any = moment(new Date()).unix() - 600;
    setPaymentsInTenMins(getCurrentTime);
    console.log(getCurrentTime, "getTemMinutesBeforeTime");
  }, []);

  console.log(paymentsData, "payments data");

  const data = async () => {
    const res = await ordersService.getOrderByOrderId(
      orderId,
      loggedInUser?.facilities?.[0]?.facilityId,
      authToken
    );
    setPaymentsData(() => res?.data?.order);
    setPrintAfterData(true);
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

  console.log(printAfterData, "printAfterData");

  // useEffect(() => {
  //   data();
  //   HeaderFun();
  //   FooterFun();

  //   const myTimeout = setTimeout(PrintFun, 1500);
  // }, []);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        data(),
        HeaderFun(),
        FooterFun()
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

  if (paymentsData?.payments) {
    localTotalPaidAmount = paymentsData?.payments?.reduce(
      (accumulator: any, item: any) => {
        console.log(
          Number(accumulator) + Number(item?.paymentAmount / 100),
          "accumulator"
        );
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  console.log(moment.unix(paymentsInTenMins), "paymetns date");

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    return item;
  };

  return (
    <>
      <div className={styles.media}>
        <div className="p-4 bg-white">
          <div className="print:fixed print:top-2">
            <div className="flex print:h-[6rem] ">
              <img className="print:w-[49rem]" src={headerPref} />
            </div>
            <div className="border border-gray-900"></div>
          </div>

          <table className="w-full">
            <thead>
              <tr>
                <td>
                  <div className="print:h-[80px]">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div className="">
                    <div className="flex flex-col">
                      <div className="flex-col">
                        <div className="print:flex	print:-mt-[3.9rem] print:-mb-[16rem] print:-ml-[3.5rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                           height={80}
                           value="890123"
                           //value={paymentsData?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>

                      <div className="text-center ml-8">
                        <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-12 print:pt-10 font-serif">
                          Payments
                        </div>
                      </div>
                    </div>
                    <div className="">
                      <div className="lg:mt-4 print:mt-2 flex justify-between">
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
                              {/* <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                                Department
                              </div> */}
                              {paymentsData?.orderType ===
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
                              {/* <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div> */}

                              {paymentsData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif lg:text-xs print:text-[.6rem]">:</div>
                              ) : null}
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                                {paymentsData?.customerInfo?.fullName
                                  ? paymentsData?.customerInfo?.fullName
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {getAgeFromEpoch(
                                  dateNew(
                                    paymentsData?.customerInfo?.dobInEpoch
                                  )
                                )
                                  ? getAgeFromEpoch(
                                      dateNew(
                                        paymentsData?.customerInfo?.dobInEpoch
                                      )
                                    )
                                  : "--"}{" "}
                                /{" "}
                                {paymentsData?.customerInfo?.gender
                                  ? paymentsData?.customerInfo?.gender
                                  : "--"}{" "}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {paymentsData?.customerInfo?.phone
                                  ? paymentsData?.customerInfo?.phone
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                                {" "}
                                {paymentsData?.customerInfo?.address
                                  ? paymentsData?.customerInfo?.address
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {paymentsData?.customerInfo?.appUserDisplayId
                                  ? paymentsData?.customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>
                              {/* <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {"GENERAL"}
                              </div> */}

                              {paymentsData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.6rem] font-serif">
                                  {paymentsData?.employerInfo?.employerName
                                    ? paymentsData?.employerInfo?.employerName
                                    : "--"}
                                </div>
                              ) : null}
                            </div>
                          </div>
                          <div className="lg:mr-8 print:mr-6 flex gap-2">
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
                              {paymentsData?.orderType ===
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
                              {paymentsData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="font-serif lg:text-xs print:text-[.6rem]">:</div>
                              ) : null}
                            </div>
                            <div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {paymentsData?.orderBillId
                                  ? paymentsData?.orderBillId
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {dateNew(paymentsData?.openInfo?.openedAt)
                                  ? dateNew(paymentsData?.openInfo?.openedAt)
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {" "}
                                {paymentsData?.referralInfo?.referralName
                                  ? paymentsData?.referralInfo?.referralName
                                  : "--"}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {paymentsData?.visitDisplayId
                                  ? paymentsData?.visitDisplayId
                                  : "--"}
                              </div>

                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {paymentsData?.facilityInfo?.facilityName
                                  ? paymentsData?.facilityInfo?.facilityName
                                  : "--"}
                              </div>
                              {paymentsData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.6rem] font-serif">
                                  {" "}
                                  {paymentsData?.employerInfo?.employeeId
                                    ? paymentsData?.employerInfo?.employeeId
                                    : "--"}
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </>
                      </div>
                      <div className="flex justify-between lg:mt-8 print:mt-2">
                        <table className="table-auto">
                          <thead className="flex border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <div className="font-serif  font-bold lg:text-xs print:text-[.6rem] lg:ml-3 print:ml-1 lg:pr-6 print:pr-3">
                                S.No
                              </div>
                            </tr>
                            <tr>
                              <div className="font-serif font-bold lg:text-xs print:text-[.6rem]  lg:ml-3 print:ml-1 lg:pr-12 print:pr-6">
                                Amt Paid
                              </div>
                            </tr>
                            <tr>
                              <div className="font-serif  font-bold lg:text-xs print:text-[.6rem]  lg:ml-3 print:ml-1 lg:pr-20 print:pr-10 ">
                                Mode
                              </div>
                            </tr>
                            <tr>
                              <div className="font-serif  font-bold lg:text-xs print:text-[.6rem] lg:pr-20 print:pr-10">
                                Payment Status
                              </div>
                            </tr>
                          </thead>
                          {paymentsData?.payments?.map(
                            (item: any, index: number) => {
                              if (item.paymentDate >= paymentsInTenMins) {
                                return (
                                  <tbody key={index} className="flex mt-1">
                                    <tr>
                                      <td className=" font-serif lg:pl-4 print:pl-2 lg:text-xs print:text-[.6rem]">
                                        {index + 1}
                                      </td>
                                    </tr>
                                    <tr>
                                      <td className=" justify-end text-right font-serif lg:w-24 print:w-[4rem] lg:text-xs print:text-[.6rem]">
                                        {isFloat(Number(item?.paymentAmount / 100))
                                          ? Number(item?.paymentAmount / 100)
                                          : Number(item?.paymentAmount / 100) +
                                              ".00" || "0.00"}
                                      </td>
                                      {console.log(
                                        moment
                                          .unix(paymentsInTenMins)
                                          .format("mm "),
                                        "moment.unix(item?.paymentDate).format('h:mm A')"
                                      )}
                                    </tr>
                                    <tr>
                                      <td className="font-serif lg:pl-16 break-words capitalize lg:w-48 print:pl-8 print:w-[7rem] lg:text-xs print:text-[.6rem]">
                                        {item?.paymentMethod
                                          ? underscoreWordBreak(
                                              (item?.paymentMethod === "medex_patientDeposit" ? "Deposit" : item?.paymentMethod)
                                            )
                                          : "--"}
                                      </td>
                                    </tr>
                                    <tr>
                                      <td className=" font-serif lg:text-xs capitalize print:text-[.6rem]">
                                        {item?.paymentStatus
                                          ? item?.paymentStatus
                                          : "--"}
                                      </td>
                                    </tr>
                                  </tbody>
                                );
                              }
                            }
                          )}
                        </table>

                        <div className="flex lg:mt-4 print:mt-2">
                          <div className="">
                            <div className="lg:text-xs print:text-[.6rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                              Total Amount
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                              Total After Discount
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                              Amount Paid
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-left  font-serif font-bold  text-gray-800 font-serif">
                              Amount Due
                            </div>
                          </div>
                          <div className="">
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
                              {isFloat(Number(paymentsData?.totalAmount))
                                ? Number(paymentsData?.totalAmount).toFixed(2)
                                : Number(paymentsData?.totalAmount) + ".00" ||
                                  "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(Number(paymentsData?.totalAfterDiscount))
                                ? Number(paymentsData?.totalAfterDiscount).toFixed(2)
                                : Number(paymentsData?.totalAfterDiscount) +
                                    ".00" || "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(Number(localTotalPaidAmount))
                                ? Number(localTotalPaidAmount).toFixed(2)
                                : Number(localTotalPaidAmount) + ".00" ||
                                  "0.00"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                              {isFloat(
                                Number( paymentsData?.dueAmount? paymentsData?.dueAmount :
                                  paymentsData?.totalAfterDiscount -
                                    localTotalPaidAmount
                                )
                              )
                                ? Number( paymentsData?.dueAmount? paymentsData?.dueAmount :
                                  paymentsData?.totalAfterDiscount -
                                    localTotalPaidAmount
                                ).toFixed(2)
                                : Number( paymentsData?.dueAmount? paymentsData?.dueAmount :
                                  paymentsData?.totalAfterDiscount -
                                    localTotalPaidAmount
                                ) + ".00" || "0.00"}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between lg:mt-4">
                        <div className="print:w-96">
                          <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.6rem]">
                            Received With Thanks:
                          </span>
                          <span className="pl-2 lg:text-xs print:text-[.6rem] font-serif">
                            {number2text(Number(localTotalPaidAmount))}
                          </span>
                        </div>
                        <div className="lg:text-xs print:text-[.6rem]">
                          <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.6rem]">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            (
                            {paymentsData?.metaInfo?.user_metadata?.fullName
                              ? paymentsData?.metaInfo?.user_metadata?.fullName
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
                  <div className="">&nbsp;</div>
                </td>
              </tr>
            </tfoot>
          </table>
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

export default CheckoutPrint;
