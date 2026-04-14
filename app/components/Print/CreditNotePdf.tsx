import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import styles from "../../styles/DownloadPopup.module.css";
import creditNoteService from "../../services/creditNote.service";
import {
  dateNew,
  dateNewr,
  dateNewc,
  getOrdersByOrderId,
} from "../Billing/ReUsableFunctions";
import { saveAs } from "file-saver";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import Loader from "../Billing/Loader";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { CreditFor, MedexOrderType } from "../../models/MedexOrder";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import { roundToTwo } from "../../utilities/commons";
import { dobInEpochToAge, calculateAge } from "../../utilities/commons";

const CreditNotePdf = ({
  downloadCreditNote,
  setDownloadCreditNote,
  creditNoteID,
  selectedCreditNoteItemId,
}: any) => {
  const [creditNote, setCreditNote] = useState<any>();
  const [loading, setLoading] = useState(false);
  const { orderId, authToken, creditNoteDownload }: any = useRouter().query;
  const router = useRouter();
  const [crNoteId, setCrNoteId] = useState(creditNoteID);
  const pharmacyOrdersService = new PharmacyOrdersService();
  //const creditNoteId  = router.query?.creditNoteId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [headerPref, setHeadePref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [amtAfterDiscount, setAmtAfterDiscount] = useState();
  const [ordersData, setOrdersData] = useState<any>();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo,
  );
  const { creditNoteIdDup } = useRouter().query;
  const CreditNoteID = localStorage.getItem("CreditNoteID");
  const preferencesList = useAppSelector((state: any) => state?.preferences);
  const [isCreditNoteFromValueTransfer, setIsCreditNoteFromValueTransfer] =
    useState(false);
  const [isCreditNoteFromPostBill, setIsCreditNoteFromPostBill] =
    useState(false);
  const [userSignature, setUserSignature] = useState<any>();
  const [refundedInfoState, setRefundedInfoState] = useState<any>();

  const CreditNoteData = () => {
    const data = creditNoteService
      .getCreditNoteByCreditNoteId(
        creditNoteID ? creditNoteID : creditNoteIdDup,
        authToken,
      )
      .then(async (response) => {
        setCreditNote(response?.data?.CreditNote);
        if (response?.data?.CreditNote?.creditFor === CreditFor.VALUETRANSFER) {
          setIsCreditNoteFromValueTransfer(true);
        }
        if (response?.data?.CreditNote?.creditFor === CreditFor.POSTBILL) {
          setIsCreditNoteFromPostBill(true);
        }

        let date = response?.data?.CreditNote?.createdAt;

        var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
        let unixData = new Date(dateString);

        setCreditNote((creditNote: any) => ({
          ...creditNote,
          createdAt: new Date(dateString),
        }));
        // console.log(response?.data?.CreditNote, "response?.data?.CreditNote")
        //setRefundedInfoState(response?.data?.CreditNote?.map((element: any) => element?.refundedInfo?.map((item: any) => (item))));
        setRefundedInfoState(response?.data?.CreditNote?.refundedInfo);

        let resourceId = response?.data?.CreditNote?.metaInfo?.updatedBy
          ? response?.data?.CreditNote?.metaInfo?.updatedBy
          : response?.data?.CreditNote?.metaInfo?.createdBy;
        await iamService.getSignature(resourceId, authToken).then((res) => {
          setUserSignature({ ...res?.data?.resource });
        });
      })
      .catch((err) => {
        // console.log(err);
      });
  };

  const OrdersData = () => {
    const res = ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken,
      )
      .then(async (response) => {
        if (response?.data?.order) {
          await HeaderFun(response?.data?.order?.facilityInfo?.facilityId);
          setOrdersData(response?.data?.order);
        } else {
          let result: any = await pharmacyOrdersService.getOrders({
            orderId: orderId,
          });
          await HeaderFun(result?.facilityInfo?.facilityId);
          setOrdersData(result);
        }
      })
      .catch((err) => {
        // console.log(err);
      });
  };

  const HeaderFun = async (facilityId: any) => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken,
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  // const FooterFun = async () => {
  //   const getScopes = await iamService.getPreferenceByPreferenceType(
  //     PREFERENCE_TYPES.PRINT_LOGOS,
  //     authToken
  //   );

  // };

  const PrintFun = () => {
    if (router.query.authToken) {
      window.print();
    }
  };

  // useEffect(() => {
  //   (async () => {
  //     CreditNoteData();
  //     OrdersData();
  //     HeaderFun();
  //     FooterFun();

  //     const myTimeout = setTimeout(PrintFun, 1500);

  //     {
  //       downloadCreditNote === true ? sendWindowUrl() : null;
  //     }
  //   })();
  // }, [downloadCreditNote, open, creditNoteDownload, selectedCreditNoteItemId]);

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        CreditNoteData(),
        OrdersData(),
        // HeaderFun(),
        // FooterFun(),
      ]);

      setTimeout(PrintFun, 1500);
    };

    fetchData();
  }, []);

  const sendWindowUrl = async () => {
    setLoading(true);
    let windowUrl = `${
      process.env.NEXT_PUBLIC_AUTH0_ORIGIN
    }/print/creditNotePdf?orderId=${
      orderId ? orderId : creditNoteID
    }&creditNoteId=${creditNoteID}&authToken=${exchangeToken}&creditNoteDownload=true`;

    let crNote = await blobService
      .sendWindowurl(windowUrl)

      .then((response: any) => {
        saveAs(
          response.data,
          `${creditNote?.customerInfo?.fullName}_creditNote.pdf`,
        );
        if (response?.status === 201) {
          window.close();
          setLoading(false);
          setDownloadCreditNote(false);
        }
      })
      .catch((err) => console.log(err.message));
  };

  let date, month, year;

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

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
      "Nineteen",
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
      "Ninety",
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

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    return item;
  };

  function renderReturnQuantity(item: any, type: string) {
    if (ordersData.billType !== "credit_bill") {
      let itemsList = [...item.returnedQuantityInfo].reverse();
      let returnItem = itemsList.find(
        (child: any) =>
          child.status === "approved" || child.status === "pending",
      );
      switch (type) {
        case "price": {
          let price = Number(item.mrp) * returnItem.refundQuantity;
          return roundToTwo(price).toFixed(2);
        }
        case "tax": {
          // let price = Number(item.mrp) * returnItem.refundQuantity;
          // if (item.discountInfo.discount > 0) {
          //   if (item.discountInfo.discountType === "PERCENTAGE") {
          //     let discountedTotal =
          //       Number(item.batchInfo.packMrp) *
          //       item.quantity *
          //       ((100 - item.discountInfo.discount) / 100);
          //     return (
          //       (discountedTotal * item.batchInfo.gstPer) /
          //       (item.batchInfo.gstPer + 100)
          //     ).toFixed(2);
          //   } else {
          //     let discountedTotal =
          //       Number(item.batchInfo.packMrp) * item.quantity -
          //       item.discountInfo.discount;
          //     return (
          //       (discountedTotal * item.batchInfo.gstPer) /
          //       (item.batchInfo.gstPer + 100)
          //     );
          //   }
          // } else {
          //   return (
          //     (price * item.batchInfo.gstPer) /
          //     (item.batchInfo.gstPer + 100)
          //   ).toFixed(2);
          // }
          return returnItem.taxAfterDiscount
        }
        case "discount": {
          let price = roundToTwo(Number(item.mrp) * returnItem.refundQuantity);
          if (item.discountInfo.discount > 0) {
            if (item.discountInfo.discountType === "PERCENTAGE") {
              return (price * (item.discountInfo.discount / 100)).toFixed(2);
            } else {
              return Number(price - returnItem.refundAmount).toFixed(2);
            }
          } else {
            return "0.00";
          }
        }
        case "total": {
          let priceAmt = Number(item.mrp) * returnItem.refundQuantity;
          if (item.discountInfo.discount > 0) {
            if (item.discountInfo.discountType === "PERCENTAGE") {
              return (
                (priceAmt * (100 - item.discountInfo.discount)) /
                100
              ).toFixed(2);
            } else {
              return (priceAmt - item.discountInfo.discount).toFixed(2);
            }
          } else {
            return (Number(item.mrp) * returnItem.refundQuantity).toFixed(2);
          }
        }
        default:
          break;
      }
    }
  }

  function renderTax(item: any, type: string) {
    let totalAmount = item.quantity * Number(item.mrp);
    let taxPercent =
      (totalAmount * Number(item.batchInfo.gstPer)) /
      (Number(item.batchInfo.gstPer) + 100);
    if (item.discountInfo.discount > 0) {
      if (item.discountInfo.discountType === "PERCENTAGE") {
        return (
          (taxPercent * (100 - item.discountInfo.discount)) /
          100
        ).toFixed(2);
      } else {
        return (
          ((totalAmount - item.discountInfo.discount) *
            Number(item.batchInfo.gstPer)) /
          (Number(item.batchInfo.gstPer) + 100)
        ).toFixed(2);
      }
    } else {
      return taxPercent.toFixed(2);
    }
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
                        <div className="  print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            height={80}
                            value={creditNote?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>
                      {isCreditNoteFromValueTransfer ? (
                        ordersData?.orderType ===
                        MedexOrderType.CORPORATE_AGREEMENT ? (
                          <div className="text-center ml-8">
                            <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-5 font-serif">
                              Credit Note from Value Transfer
                            </div>
                          </div>
                        ) : (
                          <div className="text-center ml-8">
                            <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-5 font-serif">
                              Refund Note From Value Transfer
                            </div>
                          </div>
                        )
                      ) : isCreditNoteFromPostBill ? (
                        <div className="text-center ml-8">
                          <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-5 font-serif">
                            Refund Note From Post Bill
                          </div>
                        </div>
                      ) : ordersData?.orderType ===
                          MedexOrderType.CORPORATE_AGREEMENT ||
                        creditNote?.transactionRequestedMode ===
                          "Pharmacy-Credit-Bill" ? (
                        <div className="text-center ml-8">
                          <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-5 font-serif">
                            Credit Note
                          </div>
                        </div>
                      ) : (
                        <div className="text-center ml-8">
                          <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-5 font-serif">
                            Refund Note
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="lg:pt-6 print:pt-3">
                      <div className="flex justify-between">
                        <div className="flex lg:gap-2 print:gap-1">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Contact No
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              Address
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.6rem]">
                              UHID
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
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.6rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                              {ordersData?.customerInfo?.fullName
                                ? ordersData?.customerInfo?.fullName
                                : ordersData?.customerInfo?.appUserInfo
                                      ?.fullName
                                  ? ordersData?.customerInfo?.appUserInfo
                                      ?.fullName
                                  : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {calculateAge(
                                ordersData?.customerInfo?.appUserInfo?.ageDay,
                                ordersData?.customerInfo?.appUserInfo?.ageMonth,
                                ordersData?.customerInfo?.appUserInfo?.ageYear,
                              )
                                ? calculateAge(
                                    ordersData?.customerInfo?.appUserInfo
                                      ?.ageDay,
                                    ordersData?.customerInfo?.appUserInfo
                                      ?.ageMonth,
                                    ordersData?.customerInfo?.appUserInfo
                                      ?.ageYear,
                                  )
                                : "0"}{" "}
                              /{" "}
                              {ordersData?.customerInfo?.gender
                                ? ordersData?.customerInfo?.gender
                                : ordersData?.customerInfo?.appUserInfo?.gender
                                  ? ordersData?.customerInfo?.appUserInfo
                                      ?.gender
                                  : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {ordersData?.customerInfo?.phone
                                ? ordersData?.customerInfo?.phone
                                : ordersData?.customerInfo?.appUserInfo
                                      ?.mobileNumber
                                  ? ordersData?.customerInfo?.appUserInfo
                                      ?.mobileNumber
                                  : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] capitalize font-serif">
                              {" "}
                              {ordersData?.customerInfo?.address
                                ? ordersData?.customerInfo?.address
                                : ordersData?.customerInfo?.appUserInfo
                                      ?.temporaryAddress?.address ===
                                    "undefined"
                                  ? "--"
                                  : ordersData?.customerInfo?.appUserInfo
                                      ?.temporaryAddress?.address}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {ordersData?.customerInfo?.appUserDisplayId
                                ? ordersData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                          </div>
                        </div>
                        <div className="flex lg:gap-2 print:gap-1">
                          <div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Bill No.
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              CreditNote Id.
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Created Date
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Referred by
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.6rem] font-serif">
                              Center
                            </div>
                            {ordersData?.orderType ===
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
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.6rem]">
                                :
                              </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {ordersData?.orderBillId
                                ? ordersData?.orderBillId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {creditNote?.creditNoteDisplayId
                                ? creditNote?.creditNoteDisplayId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {moment(creditNote?.createdAt).format("lll")}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {" "}
                              {ordersData?.referralInfo?.referralName
                                ? ordersData?.referralInfo?.referralName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.6rem] font-serif">
                              {ordersData?.facilityInfo?.facilityName
                                ? ordersData?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                            {ordersData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.6rem] font-serif">
                                {ordersData?.employerInfo?.employeeId
                                  ? ordersData?.employerInfo?.employeeId
                                  : "--"}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div>
                        <table className="w-full">
                          <thead className=" border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="text-left font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                #
                              </th>
                              <th className=" text-left break-words font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Total Item Details
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Unit Price
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Qty
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Price
                              </th>
                              {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                  Discount Amt
                                </th>
                              )}
                              {ordersData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <th
                                  scope="col"
                                  className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif"
                                >
                                  Sponsored Amt (%)
                                </th>
                              ) : null}
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Tax Amt
                              </th>
                              <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {ordersData?.lineItems?.map(
                              (item: any, index: number) => (
                                //item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)
                                <tr key={index}>
                                  <td className="text-left font-serif  lg:text-xs print:text-[.6rem]">
                                    {index + 1}
                                  </td>
                                  <td className="text-left w-64 break-words  font-serif  lg:text-xs print:text-[.6rem]">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                  </td>
                                  <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                    {(isFloat(item?.unitPrice)
                                      ? (item?.unitPrice).toFixed(2)
                                      : item?.unitPrice + ".00") || "0.00"}
                                  </td>
                                  <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>
                                  <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                    {ordersData?.orderType.includes(
                                      "pharmacy",
                                    ) ? (
                                      <>
                                        {(
                                          Number(item.mrp) * item.quantity
                                        ).toFixed(2)}
                                      </>
                                    ) : (
                                      <>
                                        {isFloat(item?.price)
                                          ? (item?.price).toFixed(2)
                                          : item?.price + ".00" || "0.00"}
                                      </>
                                    )}
                                  </td>
                                  {ordersData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                    <td className="text-right pl-2 lg:text-xs print:text-[.6rem]  font-serif">
                                      {ordersData?.orderType.includes(
                                        "pharmacy",
                                      ) ? (
                                        <>
                                          {Number(
                                            item?.netValue -
                                              item?.totalAfterDiscount,
                                          ).toFixed(2)}
                                        </>
                                      ) : (
                                        <>
                                          {isFloat(
                                            item?.netValue -
                                              item?.totalAfterDiscount,
                                          )
                                            ? Number(
                                                item?.netValue -
                                                  item?.totalAfterDiscount,
                                              ).toFixed(2)
                                            : item?.netValue -
                                                  item?.totalAfterDiscount >
                                                0
                                              ? Number(
                                                  item?.netValue -
                                                    item?.totalAfterDiscount,
                                                ) + ".00"
                                              : "0.00"}
                                        </>
                                      )}
                                    </td>
                                  )}
                                  {ordersData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                    <td className="text-right pl-2  lg:text-xs print:text-[.6rem] font-serif">
                                      {isFloat(Number(item?.sponsorshipAmount))
                                        ? Number(
                                            item?.sponsorshipAmount,
                                          ).toFixed(2)
                                        : Number(item?.sponsorshipAmount) +
                                            ".00" || "0.00"}
                                      <span>
                                        ({item?.sponsorshipInfo?.sponsorship}%)
                                      </span>
                                    </td>
                                  ) : null}
                                  <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                    {ordersData?.orderType.includes(
                                      "pharmacy",
                                    ) ? (
                                      renderTax(item, "tax")
                                    ) : (
                                      <>
                                        {isFloat(Number(item?.taxAmount))
                                          ? Number(item?.taxAmount).toFixed(2)
                                          : Number(item?.taxAmount) + ".00" ||
                                            "0.00"}
                                      </>
                                    )}
                                  </td>
                                  <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                    {isFloat(Number(item?.totalAfterDiscount))
                                      ? Number(
                                          item?.totalAfterDiscount,
                                        ).toFixed(2)
                                      : Number(item?.totalAfterDiscount) +
                                          ".00" || "0.00"}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                        {ordersData?.billType !== "credit_bill" && (
                          <div className="pt-3">
                            <table className="w-full">
                              <thead className=" border-t-2 border-b-2 border-gray-800">
                                <tr>
                                  <th className="text-left font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                    #
                                  </th>
                                  <th className="text-left font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                    {isCreditNoteFromValueTransfer
                                      ? "Value Transferred Items"
                                      : isCreditNoteFromPostBill
                                        ? "PostBill Items"
                                        : ordersData?.orderType.includes(
                                              "pharmacy",
                                            )
                                          ? "Returned Item Details"
                                          : "Cancelled Item Details"}
                                  </th>
                                  <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                    Unit Price
                                  </th>
                                  <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                    Qty
                                  </th>
                                  <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                    Price
                                  </th>
                                  {ordersData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                    <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                      Discount Amt
                                    </th>
                                  )}
                                  {ordersData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? (
                                    <th
                                      scope="col"
                                      className="pl-2 text-right font-semibold lg:text-xs print:text-[.6rem] font-serif"
                                    >
                                      Sponsored Amt (%)
                                    </th>
                                  ) : null}
                                  <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                    Tax Amt
                                  </th>
                                  <th className="text-right font-semibold lg:text-xs print:text-[.6rem] font-serif">
                                    Net Value
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {creditNote?.lineItems?.map(
                                  (item: any, index: number) => (
                                    //item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)

                                    <tr key={index}>
                                      <td className="text-left font-serif  lg:text-xs print:text-[.6rem]">
                                        {index + 1}
                                      </td>
                                      <td className="text-left w-64 break-words  font-serif  lg:text-xs print:text-[.6rem]">
                                        {item?.itemName
                                          ? underscoreWordBreak(item?.itemName)
                                          : "--"}
                                      </td>
                                      <td className="text-right font-serif   lg:text-xs print:text-[.6rem]">
                                        {(isFloat(Number(item?.unitPrice))
                                          ? Number(item?.unitPrice).toFixed(2)
                                          : Number(item?.unitPrice) + ".00") ||
                                          "0.00"}
                                      </td>
                                      <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                        {ordersData?.orderType.includes(
                                          "pharmacy",
                                        )
                                          ? ordersData?.billType ===
                                            "credit_bill"
                                            ? item.quantity
                                            : item?.returnedQuantityInfo?.[
                                                item?.returnedQuantityInfo
                                                  ?.length - 1
                                              ]?.refundQuantity
                                          : item?.quantity
                                            ? item?.quantity
                                            : "--"}
                                      </td>
                                      <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                        {ordersData?.orderType.includes(
                                          "pharmacy",
                                        ) ? (
                                          <>
                                            {renderReturnQuantity(
                                              item,
                                              "price",
                                            )}
                                          </>
                                        ) : (
                                          <>
                                            {isFloat(Number(item?.price))
                                              ? Number(item?.price).toFixed(2)
                                              : Number(item?.price) + ".00" ||
                                                "0.00"}
                                          </>
                                        )}
                                      </td>
                                      {ordersData?.orderType ===
                                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                        <td className="text-right pl-2 lg:text-xs print:text-[.6rem]  font-serif">
                                          {ordersData?.orderType.includes(
                                            "pharmacy",
                                          ) ? (
                                            <>
                                              {renderReturnQuantity(
                                                item,
                                                "discount",
                                              )}
                                            </>
                                          ) : (
                                            <>
                                              {isFloat(
                                                item?.netValue -
                                                  item?.totalAfterDiscount,
                                              )
                                                ? Number(
                                                    item?.netValue -
                                                      item?.totalAfterDiscount,
                                                  ).toFixed(2)
                                                : item?.netValue -
                                                      item?.totalAfterDiscount >
                                                    0
                                                  ? Number(
                                                      item?.netValue -
                                                        item?.totalAfterDiscount,
                                                    ) + ".00"
                                                  : "0.00"}
                                            </>
                                          )}
                                        </td>
                                      )}
                                      {ordersData?.orderType ===
                                      MedexOrderType.CORPORATE_AGREEMENT ? (
                                        <td className="text-right pl-2  lg:text-xs print:text-[.6rem] font-serif">
                                          {isFloat(
                                            Number(item?.sponsorshipAmount),
                                          )
                                            ? Number(
                                                item?.sponsorshipAmount,
                                              ).toFixed(2)
                                            : Number(item?.sponsorshipAmount) +
                                                ".00" || "0.00"}
                                          <span>
                                            (
                                            {item?.sponsorshipInfo?.sponsorship}
                                            %)
                                          </span>
                                        </td>
                                      ) : null}
                                      <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                        {ordersData?.orderType.includes(
                                          "pharmacy",
                                        ) ? (
                                          <>
                                            {renderReturnQuantity(item, "tax")}
                                          </>
                                        ) : (
                                          <>
                                            {isFloat(Number(item?.taxAmount))
                                              ? Number(item?.taxAmount).toFixed(
                                                  2,
                                                )
                                              : Number(item?.taxAmount) +
                                                  ".00" || "0.00"}
                                          </>
                                        )}
                                      </td>
                                      <td className="text-right font-serif  lg:text-xs print:text-[.6rem]">
                                        {ordersData?.orderType.includes(
                                          "pharmacy",
                                        ) ? (
                                          <>
                                            {renderReturnQuantity(
                                              item,
                                              "total",
                                            )}
                                          </>
                                        ) : (
                                          <>
                                            {isFloat(
                                              Number(item?.totalAfterDiscount),
                                            )
                                              ? Number(
                                                  item?.totalAfterDiscount,
                                                ).toFixed(2)
                                              : Number(
                                                  item?.totalAfterDiscount,
                                                ) + ".00" || "0.00"}
                                          </>
                                        )}
                                      </td>
                                    </tr>
                                  ),
                                )}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                      <div className="flex justify-between lg:mt-6 print:pt-2 break-inside-avoid">
                        <div>
                          <div className="flex">
                            {ordersData?.payments?.length ? (
                              <>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 pr-5 border-gray-800">
                                  Payments
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-3 lg:pr-16 print:pr-20 border-gray-800">
                                  Receipt No
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 lg:pr-16 print:pr-14 ml-4 border-gray-800">
                                  Mode
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-2 pr-5 border-gray-800">
                                  Amount
                                </div>
                              </>
                            ) : null}
                          </div>
                          {ordersData?.payments?.length ? (
                            <>
                              <div className=" lg:text-xs print:text-[.6rem] font-serif font-semibold text-left">
                                Settlement
                              </div>
                              {ordersData?.payments?.map(
                                (data: any, idx: any) => (
                                  <div key={idx} className="flex mt-2">
                                    <div className=" lg:text-xs print:text-[.6rem] font-serif text-left">
                                      {dateNew(data?.paymentDate)
                                        ? dateNew(data?.paymentDate)
                                        : "-"}
                                    </div>
                                    <div className="lg:pl-8 print:pl-8 lg:w-40 print:w-40 lg:text-xs print:text-[.6rem] font-serif text-left">
                                      {data?.paymentDisplayId
                                        ? data?.paymentDisplayId
                                        : "--"}
                                    </div>
                                    <div className="lg:w-20 print:w-16  pl-3 lg:text-xs print:text-[.6rem] break-words font-serif text-left">
                                      {data?.paymentMethod ===
                                      "medex_patientDeposit"
                                        ? "Deposit"
                                        : data?.paymentMethod || "--"}
                                    </div>
                                    <div className="lg:pl-2 w-20  justify-end lg:text-xs print:text-[.6rem] font-serif text-right">
                                      {isFloat(
                                        Number(data?.paymentAmount / 100),
                                      )
                                        ? Number(
                                            data?.paymentAmount / 100,
                                          ).toFixed(2)
                                        : Number(data?.paymentAmount) / 100 +
                                            ".00" || "0.00"}
                                    </div>
                                  </div>
                                ),
                              )}
                            </>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex justify-between break-inside-avoid lg:pt-6 print:pt-2">
                        <div>
                          <div className="flex">
                            <>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 pr-4 border-gray-800">
                                Client Type
                              </div>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-3 lg:pr-16 print:pr-16 border-gray-800">
                                Receipt No
                              </div>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 lg:pr-16 print:pr-14 ml-4 border-gray-800">
                                Mode
                              </div>
                              <div className="border-t-2 font-semibold lg:text-xs print:text-[.6rem] font-serif border-b-2 ml-2 pr-5 border-gray-800">
                                Credited Amount
                              </div>
                            </>
                          </div>
                          <div className=" lg:text-xs print:text-[.6rem] font-serif font-semibold text-left">
                            {creditNote?.transactionRequestedMode ===
                            "Pharmacy-Credit-Bill"
                              ? "Credit"
                              : "Refund"}
                          </div>
                          {/* {console.log(refundedInfoState, "refundedInfoState")} */}
                          {refundedInfoState?.length ? (
                            refundedInfoState?.map((context: any) => (
                              <div className="flex lg:pt-2 print:pt-1">
                                <div className=" pl-1 w-18 font-serif lg:text-xs print:text-[.6rem] text-start">
                                  {creditNote?.creditTo?.clientType
                                    ? creditNote?.creditTo?.clientType
                                    : creditNote?.transactionRequestedMode ===
                                        "Pharmacy-Credit-Bill"
                                      ? "Pharmacy Self Credit Bill"
                                      : "--"}
                                </div>
                                <div className="pl-10 w-36 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                                  {context?.transactionDisplayId
                                    ? context?.transactionDisplayId
                                    : " "}
                                </div>
                                <div className="print:pl-7 lg:pl-10 w-24 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                                  {context?.paymentGateway ===
                                  "medex_patientDeposit"
                                    ? "Deposit"
                                    : context?.paymentGateway}
                                </div>
                                <div className="print:pl-8 lg:pl-10 lg:text-xs print:text-[.6rem] font-serif text-right">
                                  {isFloat(Number(context?.refundedAmount))
                                    ? Number(context?.refundedAmount).toFixed(2)
                                    : Number(context?.refundedAmount) + ".00" ||
                                      "0.00"}
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="flex lg:pt-2 print:pt-1">
                              <div className=" pl-1 w-18 font-serif lg:text-xs print:text-[.6rem] text-start">
                                {creditNote?.creditTo?.clientType
                                  ? creditNote?.creditTo?.clientType
                                  : creditNote?.transactionRequestedMode ===
                                      "Pharmacy-Credit-Bill"
                                    ? "Pharmacy Self Credit Bill"
                                    : "--"}
                              </div>
                              <div className="pl-10 w-36 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                                {creditNote?.creditNoteDisplayId
                                  ? creditNote?.creditNoteDisplayId
                                  : "--"}
                              </div>
                              <div className="print:pl-7 lg:pl-10 w-24 break-words font-serif lg:text-xs print:text-[.6rem] text-start">
                                {creditNote?.refundedInfo?.map(
                                  (item: any, idx: any) =>
                                    idx === creditNote?.refundedInfo?.length - 1
                                      ? item?.refundedMode
                                        ? item?.refundedMode ===
                                          "medex_patientDeposit"
                                          ? "Deposit"
                                          : item?.refundedMode
                                        : "--"
                                      : item?.refundedMode ===
                                          "medex_patientDeposit"
                                        ? "Deposit" + " "
                                        : item?.refundedMode + ",",
                                )}
                              </div>
                              <div className="print:pl-8 lg:pl-10 lg:text-xs print:text-[.6rem] font-serif text-right">
                                {isFloat(Number(creditNote?.creditAmount))
                                  ? Number(creditNote?.creditAmount).toFixed(2)
                                  : Number(creditNote?.creditAmount) + ".00" ||
                                    "0.00"}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex lg:m-2 print:pt-1">
                          <div className="flex">
                            <div className="ml-2">
                              <div className="lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                                Total Amount
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                                Total After Discount
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] text-left font-serif font-bold  text-gray-800 font-serif">
                                Credit Amount
                              </div>
                            </div>
                            <div className="ml-2">
                              <div className="lg:text-xs print:text-[.6rem] font-serif text-gray-800 font-serif">
                                :
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif text-gray-800 font-serif">
                                :
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] font-serif text-gray-800 font-serif">
                                :
                              </div>
                            </div>
                            <div className="">
                              <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-2">
                                {ordersData?.orderType.includes("pharmacy") ? (
                                  <>{(ordersData?.totalAmount).toFixed(2)}</>
                                ) : (
                                  <>
                                    {creditNote?.totalAmount
                                      ? isFloat(Number(creditNote?.totalAmount))
                                        ? Number(
                                            creditNote?.totalAmount,
                                          ).toFixed(2)
                                        : Number(creditNote?.totalAmount) +
                                          ".00"
                                      : "0.00"}
                                  </>
                                )}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-2">
                                {ordersData?.orderType.includes("pharmacy") ? (
                                  <>
                                    {(ordersData?.totalAfterDiscount).toFixed(
                                      2,
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {creditNote?.totalAfterDiscount
                                      ? isFloat(
                                          Number(
                                            creditNote?.totalAfterDiscount,
                                          ),
                                        )
                                        ? Number(
                                            creditNote?.totalAfterDiscount,
                                          ).toFixed(2)
                                        : Number(
                                            creditNote?.totalAfterDiscount,
                                          ) + ".00"
                                      : "0.00"}
                                  </>
                                )}
                              </div>
                              <div className="lg:text-xs print:text-[.6rem] text-right font-serif text-gray-600 ml-2">
                                {isFloat(Number(creditNote?.creditAmount))
                                  ? Number(creditNote?.creditAmount).toFixed(2)
                                  : Number(creditNote?.creditAmount) + ".00" ||
                                    "0.00"}
                                {/* {item?.totalAfterDiscount ? Math.round(item?.totalAfterDiscount) : "--"} */}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between lg:pt-5 print:pt-1 break-inside-avoid">
                        <div className="print:w-96">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                            Credited Amount in Rupees:
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            {number2text(Number(creditNote?.creditAmount))}
                          </span>
                        </div>
                        <div className="lg:text-xs print:text-[.6rem] font-serif">
                          <span className="font-semibold text-gray-black font-serif lg:text-xs print:text-[.6rem]">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.6rem] font-serif">
                            (
                            {userSignature?.user_metadata?.fullName
                              ? userSignature?.user_metadata?.fullName
                              : "--"}
                            {/* {ordersData?.metaInfo?.user_metadata?.fullName
                              ? ordersData?.metaInfo?.user_metadata?.fullName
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
                <th>
                  <div className="empty-footer">&nbsp;</div>
                </th>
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

export default CreditNotePdf;
