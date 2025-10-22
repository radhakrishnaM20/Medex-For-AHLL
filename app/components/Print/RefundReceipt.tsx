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
import PharmacyOrdersService from "../../services/pharmacyOrders.service";

const RefundReceipt = ({
  download,
  creditNoteData,
  open,
  paymentId,
  creditNoteID,
}: any) => {
  const pharmacyOrdersService = new PharmacyOrdersService();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  const { orderId, authToken, paymentIdDup }: any = useRouter().query;

  const compareWithPaymentId = paymentId || paymentIdDup;

  const [invoiceData, setInvoiceData] = useState<any>({});
  const [userSignature, setUserSignature] = useState<any>();
  const [payment, setPayment] = useState<any>();
  const [cashPdfData, setCashPdfData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [creditNote, setCreditNote] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [creditNoteList, setCreditNoteList] = useState<any>();
  const [parentNote, setParentNote] = useState<any>();
  const preferencesList = useAppSelector((state: any) => state?.preferences);

  const exchangeToken = localStorage.getItem("exchangeToken");
  const creditNoteIdDup = router.query.creditNoteId;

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

  // const creditNoteFunction = () => {
  //   const refundReceiptData = creditNoteService
  //     .getCreditNoteByCreditNoteId(
  //       creditNoteID ? creditNoteID : creditNoteIdDup,
  //       authToken
  //     )
  //     .then((response) => {
  //       setCreditNoteList(response?.data?.CreditNote);
  //     })

  //     .catch((err) => {
  //       console.log(err);
  //     });
  // };
  const RefundReceiptPdfData = () => {
    // debugger;
    creditNoteService
      .creditnoteByOrderId(orderId, authToken)
      .then((response) => {
        // debugger;
        const creditNoteList = response?.data?.CreditNote?.flatMap(
          (element: any) =>
            element?.refundedInfo?.map((item: any) => {
              return item;
            })
        );
        setCreditNote(
          creditNoteList?.filter((refundedInfoList: any) => {
            return (
              refundedInfoList?.transactionDisplayId ===
              router?.query?.creditNoteId
            );
          })
        );
        const matchedCreditNote = response?.data?.CreditNote?.find((creditNote: any) =>
          creditNote?.refundedInfo?.some(
            (item: any) => item?.transactionDisplayId === router?.query?.creditNoteId
          )
        );
        setParentNote(matchedCreditNote);
        if (creditNoteList?.filter((refundedInfoList: any) => {
          return (
            refundedInfoList?.transactionDisplayId ===
            router?.query?.creditNoteId
          );
        })?.length === 0) {
          setCreditNoteList(response?.data?.CreditNote?.filter((objCredit: any) => objCredit?.creditNoteId === router?.query?.creditNoteId)?.[0]);
        }
        setLoading(false);
      });
  };

  const OrdersPdfData = () => {
    const data = ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then(async (response: any) => {
        if (response?.data?.order) {
          await HeaderFun(response?.data?.order?.facilityInfo?.facilityId);
          const paymentlist = response?.data?.order?.payments?.find(
            (paymentlist: any) => {
              return (
                paymentlist?.gatewayReferenceNo === compareWithPaymentId ||
                paymentlist?.gatewayReferenceNo === Number(compareWithPaymentId)
              );
            }
          );
          let resourceId = response?.data?.order?.metaInfo?.updatedBy
          if (resourceId) {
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
          let result = await pharmacyOrdersService.getOrders({
            orderId: orderId,
          });
          await HeaderFun(result?.facilityInfo?.facilityId);
          const paymentlist = result?.payments?.find((paymentlist: any) => {
            return (
              paymentlist?.gatewayReferenceNo === compareWithPaymentId ||
              paymentlist?.gatewayReferenceNo === Number(compareWithPaymentId)
            );
          });
          let resourceId = result?.metaInfo?.updatedBy
          if (resourceId) {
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

  const HeaderFun = async (facilityId: any) => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken,
      facilityId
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

  // useEffect(() => {
  //   InvoicePdfData();
  //   OrdersPdfData();
  //   RefundReceiptPdfData();
  //   HeaderFun();
  //   FooterFun();

  //   const myTimeout = setTimeout(PrintFun, 1500);
  // }, [download, open]);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        InvoicePdfData(),
        OrdersPdfData(),
        RefundReceiptPdfData(),
        // HeaderFun(),
        // FooterFun()
      ]);

      setTimeout(PrintFun, 1500);
    };

    fetchData();
  }, []);

  // console.log(creditNote, "thiscReditNotedata")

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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${monthAge == -1 ? 11 : monthAge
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
      <div className={styles.media}>
        <div className="p-4 bg-white">
          <div className="flex print:h-[6rem] print:top-2 justify-between">
            <img className="print:w-[49rem]" src={headerPref} />
          </div>
          <div className="border border-gray-900"></div>
          <div className="flex flex-col ">
            <div className="flex-col">
              <div className="  print:flex	print:-mt-[4.5rem] print:-mb-[16rem] print:-ml-[3.5rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                <Barcode value={cashPdfData?.customerInfo?.appUserDisplayId} />
              </div>
            </div>
            <div className=" text-center ml-8">
              <div className="font-black lg:text-xl print:text-[0.875rem] pt-8 underline underline-offset-8 decoration-4  font-serif">
                {parentNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Self Credit" : "Refund"}
              </div>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex justify-between">
              <>
                <div className="flex lg:gap-2 print:gap-1">
                  <div className="">
                    <div className="font-semibold lg:text-xs print:text-[.6rem]  font-serif">
                      Name
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                      Age/Gender
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Contact No
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Address
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                      Referred by
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Department
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    {/* <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Rate Plan
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div> */}
                    <div className="font-serif font-semibold  lg:text-xs print:text-[.6rem]">
                      Sponsor
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.6rem] capitalize break-all font-serif">
                      {cashPdfData?.customerInfo?.fullName
                        ? cashPdfData?.customerInfo?.fullName
                        : cashPdfData?.customerInfo?.name
                          ? cashPdfData?.customerInfo?.name
                          : (cashPdfData?.customerInfo?.appUserInfo?.fullName ? cashPdfData?.customerInfo?.appUserInfo?.fullName : "--")}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.customerInfo?.dobInEpoch &&
                        getAgeFromEpoch(
                          dateNew(cashPdfData?.customerInfo?.dobInEpoch)
                        )
                        ? getAgeFromEpoch(
                          dateNew(cashPdfData?.customerInfo?.dobInEpoch)
                        )
                        : cashPdfData?.customerInfo?.userInfo?.dobInEpoch || cashPdfData?.customerInfo?.appUserInfo?.dobInEpoch
                          ? getAgeFromEpoch(
                            dateNew(
                              cashPdfData?.customerInfo?.userInfo?.dobInEpoch || cashPdfData?.customerInfo?.appUserInfo?.dobInEpoch
                            )
                          )
                          : "--"}{" "}
                      /{" "}
                      {cashPdfData?.customerInfo?.gender
                        ? cashPdfData?.customerInfo?.gender
                        : cashPdfData?.customerInfo?.userInfo?.gender || cashPdfData?.customerInfo?.appUserInfo?.gender
                          ? cashPdfData?.customerInfo?.userInfo?.gender || cashPdfData?.customerInfo?.appUserInfo?.gender
                          : "--"}{" "}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.customerInfo?.phone
                        ? cashPdfData?.customerInfo?.phone
                        : cashPdfData?.customerInfo?.phoneNumber || cashPdfData?.customerInfo?.appUserInfo?.mobileNumber ? cashPdfData?.customerInfo?.phoneNumber || cashPdfData?.customerInfo?.appUserInfo?.mobileNumber : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                      {" "}
                      {cashPdfData?.customerInfo?.address || cashPdfData?.customerInfo?.appUserInfo?.temporaryAddress?.address
                        ? cashPdfData?.customerInfo?.address || cashPdfData?.customerInfo?.appUserInfo?.temporaryAddress?.address
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {" "}
                      {cashPdfData?.referralInfo?.referralName
                        ? cashPdfData?.referralInfo?.referralName
                        : "--"}
                    </div>

                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.orderType.includes("pharmacy") ? "PHARMACY" : "GENERAL"}
                    </div>
                    {/* <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                        ? cashPdfData?.lineItems?.[0]?.rateCardInfo
                            ?.rateCardName
                        : cashPdfData?.lineItems?.[1]?.rateCardInfo
                            ?.rateCardName || "--"}
                    </div> */}
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.employerInfo?.employerName
                        ? cashPdfData?.employerInfo?.employerName
                        : "--"}
                    </div>
                  </div>
                </div>
                <div className=" flex pr-6 lg:gap-2 print:gap-1">
                  <div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Receipt No
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Receipt Date
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Bill No
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-serif  font-semibold lg:text-xs print:text-[.6rem]">
                      UHID
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Visit ID
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Reg Date
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                      Center
                      <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                        :
                      </span>
                    </div>
                    {cashPdfData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <div className="font-semibold  lg:text-xs print:text-[.6rem] font-serif">
                        Emp No/Auth Code
                        <span className="font-serif lg:lg:text-xs print:text-[.6rem] print:text-[.5rem]">
                          :
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="lg:ml-6">
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {creditNote?.[0]?.transactionDisplayId
                        ? creditNote?.[0]?.transactionDisplayId
                        : "\u00a0"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {/* {dateNew(payment?.paymentlist?.paymentDate)
                      ? moment
                          .unix(payment?.paymentlist?.paymentDate)
                          .format(" MMM Do, YYYY, h:mm A")
                      : "--"} */}
                      {/* {dateNew(creditNote?.[0]?.transactionDate)
                        ? moment
                            .unix(creditNote?.[0]?.transactionDate)
                            .format(" MMM Do, YYYY, h:mm A")
                        : moment
                        .unix(creditNote?.createdAt)
                        .format(" MMM Do, YYYY, h:mm A")} */}
                      {creditNote?.[0]?.transactionDate
                        ? moment
                          .unix(creditNote?.[0]?.transactionDate)
                          .format(" MMM Do, YYYY, h:mm A")
                        : moment
                          .unix(creditNoteList?.createdAt)
                          .format(" MMM Do, YYYY, h:mm A")}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem] font-serif">
                      {cashPdfData?.orderBillId
                        ? cashPdfData?.orderBillId
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.customerInfo?.appUserDisplayId
                        ? cashPdfData?.customerInfo?.appUserDisplayId
                        : "--"}
                    </div>

                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.visitDisplayId
                        ? cashPdfData?.visitDisplayId
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {dateNew(cashPdfData?.openInfo?.openedAt)
                        ? dateNew(cashPdfData?.openInfo?.openedAt)
                        : "--"}
                    </div>
                    <div className="lg:text-xs print:text-[.6rem]  font-serif">
                      {cashPdfData?.facilityInfo?.facilityName
                        ? cashPdfData?.facilityInfo?.facilityName
                        : "--"}
                    </div>
                    {cashPdfData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <div className="lg:text-xs print:text-[.6rem]  font-serif">
                        {" "}
                        {cashPdfData?.employerInfo?.employeeId
                          ? cashPdfData?.employerInfo?.employeeId
                          : "--"}
                      </div>
                    ) : null}
                  </div>
                </div>
              </>
              {/* ))} */}
            </div>
            <div className="flex justify-between  mt-8">
              <div className="">
                <div className="flex">
                  <div className="lg:text-xs print:text-[.6rem] text-left font-serif text-gray-800 font-serif">
                    {parentNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credited" : "Refunded"} Amount :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                    ₹{" "}
                    {/* {
                    isFloat(creditNote?.refundedInfo?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.refundedAmount)
                      )
                    }, 0))?Number(creditNote?.refundedInfo?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.refundedAmount)
                      )
                    }, 0))?.toFixed(2):Number(creditNote?.refundedInfo?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.refundedAmount)
                      )
                    }, 0))+'.00'
                  } */}
                    {/* {isFloat(creditNote?.[0]?.refundedAmount) ? Number(creditNote?.[0]?.refundedAmount).toFixed(2): (Number(creditNote?.[0]?.refundedAmount) + ".00" ? Number(creditNote?.[0]?.refundedAmount) : creditNoteList?.creditAmount) } */}
                    {creditNote?.length
                      ? isFloat(creditNote?.[0]?.refundedAmount)
                        ? Number(creditNote?.[0]?.refundedAmount).toFixed(2)
                        : Number(creditNote?.[0]?.refundedAmount) + ".00"
                      : isFloat(creditNoteList?.creditAmount)
                        ? Number(creditNoteList?.creditAmount).toFixed(2)
                        : Number(creditNoteList?.creditAmount) + ".00"}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Against Bill No. :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {cashPdfData?.orderBillId}
                  </div>
                </div>
                <div className="flex">
                  <div className=" lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    {parentNote?.transactionRequestedMode === "Pharmacy-Credit-Bill" ? "Credit" : "Refund"} Mode :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-serif font-bold text-gray-600 ml-2">
                    {/* {creditNote?.refundedInfo?.map((item: any, idx: any) => idx === creditNote?.refundedInfo?.length - 1 ? (item?.refundedMode ? (item?.refundedMode==="medex_patientDeposit"?"Deposit" :item?.refundedMode ) : '--') : item?.refundedMode==="medex_patientDeposit" ? "Deposit" + " " : item?.refundedMode + ",")}                 */}
                    {creditNote?.[0]?.refundedMode
                      ? creditNote?.[0]?.paymentGateway === 'medex_patientDeposit' ? 'Deposit' : creditNote?.[0]?.refundedMode
                      : creditNote?.[0]?.refundInfo?.refundMode ? creditNote?.[0]?.refundInfo?.refundMode : " "}
                  </div>
                </div>
                <div className="flex">
                  <div className="lg:text-xs print:text-[.6rem] text-left font-serif   text-gray-800 font-serif">
                    Net Amount received against this bill :
                  </div>
                  <div className="lg:text-xs print:text-[.6rem]  font-bold font-serif text-gray-600 ml-2">
                    {isFloat(Number(cashPdfData?.totalAfterDiscount))
                      ? "₹" + Number(cashPdfData?.totalAfterDiscount).toFixed(2)
                      : "₹" + Number(cashPdfData?.totalAfterDiscount) + ".00" ||
                      "0.00"}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <div className="print:w-96">
                <span className=" text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                  Credited Amount in Rupees:
                </span>
                <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                  {/* {number2text(Number(creditNote?.refundedInfo?.reduce((acc: any, items: any) => {
                      return (
                        Number(acc) + Number(items?.refundedAmount)
                      )
                    }, 0)))} */}

                  {creditNote?.[0]?.refundedAmount
                    ? number2text(Number(creditNote?.[0]?.refundedAmount))
                    : number2text(Number(creditNoteList?.creditAmount))}
                </span>
              </div>
              <div className="">
                <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                  Signature
                </span>
                <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                  (
                  {cashPdfData?.refundedInfo?.[0]?.fullName
                    ?
                    cashPdfData?.refundedInfo?.[0]?.userName
                    : userSignature?.user_metadata?.fullName}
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
            <div className="flex print:max-h-[6rem] pb-2">
              <img className="print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default RefundReceipt;
