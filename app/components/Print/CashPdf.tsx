import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { saveAs } from "file-saver";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import styles from "../../styles/DownloadPopup.module.css";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import { MedexOrderType } from "../../models/MedexOrder";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import { dobInEpochToAge ,calculateAge} from "../../utilities/commons";

const CashPdf = ({ download, setDownload, open, paymentId }: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup, cashPdfDownload }: any =
    useRouter().query;

  const compareWithPaymentId = paymentId || paymentIdDup;
  const pharmacyOrdersService = new PharmacyOrdersService();

  const [invoiceData, setInvoiceData] = useState<any>({});
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();
  const [userSignature, setUserSignature] = useState<any>();

  // const [payment, setPayment] = useState<any>();
  const exchangeToken = localStorage.getItem("exchangeToken");
  const preferencesList = useAppSelector((state: any) => state?.preferences);

  let localTotalPaidAmount = 0;

  const InvoiceData = async () => {
    await ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        setInvoiceData({ ...response?.data?.invoice });
      })
      .catch((err) => {
        // console.log(err);
      });
  };

  const CashPdfData = async () => {
    if (cashPdfDownload) {
      const data = await ordersService
        .getOrderByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        )
        .then(async (response: any) => {
          if (response?.data?.order) {
            await HeaderFun(response?.data?.order?.facilityInfo?.facilityId);
            const paymentlist = response?.data?.order?.payments?.find(
              (paymentlist: any) => {}
            );
            let resourceId = response?.data?.order?.metaInfo?.updatedBy;
            if (resourceId) {
              const sig = iamService
                .getSignature(resourceId)
                .then((res) => {
                  setUserSignature(res?.data?.resource);
                })
                .catch((err) => {
                  // console.log(err);
                });
            }
            setPayment({ ...response?.data?.order, paymentlist });
            setCashPdfData(response?.data?.order);
            let date = paymentlist?.[0]?.paymentDate;

            var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
            let unixdata = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );
            paymentlist[0].paymentDate = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );

            setPayment([...paymentlist]);
          } else {
            let result = await pharmacyOrdersService.getOrders({
              orderId: orderId,
            });
            await HeaderFun(result?.facilityInfo?.facilityId);
            const paymentlist = result?.payments;
            let resourceId = result?.metaInfo?.updatedBy;
            if (resourceId) {
              const sig = iamService
                .getSignature(resourceId)
                .then((res) => {
                  setUserSignature(res?.data?.resource);
                })
                .catch((err) => {
                  // console.log(err);
                });
            }
            setPayment({ ...result, paymentlist });
            setCashPdfData(result);
            let date = paymentlist?.[0]?.paymentDate;

            var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
            let unixdata = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );
            paymentlist[0].paymentDate = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );

            setPayment([...paymentlist]);
          }

          // alert(`${JSON.stringify(paymentlist)}-${paymentId}`);
          //sendWindowUrl()
        })
        .catch((err) => {
          // console.log(err);
        });
    } else {
      const data = await ordersService
        .getOrderByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        )
        .then(async (response: any) => {
          if (response?.data?.order) {
            await HeaderFun(response?.data?.order?.facilityInfo?.facilityId);
            const paymentlist = response?.data?.order?.payments?.find(
              (paymentlist: any) => {}
            );
            let resourceId = response?.data?.order?.metaInfo?.updatedBy;
            if (resourceId) {
              const sig = iamService
                .getSignature(resourceId)
                .then((res) => {
                  setUserSignature(res?.data?.resource);
                })
                .catch((err) => {
                  // console.log(err);
                });
            }
            setPayment({ ...response?.data?.order, paymentlist });
            setCashPdfData(response?.data?.order);
            let date = paymentlist?.[0]?.paymentDate;

            var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
            let unixdata = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );
            paymentlist[0].paymentDate = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );

            setPayment([...paymentlist]);
          } else {
            let result = await pharmacyOrdersService.getOrders({
              orderId: orderId,
            });
            await HeaderFun(result?.facilityInfo?.facilityId);
            const paymentlist = result?.payments;
            let resourceId = result?.metaInfo?.updatedBy;
            if (resourceId) {
              const sig = iamService
                .getSignature(resourceId)
                .then((res) => {
                  setUserSignature(res?.data?.resource);
                })
                .catch((err) => {
                  // console.log(err);
                });
            }
            setPayment({ ...result });
            setCashPdfData(result);
            let date = paymentlist?.[0]?.paymentDate;

            var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
            let unixdata = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );
            paymentlist[0].paymentDate = new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            );

            setPayment([...paymentlist]);
          }
          // alert(`${JSON.stringify(paymentlist)}-${paymentId}`);
          //sendWindowUrl()
        })
        .catch((err) => {
          // console.log(err);
        });
    }
  };

  const HeaderFun = async (facilityId: any) => {
    // alert('Hi');
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken,
      facilityId
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  // const FooterFun = async () => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS,
  //     authToken
  //   );
  //   setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  // };

  const PrintFun = () => {
    if (router.query.authToken) {
      window.print();
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        InvoiceData(),
        CashPdfData(),
        // HeaderFun(),
        // FooterFun()
      ]);

      setTimeout(PrintFun, 3500);
    };

    fetchData();
  }, []);

  // useEffect(() => {
  //   setPayment(() => []);
  //   (async () => {
  //     InvoiceData();
  //     CashPdfData();
  //     HeaderFun();
  //     FooterFun();

  //     const myTimeout = setTimeout(PrintFun, 1500);

  //     {
  //       download == true ? sendWindowUrl() : null;
  //     }
  //   })();
  // }, [download, cashPdfDownload, compareWithPaymentId, open]);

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
  const sendWindowUrl = () => {
    setLoading(true);
    let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/cashPdf?orderId=${orderId}&authToken=${exchangeToken}&paymentIdDup=${compareWithPaymentId}&cashPdfDownload=true`;
    // let windowUrl = 'localhost:3000' + window.location.pathname + window.location.search

    blobService
      .sendWindowurl(windowUrl)
      .then((response: any) => {
        //const paymentlist = invoiceData?.payments;
        saveAs(
          response.data,
          `${invoiceData?.customerInfo?.fullName}_cash.pdf`
        );
        if (response?.status === 201) {
          window.close();
          setLoading(false);
        }
        //  setPayment({ ...response?.data?.invoice, paymentlist });
      })
      .catch((err) => console.log(err.message));
  };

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
      <div className={styles.media}>
        <div className="p-4  bg-white">
          <div className="flex print:top-2 print:h-[6rem] print:-pt-[0.375rem]">
            <img className="print:w-[49rem]" src={headerPref} alt="header-logo" />
          </div>
          <div className="border border-gray-900"></div>
          <div className="flex flex-col  ">
            <div className="flex-col">
              <div className="  print:flex	print:-mt-[4rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                <Barcode
                  height={80}
                  value={cashPdfData?.customerInfo?.appUserDisplayId}
                />
              </div>
            </div>
            <div className=" text-center ml-8">
              <div className="font-black  lg:text-xl print:text-[0.875rem] pt-6 underline underline-offset-8 decoration-4  font-serif">
                Receipt
              </div>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex justify-between">
              <div className="flex gap-2">
                <div className="">
                  <div className="font-semibold lg:text-xs  print:text-[.6rem]  font-serif">
                    Name<span className="font-serif lg:text-xs print:text-[.6rem]">
                      :
                    </span>
                  </div>

                  <div className="lg:ml-6 ">
                    <div className="lg:text-xs capitalize  print:text-[.6rem] break-all font-serif">
                      {cashPdfData?.customerInfo?.fullName
                        ? cashPdfData?.customerInfo?.fullName
                        : "--"}
                    </div>
                    <div className="lg:text-xs  print:text-[.6rem] font-serif">
                      {calculateAge(cashPdfData?.customerInfo?.appUserInfo?.ageDay,cashPdfData?.customerInfo?.appUserInfo?.ageMonth,cashPdfData?.customerInfo?.appUserInfo?.ageYear)? calculateAge(cashPdfData?.customerInfo?.appUserInfo?.ageDay,cashPdfData?.customerInfo?.appUserInfo?.ageMonth,cashPdfData?.customerInfo?.appUserInfo?.ageYear): "--"}
                      /
                      {cashPdfData?.customerInfo?.gender
                        ? cashPdfData?.customerInfo?.gender
                        : "--"}
                    </div>
                    <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                      {cashPdfData?.customerInfo?.phone
                        ? cashPdfData?.customerInfo?.phone
                        : "--"}
                    </div>
                    <div className="lg:text-xs  print:text-[.6rem] capitalize font-serif">
                      {cashPdfData?.customerInfo?.address
                        ? cashPdfData?.customerInfo?.address
                        : "--"}
                    </div>
                    <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                      {/* {invoiceData?.referralInfo?.referralType == "Doctor"
                        ? invoiceData?.referralInfo?.referralName || "--"
                        : "Self"} */}

                      {cashPdfData?.referralInfo?.referralName
                        ? cashPdfData?.referralInfo?.referralName
                        : "--"}
                    </div>

                    <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                      {"GENERAL"}
                      {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                      ? invoiceData?.lineItems?.departmentInfo?.departmentName
                      : "--"} */}
                    </div>
                    <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                      {cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                        ? cashPdfData?.lineItems?.[0]?.rateCardInfo
                            ?.rateCardName
                        : cashPdfData?.lineItems?.[1]?.rateCardInfo
                            ?.rateCardName || "--"}
                    </div>
                    <div className="lg:text-xs  print:text-[.6rem] break-words font-serif">
                      {cashPdfData?.employerInfo?.employerName
                        ? cashPdfData?.employerInfo?.employerName
                        : "--"}
                    </div>
                  </div>
                </div>

                <div className="lg:ml-6 ">
                  <div className="lg:text-xs capitalize  print:text-[.6rem] break-all font-serif">
                  {cashPdfData?.customerInfo?.fullName
                                ? cashPdfData?.customerInfo?.fullName
                                : (cashPdfData?.customerInfo?.appUserInfo?.fullName ? cashPdfData?.customerInfo?.appUserInfo?.fullName : "--")}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem] font-serif">
                  {cashPdfData?.customerInfo?.dobInEpoch && getAgeFromEpoch(dateNew(cashPdfData?.customerInfo?.dobInEpoch))
                                ? getAgeFromEpoch(dateNew(cashPdfData?.customerInfo?.dobInEpoch))
                                : (cashPdfData?.customerInfo?.appUserInfo?.dobInEpoch ? getAgeFromEpoch(dateNew(cashPdfData?.customerInfo?.appUserInfo?.dobInEpoch)) :  "--")}{" "}
                              /{" "}
                              {cashPdfData?.customerInfo?.gender
                                ? cashPdfData?.customerInfo?.gender
                                : cashPdfData?.customerInfo?.appUserInfo?.gender ? cashPdfData?.customerInfo?.appUserInfo?.gender : "--"}{" "}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                  {cashPdfData?.customerInfo?.phone
                                ? cashPdfData?.customerInfo?.phone
                                : cashPdfData?.customerInfo?.appUserInfo?.mobileNumber ? cashPdfData?.customerInfo?.appUserInfo?.mobileNumber : "--"}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem] capitalize font-serif">
                    {cashPdfData?.customerInfo?.address
                      ? cashPdfData?.customerInfo?.address
                      : (cashPdfData?.customerInfo?.appUserInfo?.temporaryAddress?.address === "undefined" ? "--" : cashPdfData?.customerInfo?.appUserInfo?.temporaryAddress?.address)}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {/* {invoiceData?.referralInfo?.referralType == "Doctor"
                      ? invoiceData?.referralInfo?.referralName || "--"
                      : "Self"} */}

                    {cashPdfData?.referralInfo?.referralName
                      ? cashPdfData?.referralInfo?.referralName
                      : "--"}
                  </div>

                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                  { cashPdfData?.orderType.includes("pharmacy") ? "PHARMACY" : "GENERAL"}
                    {/* {invoiceData?.lineItems?.departmentInfo?.departmentName
                    ? invoiceData?.lineItems?.departmentInfo?.departmentName
                    : "--"} */}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                      ? cashPdfData?.lineItems?.[0]?.rateCardInfo
                          ?.rateCardName
                      : cashPdfData?.lineItems?.[1]?.rateCardInfo
                          ?.rateCardName || "--"}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem] break-words font-serif">
                    {cashPdfData?.employerInfo?.employerName
                      ? cashPdfData?.employerInfo?.employerName
                      : "--"}
                  </div>
                </div>
              </div>
              <div className="pr-6 flex gap-2">
                <div>
                  <div className="font-semibold  lg:text-xs  print:text-[.6rem] font-serif">
                    Receipt No
                    <span className="font-serif lg:text-xs print:text-[.6rem]">
                      :
                    </span>
                  </div>
                  <div className="font-semibold  lg:text-xs  print:text-[.6rem] font-serif">
                    Receipt Date
                    <span className="font-serif lg:text-xs print:text-[.6rem]">
                      :
                    </span>
                  </div>
                  <div className="font-serif  font-semibold lg:text-xs  print:text-[.6rem]">
                    UHID
                    <span className="font-serif lg:text-xs print:text-[.6rem]">
                      :
                    </span>
                  </div>
                  <div className="font-semibold  lg:text-xs  print:text-[.6rem] font-serif">
                    Visit ID
                    <span className="font-serif lg:text-xs print:text-[.6rem]">
                      :
                    </span>
                  </div>
                  <div className="font-semibold  lg:text-xs  print:text-[.6rem] font-serif">
                    Reg Date
                    <span className="font-serif lg:text-xs print:text-[.6rem]">
                      :
                    </span>
                  </div>
                  <div className="font-semibold  lg:text-xs  print:text-[.6rem] font-serif">
                    Center
                    <span className="font-serif lg:text-xs print:text-[.6rem]">
                      :
                    </span>
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-semibold  lg:text-xs  print:text-[.6rem] font-serif">
                      Emp No/Auth Code
                      <span className="font-serif lg:text-xs print:text-[.6rem]">
                        :
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="lg:ml-6">
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {payment?.[0]?.paymentDisplayId
                      ? payment?.[0]?.paymentDisplayId
                      : "--"}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {/* {dateNew(payment?.paymentlist?.paymentDate)
                    ? moment
                        .unix(payment?.paymentlist?.paymentDate)
                        .format(" MMM Do, YYYY, h:mm A")
                    : "--"} */}
                    {/* {dateNew(new Date(payment?.paymentlist?.paymentDate))}
                    {dateNew(payment?.paymentlist?.paymentDate)
                    ? moment
                        .unix(payment?.paymentlist?.paymentDate)
                        .format(" h:mm A")
                    : "--"} */}
                    {moment(payment?.[0]?.paymentDate).format("lll")}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {cashPdfData?.customerInfo?.appUserDisplayId
                      ? cashPdfData?.customerInfo?.appUserDisplayId
                      : "--"}
                  </div>

                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {cashPdfData?.visitDisplayId
                      ? cashPdfData?.visitDisplayId
                      : "--"}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {dateNew(cashPdfData?.openInfo?.openedAt)
                      ? dateNew(cashPdfData?.openInfo?.openedAt)
                      : "--"}
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                    {cashPdfData?.facilityInfo?.facilityName
                      ? cashPdfData?.facilityInfo?.facilityName
                      : "--"}
                  </div>
                  {cashPdfData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="lg:text-xs  print:text-[.6rem]  font-serif">
                      {" "}
                      {cashPdfData?.employerInfo?.employeeId
                        ? cashPdfData?.employerInfo?.employeeId
                        : "--"}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
            <div className="flex justify-between  mt-8">
              <div className="">
                <div className="flex">
                  <div className="lg:text-xs  print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Received Amount :
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                    ₹{" "}
                    {isFloat(Number(payment?.[0]?.paymentAmount) / 100)
                      ? (Number(payment?.[0]?.paymentAmount) / 100).toFixed(2)
                      : Number(payment?.[0]?.paymentAmount) / 100 + ".00" ||
                        "0.00"}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:text-xs  print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Against Bill No. :
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {cashPdfData?.orderBillId}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:text-xs  print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Payment Mode :
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {payment?.[0]?.paymentMethod === "medex_patientDeposit"
                      ? "Deposit"
                      : payment?.[0]?.paymentMethod}
                  </div>
                </div>
                <div className="flex">
                  <div className="lg:text-xs  print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Net Amount received against this bill :
                  </div>
                  <div className="lg:text-xs  print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                    {isFloat(Number(cashPdfData?.totalAfterDiscount))
                      ? "₹" + Number(cashPdfData?.totalAfterDiscount).toFixed(2)
                      : "₹ " +
                          Number(cashPdfData?.totalAfterDiscount) +
                          ".00" || "0.00"}
                  </div>
                </div>
              </div>
              {localTotalPaidAmount === cashPdfData?.totalAfterDiscount ? (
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
                      Settlement
                    </div>
                  </div>
                </div>
              ) : (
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
                      Advance
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <div className="print:w-96">
                <span className=" text-gray-black font-serif lg:text-xs  print:text-[.6rem]">
                  Received with Thanks:
                </span>
                <span className="pl-2 lg:text-xs  print:text-[.6rem] font-serif">
                  {number2text(Number(payment?.[0]?.paymentAmount / 100))}
                </span>
              </div>
              <div className="">
                <span className="font-semibold text-gray-black font-serif lg:text-xs  print:text-[.6rem]">
                  Signature
                </span>
                {/* {console.log(payment, "payment")} */}
                <span className="pl-3 lg:text-xs  print:text-[.6rem] font-serif">
                  (
                  {payment?.[0]?.fullName
                    ? payment?.[0]?.fullName
                    : payment?.[0]?.userName ? payment?.[0]?.userName : userSignature?.user_metadata?.fullName}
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
          <div className="print:fixed print:bottom-4 ">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-[6rem]">
              <img className=" print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
  );
};
export default CashPdf;
