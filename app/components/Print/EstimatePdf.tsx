import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import { saveAs } from "file-saver";
import styles from "../../styles/DownloadPopup.module.css";
import Loader from "../Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";
import { dateNew } from "../Billing/ReUsableFunctions";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import creditNoteService from "../../services/creditNote.service";

const EstimatePdf = ({
  downloadEstimate,
  setDownloadEstimate,
  orderID,
}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;
  const orderId = router.query?.orderID;
  const ID = router.query?.orderId;
  //const authToken = router.query?.authToken;

  const exchangeToken = localStorage.getItem("exchangeToken");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [estimateData, setEstimateData] = useState<any>("");
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [creditNote, setCreditNote] = useState<any>();
  const [cancelledItemsFromOrders, setCancelledItemsFromOrders] =
    useState(false);
  const [userSignature, setUserSignature] = useState<any>();
  const [creditNoteLineItemData, setCreditNoteLineItemData] = useState<any>();
  const [totalCreditAmt, setTotalCreditAmt] = useState<any>();

  const preferencesList = useAppSelector((state: any) => state?.preferences);

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  let date, month, year;
  let localTotalPaidAmount = 0;

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  const EstimatePdfData = () => {
    if (router.query?.orderID) {
      const data = async () => {
        const res = await ordersService.getOrderByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        );
        let resourceId = res?.data?.order?.metaInfo?.updatedBy
        await HeaderFun(res?.data?.order?.facilityInfo?.facilityId);
        if (resourceId) {
          const sig = iamService.getSignature(resourceId).then((res) => {
            // console.log(res?.data?.resource, "thisResponseFronSig")
            setUserSignature(res?.data?.resource)
          })
            .catch((err) => {
              // console.log(err);
            });
        }
        setEstimateData(res?.data?.order);
      };
      data();
    } else {
      const data = async () => {
        const res = await ordersService.getOrderByOrderId(
          orderID,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        );
        let resourceId = res?.data?.order?.metaInfo?.updatedBy
        if (resourceId) {
          const sig = iamService.getSignature(resourceId).then((res) => {
            // console.log(res?.data?.resource, "thisResponseFronSig")
            setUserSignature(res?.data?.resource)
          })
            .catch((err) => {
              // console.log(err);
            });
        }
        setEstimateData(res?.data?.order);
      };
      data();
    }
  };

  const CreditNoteData = async () => {
    const data = await creditNoteService
      .creditnoteByOrderId(orderId, authToken)
      .then((response) => {
        setCreditNote(response?.data?.CreditNote);
        setCreditNoteLineItemData(
          response?.data?.CreditNote?.flatMap((item: any) => item.lineItems)
        );
        setTotalCreditAmt(
          response?.data?.CreditNote?.map((Amount: any) =>
            Number(Amount?.creditAmount)
          ).reduce((sum: any, creditAmount: any) => sum + creditAmount)
        );
      })
      .catch((err) => {
        // console.log(err);
      });
  };

  const HeaderFun = async (facilityId: any) => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken, facilityId
    );
    // console.log(getScopes?.preferenceInfo?.headerLogo, "getScopes?.preferenceInfo?.footerLogo")
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  // const FooterFun = async () => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS,
  //     authToken
  //   );
  //   console.log(getScopes?.preferenceInfo?.footerLogo, "getScopes?.preferenceInfo?.footerLogo")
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
        EstimatePdfData(),
        CreditNoteData(),
        // HeaderFun(),
        // FooterFun(),
      ]);

      setTimeout(PrintFun, 1500);
    };

    fetchData();
  }, []);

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

  if (estimateData?.payments) {
    localTotalPaidAmount = estimateData?.payments?.reduce(
      (accumulator: any, item: any) => {
        // console.log(
        //   Number(accumulator) + Number(item?.paymentAmount / 100),
        //   "accumulator"
        // );
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    return item;
  };

  const beforePrint = () => {
    let printContents: any = document.getElementById("data")?.innerHTML;
    let originalContent = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.onafterprint = () => {
      document.body.innerHTML = originalContent;
    };
  };

  window.onbeforeprint = beforePrint;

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

  // console.log(totalCreditAmt, "totalCreditAmt");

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
          <table className="w-full ">
            <thead className="">
              <tr>
                <td>
                  <div className="empty-header">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody className="">
              <tr>
                <td>
                  <div className="">
                    <div className="flex flex-col">
                      <div className="flex-col ">
                        <div className="print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            height={80}
                            // value="098123"
                            value={estimateData?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>
                      <div className="text-center ml-8">
                        <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-4 font-serif">
                          Estimate Bill
                        </div>
                      </div>
                    </div>
                    <div className="">
                      <div className="lg:mt-5 print:pt-4 flex gap-2 justify-between">
                        <div className="flex lg:gap-2 print:gap-1">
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

                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.6rem]">
                                Corporate
                              </div>
                            ) : null}
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.6rem]">
                                Plan
                              </div>
                            ) : null}
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Address
                            </div>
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

                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                            ) : null}
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                            ) : null}
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                              {estimateData?.customerInfo?.fullName
                                ? estimateData?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {getAgeFromEpoch(
                                dateNew(estimateData?.customerInfo?.dobInEpoch)
                              )
                                ? getAgeFromEpoch(
                                  dateNew(
                                    estimateData?.customerInfo?.dobInEpoch
                                  )
                                )
                                : "--"}{" "}
                              /{" "}
                              {estimateData?.customerInfo?.gender
                                ? estimateData?.customerInfo?.gender
                                : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {estimateData?.customerInfo?.phone
                                ? estimateData?.customerInfo?.phone
                                : "--"}
                            </div>

                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                                {" "}
                                {estimateData?.employerInfo?.employerName
                                  ? estimateData?.employerInfo?.employerName
                                  : "--"}
                              </div>
                            ) : null}
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                                {" "}
                                {estimateData?.lineItems?.[0]?.agreementInfo
                                  ?.aggrementName
                                  ? estimateData?.lineItems?.[0]?.agreementInfo
                                    ?.aggrementName
                                  : "--"}
                              </div>
                            ) : null}
                            <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                              {" "}
                              {(estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.location && estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.location?.trim() !== "") ?
                                estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.location + "," + estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.area + "," + estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.city + "," + estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.state :
                                estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.area + "," + estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.city + "," + estimateData?.customerInfo?.appUserInfo?.temporaryAddress?.state
                              }
                            </div>
                          </div>
                        </div>
                        <div className="w-max lg:mr-8 flex lg:gap-2 print:gap-1 pr-4">
                          <div className="w-max">
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              UHID
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Referred by
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Center
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Emp No/Auth Code
                            </div>
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Prescribed Doctor
                              </div>
                            )}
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
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {estimateData?.customerInfo?.appUserDisplayId
                                ? estimateData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {" "}
                              {estimateData?.referralInfo?.referralName
                                ? estimateData?.referralInfo?.referralName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {estimateData?.facilityInfo?.facilityName
                                ? estimateData?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {" "}
                              {estimateData?.employerInfo?.employeeId
                                ? estimateData?.employerInfo?.employeeId
                                : "--"}
                            </div>
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="lg:text-xs print:text-[.6rem] print:lowercase font-serif">
                                {estimateData?.prescribedInfo?.doctorName
                                  ? estimateData?.prescribedInfo?.doctorName
                                  : "--"}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div>
                        <table className=" w-full lg:mt-3">
                          <thead className=" w-full border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-semibold font-serif lg:text-xs print:text-[.6rem] pt-1">
                                #
                              </th>
                              <th className="pl-2 font-semibold text-left lg:text-xs print:text-[.6rem] font-serif">
                                Department
                              </th>
                              <th className="break-words pl-2 font-semibold text-left lg:text-xs print:text-[.6rem] font-serif">
                                Description of Service
                              </th>
                              <th className="pl-2 font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                SAC Code
                              </th>
                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Unit Price
                              </th>
                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Qty
                              </th>
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                  Discount Amt
                                </th>
                              )}
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <th
                                  scope="col"
                                  className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif"
                                >
                                  Sponsored Amt (%)
                                </th>
                              ) : null}
                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Gross Value
                              </th>

                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Tax
                              </th>
                              <th className=" pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody className="">
                            {estimateData?.lineItems?.map(
                              (item: any, index: number) => (
                                <tr key={index}>
                                  <td className=" lg:text-xs print:text-[.6rem] font-serif text-center">
                                    {index + 1}
                                  </td>
                                  <td className="pl-2 lg:text-xs print:text-[.6rem] text-left break-words font-serif">
                                    {item?.chargeHeadInfo?.chargeHeadName
                                      ? item?.chargeHeadInfo?.chargeHeadName
                                      : "--"}
                                  </td>
                                  <td className="break-words pl-2 lg:text-xs print:text-[.6rem] text-left font-serif">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                  </td>
                                  <td className="text-center pl-2 flex-start lg:pt-3 lg:text-xs print:text-[.6rem] font-serif">
                                    {item?.group?.sacNumber
                                      ? item?.group?.sacNumber
                                      : "--"}
                                  </td>
                                  <td className="lg:pt-3 pl-2 text-right lg:text-xs print:text-[.6rem] font-serif">
                                    {isFloat(Number(item?.unitPrice))
                                      ? Number(item?.unitPrice).toFixed(2)
                                      : Number(item?.unitPrice) + ".00" ||
                                      "0.00"}
                                  </td>
                                  <td className="lg:pt-3 pl-2 text-right lg:text-xs print:text-[.6rem] font-serif">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>

                                  {/* {console.log(item?.totalAfterDiscount, "registrationfeewaveoff")} */}

                                  {estimateData?.orderType ===
                                    MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                    <td className="text-right pl-2 lg:pt-3 lg:text-xs print:text-[.6rem] font-serif">

                                      {isFloat(
                                        item?.discountAmount
                                      )
                                        ? Number(
                                          item?.discountAmount
                                        ).toFixed(2)
                                        : item?.discountAmount >
                                          0
                                          ? item?.discountAmount +
                                          ".00"
                                          : "0.00"}
                                      {/* {isFloat(item?.price -
                                        item?.totalAfterDiscount
                                      )
                                        ? Number(item?.price -
                                          item?.totalAfterDiscount
                                        ).toFixed(2)
                                        :
                                        item?.price - item?.totalAfterDiscount >
                                          0
                                          ? Number(
                                            item?.price - item?.totalAfterDiscount
                                          ) + ".00"
                                          : "0.00"} */}
                                    </td>
                                  )}
                                  {console.log(`estimateData`, estimateData)}
                                  {estimateData?.orderType ===
                                    MedexOrderType.CORPORATE_AGREEMENT ? (
                                    <td className="text-right pl-2 lg:pt-3 lg:text-xs print:text-[.6rem] font-serif">
                                      {isFloat(item?.sponsorshipAmount)
                                        ? Number(
                                          item?.sponsorshipAmount
                                        ).toFixed(2)
                                        : Number(item?.sponsorshipAmount) +
                                        ".00" || "0.00"}
                                      <span>
                                        ({item?.sponsorshipInfo?.sponsorship}%)
                                      </span>
                                    </td>
                                  ) : null}
                                  {
                                    <td className=" pl-2 lg:pt-3 text-right lg:text-xs print:text-[.6rem] font-serif">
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
                                        : Number(
                                          item?.unitPrice * item?.quantity -
                                          (item?.priceAfterDiscount
                                            ? item?.price -
                                            item?.priceAfterDiscount
                                            : item?.price - item?.price)
                                        ) + ".00" || "0.00"}
                                    </td>
                                  }

                                  <td className="text-right pl-2 lg:pt-3 lg:text-xs print:text-[.6rem] font-serif">
                                    {isFloat(
                                      Number(
                                        item?.taxAfterDiscount
                                          ? item?.taxAfterDiscount
                                          : item?.taxAmount
                                      )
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
                                  <td className="pl-2 lg:pt-3 text-right break-words lg:text-xs print:text-[.6rem] font-serif">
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
                      {estimateData?.payments?.length ? (
                        <div className="flex justify-between pt-2 break-inside-avoid lg:mt-6">
                          <div className="">
                            <div className="flex">
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.6rem] border-b-2 lg:ml-3 print:ml-1 pr-1 border-gray-800">
                                S.No
                              </div>
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.6rem] border-b-2 lg:ml-3 print:ml-1 pr-8 border-gray-800">
                                Bill Paid
                              </div>
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.6rem] border-b-2 lg:ml-3 print:ml-1 lg:pr-20 print:pr-[2.5rem] border-gray-800">
                                Payment Mode
                              </div>
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.6rem] border-b-2 lg:ml-3 print:ml-1 pr-1  border-gray-800">
                                Payment Status
                              </div>
                            </div>
                            {estimateData?.payments?.map(
                              (item: any, index: number) => (
                                <div key={index} className="flex mt-2 ">
                                  <div className=" font-serif lg:ml-6 print:ml-[.5rem] lg:text-xs print:text-[.6rem]">
                                    {index + 1}
                                  </div>
                                  <div className=" text-right lg:w-20 print:w-[4.5rem] justify-end  font-serif lg:text-xs print:text-[.6rem]">
                                    {isFloat(Number(item?.paymentAmount) / 100)
                                      ? Number(
                                        item?.paymentAmount / 100
                                      ).toFixed(2)
                                      : Number(item?.paymentAmount / 100) +
                                      ".00" || "0.00"}
                                  </div>
                                  <div className=" font-serif lg:pl-16 print:pl-[2rem] break-words  lg:w-56 print:w-[9rem] lg:text-xs print:text-[.6rem]">
                                    {item?.paymentMethod
                                      ? item?.paymentMethod
                                      : "--"}
                                  </div>
                                  <div className="font-serif capitalize lg:text-xs print:text-[.6rem]">
                                    {item?.paymentStatus
                                      ? item?.paymentStatus
                                      : "--"}
                                  </div>
                                </div>
                              )
                            )}
                          </div>

                          <div className="flex lg:m-2 print:mt-3">
                            <div className="flex break-inside-avoid">
                              <div className="">
                                <div className="lg:text-xs print:text-[.6rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Total Amount
                                </div>
                                <div className="lg:text-xs print:text-[.6rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Amt After Discount
                                </div>
                                <div className="lg:text-xs print:text-[.6rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Amount Paid
                                </div>
                                <div className="lg:text-xs print:text-[.6rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Amount Due
                                </div>
                                {creditNote?.length ? (
                                  <div className="lg:text-xs print:text-[.6rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                    Credited Amount
                                  </div>
                                ) : null}
                              </div>
                              <div className="">
                                <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                                <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                                <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                                <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                                {creditNote?.length ? (
                                  <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                    :
                                  </div>
                                ) : null}
                              </div>
                              <div className="">
                                <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(Number(estimateData?.totalAmount))
                                    ? Number(estimateData?.totalAmount).toFixed(
                                      2
                                    )
                                    : Number(estimateData?.totalAmount) +
                                    ".00" || "0.00"}
                                </div>
                                <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(
                                    Number(estimateData?.totalAfterDiscount)
                                  )
                                    ? Number(
                                      estimateData?.totalAfterDiscount
                                    ).toFixed(2)
                                    : Number(estimateData?.totalAfterDiscount) +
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
                                    Number(
                                      estimateData?.dueAmount
                                        ? estimateData?.dueAmount
                                        : estimateData?.totalAfterDiscount -
                                          localTotalPaidAmount
                                          ? estimateData?.totalAfterDiscount -
                                          localTotalPaidAmount
                                          : estimateData?.customerToPay
                                    )
                                  )
                                    ? Number(
                                      estimateData?.dueAmount
                                        ? estimateData?.dueAmount
                                        : estimateData?.totalAfterDiscount -
                                          localTotalPaidAmount
                                          ? estimateData?.totalAfterDiscount -
                                          localTotalPaidAmount
                                          : estimateData?.customerToPay
                                    ).toFixed(2)
                                    : Number(
                                      estimateData?.dueAmount
                                        ? estimateData?.dueAmount
                                        : estimateData?.totalAfterDiscount -
                                          localTotalPaidAmount
                                          ? estimateData?.totalAfterDiscount -
                                          localTotalPaidAmount
                                          : estimateData?.customerToPay
                                    ) + ".00" || "0.00"}
                                </div>
                                {creditNote?.length ? (
                                  <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                                    {isFloat(Number(totalCreditAmt))
                                      ? Number(totalCreditAmt)?.toFixed(2)
                                      : Number(totalCreditAmt) + ".00 " ||
                                      "0.00"}
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex break-inside-avoid justify-end lg:mt-3 print:pt-2">
                          <div className="flex">
                            <div className="">
                              <div className="lg:text-xs print:text-[.6rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                                Total Amount
                              </div>
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.6rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Corporate Due
                                </div>
                              ) : null}

                              <div className="lg:text-xs print:text-[.6rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                                Total Discount
                              </div>

                              <div className="lg:text-xs print:text-[.6rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                Amount To Pay
                              </div>
                            </div>
                            <div className="">
                              <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                :
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                :
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif  text-gray-800 font-serif">
                                :
                              </div>
                            </div>
                            <div className="">
                              <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-1">
                                {isFloat(Number(estimateData?.totalAmount))
                                  ? Number(estimateData?.totalAmount).toFixed(2)
                                  : Number(estimateData?.totalAmount) + ".00" ||
                                  "0.00"}
                              </div>
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(
                                    Number(
                                      estimateData?.employerToPay
                                    )
                                  )
                                    ? Number(
                                      estimateData?.employerToPay
                                    ).toFixed(2)
                                    : Number(
                                      estimateData?.employerToPay
                                    ) + ".00" || "0.00"}
                                </div>
                              ) : null}

                              <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                                {isFloat(
                                  Number(
                                    estimateData?.totalAmount -
                                    estimateData?.customerToPay
                                  )
                                )
                                  ? Number(
                                    estimateData?.totalAmount -
                                    estimateData?.customerToPay
                                  ).toFixed(2)
                                  : Number(
                                    estimateData?.totalAmount -
                                    estimateData?.customerToPay
                                  ) + ".00" || "0.00"}
                              </div>

                              <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-4">
                                {isFloat(Number(estimateData?.dueAmount))
                                  ? Number(estimateData?.dueAmount).toFixed(
                                    2
                                  )
                                  : Number(estimateData?.dueAmount) +
                                  ".00" || "0.00"}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between mt-2 break-inside-avoid">
                        <div className="print:w-96">
                          <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.6rem]">
                            Amount in Rupees:
                          </span>
                          <span className="pl-2 lg:text-xs print:text-[.6rem] break-words  font-serif">
                            {/* {number2text(
                              Number(estimateData?.dueAmount ? estimateData?.dueAmount : (estimateData?.totalAfterDiscount -
                                localTotalPaidAmount
                                ? estimateData?.totalAfterDiscount -
                                localTotalPaidAmount
                                : estimateData?.customerToPay))
                          )} */}
                            {number2text(Number(estimateData?.dueAmount))}
                          </span>
                        </div>
                        <div className="lg:text-xs print:text-[.6rem]">
                          <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.6rem]">
                            Authorized Signature
                          </span>
                          {/* {console.log(estimateData, "thisEstimateData")} */}
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            (
                            {estimateData?.status === MedexOrderStatus.PENDING ?
                              userSignature?.user_metadata?.fullName
                              : estimateData?.metaInfo?.user_metadata?.fullName}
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
            <div className="flex print:max-h-[6rem] pb-2 ">
              <img className="print:w-[49rem]" src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EstimatePdf;
