import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { dateNew } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import Barcode from "react-barcode";
import {
  MedexOrderType,
} from "../../models/MedexOrder";
import moment from "moment";

const PharmacyInvoicepdf = ({
  userSignature,
  objOrderData,
  cancelledItemsFromOrders,
  invoiceData,
  headerPref,
  footerContentPref,
  creditNote,
  totalCreditAmt,
}: any) => {
  const [loading, setLoading] = useState(false);
  const { orderId, authToken, facilityId }: any =
    useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const [headingName, setHeadingName] = useState<any>();

  const [consultation, setConsultation] = useState();


  let localTotalPaidAmount = 0;

  const PrintFun = () => {
    if (router?.query?.authToken) {
      window.print();
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([]);
      setTimeout(PrintFun, 2000);
    };
    if (
      orderId !== undefined &&
      authToken !== undefined &&
      facilityId !== undefined &&
      typeof window !== "undefined"
    ) {
      fetchData();
    }
  }, [orderId, authToken, facilityId]);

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

  if (invoiceData?.payments) {
    localTotalPaidAmount = objOrderData?.payments?.reduce(
      (accumulator: any, item: any) => {
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  useEffect(() => {
    let hasTaxItemsCount = 0;
    let isTaxFoundForAnyItem = false;
    const invoiceItems = invoiceData?.lineItems || [];
    for (const lineItem of invoiceItems) {
      for (const tax of lineItem?.taxGroup?.taxes || []) {
        if (tax?.taxPercentage > 0) {
          isTaxFoundForAnyItem = true;
          hasTaxItemsCount++;
          break;
        }
      }
    }
    let invoiceTitle = "";
    if (hasTaxItemsCount === invoiceItems.length && invoiceItems.length > 0) {
      invoiceTitle = "Tax Invoice";
    } else if (!isTaxFoundForAnyItem) {
      invoiceTitle = "Bill of Supply";
    } else {
      invoiceTitle = "Tax Invoice cum Bill of Supply";
    }
    setHeadingName(invoiceTitle);
  }, [invoiceData]);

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

  function renderTax(
    textType: string,
    item: any,
    viewType?: string,
    lineType?: string
  ) {
    switch (textType) {
      case "tax":
            if (item.discountInfo.discount > 0) {
            if (item.discountInfo.discountType === "PERCENTAGE") {
              return (
                (item.taxAmount *
                  item.quantity *
                  (100 - item.discountInfo.discount)) /
                100
              ).toFixed(2);
            }
          } else {
            return item.taxAmount;
          }
      case "igst":
      case "cgst":
      case "sgst":
        if (lineType === "refund") {
          if (item?.returnedQuantityInfo) {
            let itemToCheck = [...item.returnedQuantityInfo].reverse();
            const refundedItem = itemToCheck.find((item: any) => item.status === "approved");
            let refundQty = refundedItem?.refundQuantity || 0;
            let taxPercent: any = item.batchInfo[textType];
            if (taxPercent) {
              let taxVal: number = Number(item.unitPrice) * (taxPercent / 100);
              if (viewType === "amt") {
                if (item.discountInfo.discount > 0) {
                  if (item.discountInfo.discountType === "PERCENTAGE") {
                    return (
                      (taxVal *
                        refundQty *
                        (100 - item.discountInfo.discount)) /
                      100
                    ).toFixed(2);
                  }
                } else {
                  return (taxVal * refundQty).toFixed(2);
                }
              } else {
                if (item.discountInfo.discount > 0) {
                  if (item.discountInfo.discountType === "PERCENTAGE") {
                    return (
                      (taxVal *
                        item.quantity *
                        (100 - item.discountInfo.discount)) /
                      100
                    ).toFixed(2);
                  }
                } else {
                  return taxVal.toFixed(2);
                }
              }
            } else {
              return "0.00";
            }
          } else {
            return "0";
          }
        } else {
          let taxPercent: any = item.batchInfo[textType];
          if (taxPercent) {
            let taxVal: number = Number(item.unitPrice) * (taxPercent / 100);
            if (viewType === "amt") {
              if (item.discountInfo.discount > 0) {
                if (item.discountInfo.discountType === "PERCENTAGE") {
                  return (
                    (taxVal *
                      item.quantity *
                      (100 - item.discountInfo.discount)) /
                    100
                  ).toFixed(2);
                }
              } else {
                return (taxVal * item.quantity).toFixed(2);
              }
            } else {
              if (item.discountInfo.discount > 0) {
                if (item.discountInfo.discountType === "PERCENTAGE") {
                  return (
                    (taxVal *
                      item.quantity *
                      (100 - item.discountInfo.discount)) /
                    100
                  ).toFixed(2);
                }
              } else {
                return taxVal.toFixed(2);
              }
            }
          } else {
            return "0.00";
          }
        }
        break;
      default:
        return "0.00";
    }
  }

  function renderDiscountedAmount(item: any, type: string) {
    if (type === "totalDiscount") {
      let orderInfo = {...item};
      return ((orderInfo?.totalAmount).toFixed(2) - (orderInfo?.totalAfterDiscount).toFixed(2)).toFixed(2);
    } else {
      if (item.returnedQuantityInfo) {
        let itemToCheck = [...item?.returnedQuantityInfo].reverse();
        const refundItem = itemToCheck.find((item: any) => item.status === "approved");
        if (type === "qty") {
          console.log(refundItem?.refundQuantity);
          return refundItem?.refundQuantity;
        }
        const discount = Number(item?.discountInfo?.discount || 0);
        const totalAmount = (refundItem?.refundQuantity || 0) * Number(item.unitPrice);
        let finalAmount: any = 0;
        let taxAmount = 0;
        let discountAmt = 0;
        if (type === "gross") {
          return ((refundItem?.refundQuantity || 0) * Number(item.unitPrice)).toFixed(2);
        }
        if (item.discountInfo.discountType === "RUPEE") {
          discountAmt = item.discountInfo.discount;
          taxAmount = item.taxAfterDiscount * ((refundItem?.refundQuantity || 0) / item.quantity);
          finalAmount = Number(totalAmount) - discountAmt;
        } else {
          discountAmt = totalAmount * (discount / 100);
          finalAmount = discount === 0 ? totalAmount.toFixed(2) : (totalAmount - discountAmt).toFixed(2);
          taxAmount = Number(finalAmount) * (Number(item.batchInfo.gstPer) / 100);
        }
        if (type === "discount") {
          return Number(discountAmt).toFixed(2);
        }
    
        if (type === "total") {
          return Number(Number(finalAmount)).toFixed(2);
        }
        if (type === "tax") {
          return taxAmount.toFixed(2);
        }
        if (type === "netValue") {
          return Number(finalAmount).toFixed(2);
        }
      } else {
        return "0";
      }
    }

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

  return (
    <>
      <style jsx>
        {`@media print{
    @page{ 
        margin: 0;
        size: A5 landscape;
    }
    .lg-text-xs {
      font-size: 0.75rem;
  }

  .print-text-05rem {
      font-size: 0.5rem;
  }

  .text-right {
      text-align: right;
  }

  .font-serif {
      font-family: serif;
  }

  .text-gray-600 {
      color: #4a5568; /* Ensure this color is not too light for printing */
  }

  .ml-2 {
      margin-left: 0.5rem;
  }
    `}
      </style>
      <div id="data">
        <div className="pr-4 pl-4 bg-white">
          <div className="header1">
            <div className="flex print:h-[6rem] pt-[8px]">
              {headerPref && (
                <img className="print:w-[49rem]" src={headerPref} />
              )}
            </div>
            <div className="border border-gray-900"></div>
          </div>
          <table aria-hidden="true" className="w-full">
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
                        <div className=" print:flex	print:-mt-[5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            //value="654321"
                            format="CODE128"
                            value={invoiceData?.customerInfo?.appUserDisplayId}
                            height={80}
                          />
                        </div>
                      </div>
                      <div className="flex-col text-center ml-8">
                        <div className="font-black lg:text-xl  print:text-[0.875rem] lg:pt-6 print:pt-6 font-serif">
                          {headingName}
                        </div>
                      </div>
                    </div>
                    <div className="lg:mt-4 print:pt-2">
                      <div className="flex justify-between">
                        <div className="flex gap-2">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.5rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                              Contact No.
                            </div>
                            <div className="font-serif break-after-column font-semibold lg:text-xs print:text-[.5rem]">
                              Address
                            </div>
                            <div className="font-serif break-all font-semibold lg:text-xs print:text-[.5rem]">
                              UHID
                            </div>
                            {objOrderData?.orderType.includes('sponsor') ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.5rem]">
                                Corporate
                              </div>
                            ) : null}
                            {objOrderData?.orderType.includes('sponsor') ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.5rem]">
                                Plan
                              </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            <div className="font-serif  lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            {objOrderData?.orderType.includes('sponsor') ? (
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                            ) : null}
                            {objOrderData?.orderType.includes('sponsor') ? (
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.5rem] break-words capitalize font-serif">
                              {invoiceData?.customerInfo?.appUserInfo?.fullName || objOrderData?.customerInfo?.appUserInfo?.fullName
                                ? invoiceData?.customerInfo?.appUserInfo?.fullName || objOrderData?.customerInfo?.appUserInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.5rem]  font-serif">
                              {invoiceData?.customerInfo?.appUserInfo?.dobInEpoch || objOrderData?.customerInfo?.appUserInfo?.dobInEpoch
                                ? getAgeFromEpoch(
                                    dateNew(
                                      invoiceData?.customerInfo?.appUserInfo?.dobInEpoch || objOrderData?.customerInfo?.appUserInfo?.dobInEpoch
                                    )
                                  )
                                : "0"}{" "}
                              /{" "}
                              {invoiceData?.customerInfo?.appUserInfo.gender|| objOrderData?.customerInfo?.appUserInfo?.gender
                                ? invoiceData?.customerInfo?.appUserInfo?.gender|| objOrderData?.customerInfo?.appUserInfo?.gender
                                : "--"}{" "}
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {invoiceData?.customerInfo?.appUserInfo?.mobileNumber|| objOrderData?.customerInfo?.appUserInfo?.mobileNumber
                                ? invoiceData?.customerInfo?.appUserInfo?.mobileNumber|| objOrderData?.customerInfo?.appUserInfo?.mobileNumber
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] capitalize font-serif">
                              {" "}
                              {invoiceData?.customerInfo?.appUserInfo?.temporaryAddress?.address && objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.address !== "undefined"
                                ? invoiceData?.customerInfo?.appUserInfo?.temporaryAddress?.address || objOrderData?.customerInfo?.appUserInfo?.temporaryAddress?.address
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.5rem]  font-serif">
                              {invoiceData?.customerInfo?.appUserDisplayId || objOrderData?.customerInfo?.appUserDisplayId
                                ? invoiceData?.customerInfo?.appUserDisplayId || objOrderData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                            {objOrderData?.orderType.includes('sponsor') ? (
                              <div className="lg:text-xs print:text-[.5rem] line-clamp-1 w-80 break-words uppercase font-serif">
                                {objOrderData?.employerInfo?.employerName
                                  ? objOrderData?.employerInfo?.employerName
                                  : "--"}
                              </div>
                            ) : null}
                            {objOrderData?.orderType.includes('sponsor') ? (
                              <div className="lg:text-xs print:text-[.5rem] uppercase break-words w-96 font-serif">
                                {objOrderData?.agreementInfo
                                  ?.aggrementName
                                  ? objOrderData?.agreementInfo
                                      ?.aggrementName
                                  : objOrderData?.agreementInfo
                                      ?.agreementName || "--"}
                              </div>
                            ) : null}
                          </div>
                        </div>
                        <div className="pr-6 flex gap-2">
                          <div>
                            <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                              Bill No.
                            </div>
                            <div className="font-semibold break-after-column lg:text-xs print:text-[.5rem] font-serif">
                              Bill/Reg Date
                            </div>
                            <div className="font-semibold break-after-avoid lg:text-xs print:text-[.5rem] font-serif">
                              Referred by
                            </div>
                            {objOrderData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Prescribed Doctor
                              </div>
                            )}
                            <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                              Emp No/Auth Code
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                              Center
                            </div>
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            {objOrderData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="font-serif lg:text-xs print:text-[.5rem]">
                                :
                              </div>
                            )}
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.5rem]">
                              :
                            </div>
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {objOrderData?.orderBillId
                                ? objOrderData?.orderBillId
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {moment(invoiceData?.createdAt)
                                .utc()
                                .format("lll")}
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {" "}
                              {invoiceData?.referralInfo?.referralName || objOrderData?.referralInfo?.referralName
                                ? invoiceData?.referralInfo?.referralName || objOrderData?.referralInfo?.referralName
                                : "--"}
                            </div>
                            {objOrderData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? null : (
                              <div className="lg:text-xs print:text-[.5rem] font-serif">
                                {objOrderData?.prescribedInfo?.doctorName
                                  ? objOrderData?.prescribedInfo?.doctorName
                                  : "--"}
                              </div>
                            )}
                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {objOrderData?.employerInfo?.employeeId
                                ? objOrderData?.employerInfo?.employeeId
                                : "--"}
                            </div>

                            <div className="lg:text-xs print:text-[.5rem] w-40 font-serif">
                              {invoiceData?.facilityInfo?.facilityName || objOrderData?.facilityInfo?.facilityName
                                ? invoiceData?.facilityInfo?.facilityName || objOrderData?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <table className="w-full ">
                          <thead className=" border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-serif font-semibold lg:text-xs print:text-[.5rem] pt-1 pb-1 lg:text-xs print:text-[.5rem]">
                                #
                              </th>
                              <th className=" font-semibold pl-1  break-words text-left lg:text-xs print:text-[.5rem] font-serif">
                                Department
                              </th>
                              <th className=" break-words pl-1 text-left font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Description of Service
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.5rem] font-serif">
                                SAC Code
                              </th>
                              <th className=" font-semibold pl-1  lg:text-xs print:text-[.5rem] font-serif">
                                Qty
                              </th>
                              <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Rate
                              </th>
                              <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Gross Value
                              </th>
                              {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Discount
                                </th>
                              )}
                              {objOrderData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? (
                                <th
                                  scope="col"
                                  className="  text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif"
                                >
                                  Sponsored Amt(%)
                                </th>
                              ) : null}
                              <th className=" text-right pl-3 font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Tax
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                IGST Rate
                              </th>
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                IGST Amt
                              </th>
                              <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                CGST Rate
                              </th>
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                CGST Amt
                              </th>
                              <th className="pl-1 break-words font-semibold  text-right  lg:text-xs print:text-[.5rem] font-serif">
                                SGST/UTGST Rate
                              </th>
                              <th className="pl-1 break-words font-semibold text-right lg:text-xs print:text-[.5rem] font-serif">
                                SGST/UTGST Amt
                              </th>
                              <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {invoiceData?.lineItems?.length > 0 ? invoiceData?.lineItems?.map(
                              (item: any, index: number) => (
                                <tr key={index}>
                                  <td className=" lg:text-xs print:text-[.5rem] font-serif text-center">
                                    {index + 1}
                                  </td>
                                  <td className="pl-1  lg:text-xs print:text-[.5rem] break-words text-left font-serif">
                                    {item?.chargeHeadInfo?.chargeHeadName
                                      ? item?.chargeHeadInfo?.chargeHeadName
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.5rem] break-words  text-left font-serif">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.5rem] break-words text-center font-serif">
                                    {item?.group?.sacNumber
                                      ? item?.group?.sacNumber
                                      : "--"}
                                  </td>
                                  <td className="pl-1 text-center lg:text-xs print:text-[.5rem] font-serif">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>

                                  <td className="pl-1 text-right  lg:text-xs print:text-[.5rem] font-serif">
                                    {" "}
                                    {isFloat(item?.unitPrice)
                                      ? Number(item?.unitPrice).toFixed(2)
                                      : Number(item?.unitPrice) + ".00" ||
                                        "0.00"}
                                  </td>
                                  {
                                    <td className="pl-1  text-right lg:text-xs print:text-[.5rem] font-serif">
                                      {isFloat(item?.unitPrice)
                                        ? Number(
                                            item?.unitPrice * item.quantity
                                          ).toFixed(2)
                                        : (
                                            item?.unitPrice * item.quantity
                                          ).toFixed(2) + "" || ""}
                                    </td>
                                  }
                                  {objOrderData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                    <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                      {item.discountInfo.discount === 0
                                        ? 0
                                        : Number(
                                            item.netValue -
                                              item.totalAfterDiscount
                                          ).toFixed(2)}
                                    </td>
                                  )}
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("tax", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("igst", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("igst", item, "amt")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("cgst", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("cgst", item, "amt")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("sgst", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("sgst", item, "amt")}
                                  </td>
                                  <td className="pl-1  lg:text-xs print:text-[.5rem] font-serif text-right">
                                    {isFloat(Number(item?.totalAfterDiscount))
                                      ? Number(
                                          item?.totalAfterDiscount
                                        ).toFixed(2)
                                      : Number(item?.totalAfterDiscount) +
                                          ".00" || "0.00"}
                                  </td>
                                </tr>
                              )
                            ) : objOrderData?.lineItems?.map(
                              (item: any, index: number) => (
                                <tr key={index}>
                                  <td className=" lg:text-xs print:text-[.5rem] font-serif text-center">
                                    {index + 1}
                                  </td>
                                  <td className="pl-1  lg:text-xs print:text-[.5rem] break-words text-left font-serif">
                                    {item?.chargeHeadInfo?.chargeHeadName
                                      ? item?.chargeHeadInfo?.chargeHeadName
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.5rem] break-words  text-left font-serif">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                  </td>
                                  <td className="pl-1 lg:text-xs print:text-[.5rem] break-words text-center font-serif">
                                    {item?.group?.sacNumber
                                      ? item?.group?.sacNumber
                                      : "--"}
                                  </td>
                                  <td className="pl-1 text-center lg:text-xs print:text-[.5rem] font-serif">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>

                                  <td className="pl-1 text-right  lg:text-xs print:text-[.5rem] font-serif">
                                    {" "}
                                    {isFloat(item?.unitPrice)
                                      ? Number(item?.unitPrice).toFixed(2)
                                      : Number(item?.unitPrice) + ".00" ||
                                        "0.00"}
                                  </td>
                                  {
                                    <td className="pl-1  text-right lg:text-xs print:text-[.5rem] font-serif">
                                      {isFloat(item?.unitPrice)
                                        ? Number(
                                            item?.unitPrice * item.quantity
                                          ).toFixed(2)
                                        : (
                                            item?.unitPrice * item.quantity
                                          ).toFixed(2) + "" || ""}
                                    </td>
                                  }
                                  {objOrderData?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                    <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                      {item.discountInfo.discount === 0
                                        ? 0
                                        : Number(
                                            item.netValue -
                                              item.totalAfterDiscount
                                          ).toFixed(2)}
                                    </td>
                                  )}
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("tax", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("igst", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("igst", item, "amt")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("cgst", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("cgst", item, "amt")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("sgst", item, "rate")}
                                  </td>
                                  <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                    {renderTax("sgst", item, "amt")}
                                  </td>
                                  <td className="pl-1  lg:text-xs print:text-[.5rem] font-serif text-right">
                                    {isFloat(Number(item?.totalAfterDiscount))
                                      ? Number(
                                          item?.totalAfterDiscount
                                        ).toFixed(2)
                                      : Number(item?.totalAfterDiscount) +
                                          ".00" || "0.00"}
                                  </td>
                                </tr>
                              )
                            )} 
                          </tbody>
                        </table>
                      </div>
                      {cancelledItemsFromOrders ? (
                        // &&
                        // !ordersData?.isComingFromValueTransfer
                        <div className="pt-3">
                          {/* <div className="font-semibold pl-1 lg:text-s print:text-xs font-serif">
                            Cancelled Items
                          </div> */}
                          <table className="w-full">
                            <thead className=" border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th className="font-serif font-semibold lg:text-xs print:text-[.5rem] pb-1 lg:text-xs print:text-[.5rem]">
                                  #
                                </th>
                                <th className=" font-semibold pl-1  break-words text-center lg:text-xs print:text-[.5rem] font-serif">
                                  Department
                                </th>
                                <th className=" break-words pl-1 text-center font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Returned Items
                                </th>
                                <th className=" font-semibold pl-1  lg:text-xs print:text-[.5rem] font-serif">
                                  SAC Code
                                </th>
                                <th className=" font-semibold pl-1  lg:text-xs print:text-[.5rem] font-serif">
                                  Qty
                                </th>
                                <th className=" text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Rate
                                </th>
                                <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Gross Value
                                </th>
                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                  <th className="  text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                    Discount
                                  </th>
                                )}
                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <th
                                    scope="col"
                                    className="  text-right pl-1  font-semibold lg:text-xs print:text-[.5rem] font-serif"
                                  >
                                    Sponsored Amt(%)
                                  </th>
                                ) : null}
                                <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Tax
                                </th>
                                <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  IGST Rate
                                </th>
                                <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  IGST Amt
                                </th>
                                <th className=" text-right pl-1 font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  CGST Rate
                                </th>
                                <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  CGST Amt
                                </th>
                                <th className="pl-1 break-words font-semibold  text-right  lg:text-xs print:text-[.5rem] font-serif">
                                  SGST/UTGST Rate
                                </th>
                                <th className="pl-1 break-words font-semibold text-right lg:text-xs print:text-[.5rem] font-serif">
                                  SGST/UTGST Amt
                                </th>
                                <th className="pl-1  text-right font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Net Value
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {objOrderData?.lineItems?.map(
                                (item: any, index: number) => (
                                  <>
                                    {item?.status === "cancelled" ? (
                                      <tr key={index}>
                                        <td className=" lg:text-xs print:text-[.5rem] font-serif text-center">
                                          {index + 1}
                                        </td>
                                        <td className="pl-1  lg:text-xs print:text-[.5rem] break-words text-center font-serif">
                                          {item?.chargeHeadInfo?.chargeHeadName
                                            ? item?.chargeHeadInfo
                                                ?.chargeHeadName
                                            : "--"}
                                        </td>
                                        <td className="pl-1 lg:text-xs print:text-[.5rem] break-words  text-center font-serif">
                                          {/* {item?.itemName ? (item?.itemName): "--"} */}
                                          {item?.itemName
                                            ? underscoreWordBreak(
                                                item?.itemName
                                              )
                                            : "--"}
                                        </td>
                                        <td className="pl-1 lg:text-xs print:text-[.5rem] break-words text-center font-serif">
                                          {item?.group?.sacNumber
                                            ? item?.group?.sacNumber
                                            : "--"}
                                        </td>
                                        <td className="pl-1 text-center lg:text-xs print:text-[.5rem] font-serif">
                                            {renderDiscountedAmount(item, "qty")}
                                        </td>

                                        <td className="pl-1 text-right  lg:text-xs print:text-[.5rem] font-serif">
                                          {" "}
                                          {isFloat(item?.unitPrice)
                                            ? Number(item?.unitPrice).toFixed(2)
                                            : Number(item?.unitPrice) + ".00" ||
                                              "0.00"}
                                        </td>
                                        {
                                          <td className="pl-1  text-right lg:text-xs print:text-[.5rem] font-serif">
                                            {renderDiscountedAmount(
                                              item,
                                              "gross"
                                            )}
                                          </td>
                                        }
                                        {objOrderData?.orderType ===
                                        MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                          <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                            {renderDiscountedAmount(item, "discount")}
                                          </td>
                                        )}
                                        <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                          {renderDiscountedAmount(item, "tax")}
                                        </td>
                                        <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                          {renderTax("igst", item, "rate", "refund")}
                                        </td>
                                        <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                          {renderTax("igst", item, "amt", "refund")}
                                        </td>
                                        <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                          {renderTax("cgst", item, "rate", "refund")}
                                        </td>
                                        <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                          {renderTax("cgst", item, "amt", "refund")}
                                        </td>
                                        <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                          {renderTax("sgst", item, "rate", "refund")}
                                        </td>
                                        <td className="pl-1 text-right lg:text-xs print:text-[.5rem] font-serif">
                                          {renderTax("sgst", item, "amt", "refund")}
                                        </td>
                                        <td className="pl-1  lg:text-xs print:text-[.5rem] font-serif text-right">
                                          {renderDiscountedAmount(
                                            item,
                                            "netValue"
                                          )}
                                        </td>
                                      </tr>
                                    ) : null}
                                  </>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                      <div className="flex justify-between lg:pt-4 break-inside-avoid pt-2 ">
                        <div>
                          <div className="flex">
                            {invoiceData?.payments?.length ? (
                              <>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.5rem] font-serif border-b-2 pr-5 border-gray-800">
                                  Payments
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.5rem] font-serif border-b-2 ml-3 lg:pr-16 print:pr-20 border-gray-800">
                                  Receipt No
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.5rem] font-serif border-b-2 lg:pr-16 print:pr-14 ml-4 border-gray-800">
                                  Mode
                                </div>
                                <div className="border-t-2 font-semibold lg:text-xs print:text-[.5rem] font-serif border-b-2 ml-2 pr-5 border-gray-800">
                                  Amount
                                </div>
                              </>
                            ) : null}
                          </div>
                          {objOrderData?.payments?.length ? (
                            <>
                              <div className=" lg:text-xs print:text-[.5rem] font-serif font-semibold text-left">
                                Settlement
                              </div>
                              {objOrderData?.payments?.map(
                                (data: any, idx: any) => (
                                  <div key={idx} className="flex mt-2">
                                    <div className=" lg:text-xs print:text-[.5rem] font-serif text-left">
                                      {dateNew(data?.paymentDate)
                                        ? dateNew(data?.paymentDate)
                                        : "-"}
                                    </div>
                                    <div className="lg:pl-8 print:pl-8 lg:w-40 print:w-36 lg:text-xs print:text-[.5rem] font-serif text-left">
                                      {data?.paymentDisplayId
                                        ? data?.paymentDisplayId
                                        : "--"}
                                    </div>
                                    <div className="lg:w-20 print:w-16  pl-4 lg:text-xs print:text-[.5rem] break-words font-serif text-left">
                                      {data?.paymentMethod === "medex_patientDeposit" ? "Deposit" : data?.paymentMethod || "--"}
                                    </div>
                                    <div className="lg:pl-2 w-20  justify-end lg:text-xs print:text-[.5rem] font-serif text-right">
                                      {isFloat(
                                        Number(data?.paymentAmount / 100)
                                      )
                                        ? Number(
                                            data?.paymentAmount / 100
                                          ).toFixed(2)
                                        : Number(data?.paymentAmount) / 100 +
                                            ".00" || "0.00"}
                                    </div>
                                  </div>
                                )
                              )}
                            </>
                          ) : null}
                        </div>

                        <div className="">
                          <div className="flex">
                            <div className="flex">
                              <div className="">
                                <div className="lg:text-xs print:text-[.5rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                  Bill Amount
                                </div>

                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                  <div className="lg:text-xs print:text-[.5rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                    {objOrderData.dueAmount > 0
                                      ? "Due Amount"
                                      : "Total Discount"}
                                  </div>
                                )}
                                {objOrderData?.payments ||
                                invoiceData?.payments ? (
                                  <div className="lg:text-xs print:text-[.5rem]  text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                    Amount Paid
                                  </div>
                                ) : null}
                                {objOrderData?.payments ||
                                invoiceData?.payments ? (
                                  <div className="lg:text-xs print:text-[.5rem]  text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                                    Patient Payment
                                  </div>
                                ) : null}
                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg:text-xs print:text-[.5rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                    Patient Due
                                  </div>
                                ) : null}
                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg:text-xs print:text-[.5rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                    Corporate Due
                                  </div>
                                ) : null}
                                {creditNote?.length ? (
                                  <div className="lg:text-xs print:text-[.5rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                    Credited Amount
                                  </div>
                                ) : null}
                              </div>
                              <div className="">
                                <div className="lg:text-xs print:text-[.5rem] font-serif  text-black-800 font-serif font-bold">
                                  :
                                </div>
                                <div className="lg:text-xs print:text-[.5rem] font-serif  text-black-800 font-serif font-bold">
                                  :
                                </div>
                                {objOrderData?.payments ||
                                invoiceData?.payments ? (
                                  <div className="lg:text-xs print:text-[.5rem] font-serif  text-black-800 font-serif font-bold">
                                    :
                                  </div>
                                ) : null}
                                {objOrderData?.payments ||
                                invoiceData?.payments ? (
                                  <div className="lg:text-xs print:text-[.5rem] font-serif  text-black-800 font-serif font-bold">
                                    :
                                  </div>
                                ) : null}
                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg:text-xs print:text-[.5rem] font-serif  text-black-800 font-serif font-bold">
                                    :
                                  </div>
                                ) : null}
                                {creditNote?.length ? (
                                  <div className="lg:text-xs print:text-[.5rem] font-serif  text-black-800 font-serif font-bold">
                                    :
                                  </div>
                                ) : null}
                              </div>
                              <div>
                                <div className="lg-text-xs print-text-05rem text-right font-serif text-black-800 ml-2 font-bold">
                                  {isFloat(Number(invoiceData?.totalAmount || objOrderData?.totalAmount))
                                    ? Number(invoiceData?.totalAmount || objOrderData?.totalAmount).toFixed(
                                        2
                                      )
                                    : Number(invoiceData?.totalAmount || objOrderData?.totalAmount) +
                                        ".00" || "0.00"}
                                </div>
                                {objOrderData?.orderType !==
                                  MedexOrderType.CORPORATE_AGREEMENT &&
                                (objOrderData?.payments ||
                                  invoiceData?.payments) ? (
                                  <div className="lg-text-xs print-text-05rem text-right font-serif text-black-800 ml-4 font-bold">
                                   { renderDiscountedAmount(objOrderData, "totalDiscount") }
                                  </div>
                                ) : null}

                                {objOrderData?.payments ||
                                invoiceData?.payments ? (
                                  <div className="lg-text-xs print-text-05rem text-right font-serif text-black-800 ml-4 font-bold">
                                    {isFloat(Number(localTotalPaidAmount))
                                      ? Number(localTotalPaidAmount).toFixed(2)
                                      : Number(localTotalPaidAmount) + ".00 " ||
                                        "0.00"}
                                  </div>
                                ) : null}
                                {objOrderData?.payments ||
                                invoiceData?.payments ? (
                                  <div className="lg-text-xs print-text-05rem text-right font-serif text-black-800 ml-4 font-bold">
                                    {isFloat(Number(localTotalPaidAmount))
                                      ? Number(localTotalPaidAmount).toFixed(2)
                                      : Number(localTotalPaidAmount) + ".00 " ||
                                        "0.00"}
                                  </div>
                                ) : null}
                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg-text-xs print-text-05rem text-right font-serif text-black-800 ml-4 font-bold">
                                    {isFloat(
                                      Number(
                                        localTotalPaidAmount -
                                          localTotalPaidAmount
                                      )
                                    )
                                      ? Number(
                                          localTotalPaidAmount -
                                            localTotalPaidAmount
                                        )?.toFixed(2)
                                      : Number(
                                          localTotalPaidAmount -
                                            localTotalPaidAmount
                                        ) + ".00" || "0.00"}
                                  </div>
                                ) : null}
                                {objOrderData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                  <div className="lg-text-xs print-text-05rem text-right font-serif text-black-800 ml-4 font-bold">
                                    {isFloat(
                                      Number(
                                        invoiceData?.totalAmount -
                                          localTotalPaidAmount
                                      )
                                    )
                                      ? Number(
                                          invoiceData?.totalAmount -
                                            localTotalPaidAmount
                                        ).toFixed(2)
                                      : Number(
                                          invoiceData?.totalAmount -
                                            localTotalPaidAmount
                                        ) + ".00" || "0.00"}
                                  </div>
                                ) : null}
                                {/* credited amount */}
                                {creditNote?.length ? (
                                  <div className="lg-text-xs print-text-05rem text-right font-serif text-black-800 ml-4 font-bold">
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
                      </div>
                      <div className="flex justify-between mt-2 break-inside-avoid">
                        <div className="lg:text-xs print:w-96 print:text-[.5rem] font-serif">
                          <span className="font-semibold lg:text-xs print:text-[.5rem] text-gray-800 font-serif">
                            Received With Thanks:
                          </span>
                          {invoiceData?.totalAmount ===
                          invoiceData?.totalAmount - localTotalPaidAmount ? (
                            <span className="pl-3 lg:text-xs print:text-[.5rem] font-serif">
                              Zero Rupees Only
                            </span>
                          ) : (
                            <span className="pl-3 lg:text-xs print:text-[.5rem] font-serif">
                              {number2text(Number(localTotalPaidAmount))}
                            </span>
                          )}
                        </div>
                        <div className="lg:text-xs print:text-[.5rem] font-serif">
                          <span className="font-semibold lg:text-xs print:text-[.5rem] text-gray-800 font-serif">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.5rem] font-serif">
                            (
                            {userSignature?.user_metadata?.fullName
                              ? userSignature?.user_metadata?.fullName
                              : "--"}
                            )
                          </span>
                        </div>
                      </div>
                      {loading ? (
                        <div className="mb-8 ml-4">
                          <Loader />
                        </div>
                      ) : null}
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
            {consultation ? (
              <p className="font-semibold lg:text-xs print:text-[.5rem] text-gray-800 font-serif">
                Consultation validity is only 7 days from the date of Bill
                Generation
              </p>
            ) : null}
            <div className="flex print:max-h-[6rem] pb-4">
              <img className="print:w-[49rem]" src={footerContentPref} alt="no-footer" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PharmacyInvoicepdf;
