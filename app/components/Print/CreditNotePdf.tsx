import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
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
import { createContext, useContext } from "react";
import moment from "moment";
import ordersService from "../../services/orders.service";
import { MedexOrderType } from "../../models/MedexOrder";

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
  //const creditNoteId  = router.query?.creditNoteId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [headerPref, setHeadePref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [amtAfterDiscount, setAmtAfterDiscount] = useState();
  const [ordersData, setOrdersData] = useState<any>();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const { creditNoteIdDup } = useRouter().query;
  const CreditNoteID = localStorage.getItem("CreditNoteID");
  console.log(CreditNoteID, "creditNoteIDcreditNoteIDcreditNoteIDcreditNoteID");

  const CreditNoteData = () => {
    if (creditNoteDownload) {
      const data = creditNoteService
        .getCreditNoteByCreditNoteId(
          creditNoteID ? creditNoteID : creditNoteIdDup,
          authToken
        )
        .then((response) => {
          console.log(
            response,
            creditNoteID,
            "response for credit not id asdf"
          );
          setCreditNote(response?.data?.CreditNote);

          let date = response?.data?.CreditNote?.createdAt;

          var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
          let unixData = new Date(dateString).setMinutes(
            new Date(dateString).getMinutes() + 330
          );

          setCreditNote((creditNote: any) => ({
            ...creditNote,
            createdAt: new Date(dateString).setMinutes(
              new Date(dateString).getMinutes() + 330
            ),
          }));
        })

        .catch((err) => {
          console.log(err);
        });
    } else {
      const data = creditNoteService
        .getCreditNoteByCreditNoteId(
          creditNoteID ? creditNoteID : creditNoteIdDup,
          authToken
        )
        .then((response) => {
          console.log(
            response,
            creditNoteID,
            "response for credit not id asdf"
          );
          setCreditNote(response?.data?.CreditNote);

          let date = response?.data?.CreditNote?.createdAt;

          var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
          let unixData = new Date(dateString);

          setCreditNote((creditNote: any) => ({
            ...creditNote,
            createdAt: new Date(dateString),
          }));
        })

        .catch((err) => {
          console.log(err);
        });
    }
  };

  const OrdersData = () => {
    const res = ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response) => {
        console.log(response, "thosresponse");
        setOrdersData(response?.data?.order);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const HeaderFun = async () => {
    await iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.HEADER_LOGO, authToken)
      .then((headerLogoPref: any) => {
        console.log("headerlogores", headerLogoPref);
        setHeadePref(headerLogoPref);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const FooterFun = async () => {
    await iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.FOOTER_CONTENT, authToken)
      .then((footerContentPref: any) => {
        console.log("footerContentPref", footerContentPref);
        setFooterContentPref(footerContentPref);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const PrintFun = () => {
    if (router.query.authToken) {
      window.print();
    }
  };

  useEffect(() => {
    (async () => {
      CreditNoteData();
      OrdersData();
      HeaderFun();
      FooterFun();

      const myTimeout = setTimeout(PrintFun, 1500);

      {
        downloadCreditNote === true ? sendWindowUrl() : null;
      }
    })();
  }, [downloadCreditNote, open, creditNoteDownload, selectedCreditNoteItemId]);

  console.log(creditNoteID, "isThisCreditNoteComing");

  const sendWindowUrl = async () => {
    setLoading(true);
    let windowUrl = `${
      process.env.NEXT_PUBLIC_AUTH0_ORIGIN
    }/print/creditNotePdf?orderId=${
      orderId ? orderId : creditNoteID
    }&creditNoteId=${creditNoteID}&authToken=${exchangeToken}&creditNoteDownload=true`;

    // let windowUrl = 'https://ahll.play.medeintegra.app' + `/print/creditNotePdf?orderId=${
    //      orderId ? orderId : creditNoteID
    //    }&creditNoteId=${creditNoteID}&authToken=${exchangeToken}`

    let crNote = await blobService
      .sendWindowurl(windowUrl)

      .then((response: any) => {
        console.log(response.data, "response.data");
        saveAs(
          response.data,
          `${creditNote?.customerInfo?.fullName}_creditNote.pdf`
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

  console.log(
    router?.query?.creditNoteIdDup,
    "creditNoteID ? creditNoteID : router?.query?.creditNoteIdDup"
  );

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
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

  function isFloat(n: any) {
    return Number(n) === n && n % 1 !== 0;
  }

  const underscoreWordBreak = (e: any) => {
    let item = e.replaceAll("_", " ");
    console.log(item, "ncjdcbcbbsu");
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
      <div 
      id="data"
      className=" bg-white">
        <div className="p-4">
        <div className="flex justify-between">
          <img
            className="h-24 lg:-ml-16"
            src={headerPref?.preferenceInfo?.leftHeaderLogo}
          />
          <img
            className="w-64 h-24 lg:-mr-10"
            src={headerPref?.preferenceInfo?.rightHeaderLogo}
          />
        </div>
        <div className="border border-gray-900"></div>
        <div className="flex flex-col">
          <div className="flex-col">
            <div className="  h-4 w-4  scale-50">
              <Barcode
                options={"height:30px"}
                value={creditNote?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>
          {ordersData?.isComingFromValueTransfer ? 
                 ordersData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
                  <div className="text-center ml-8">
                    <div className="font-black text-2xl pt-8 font-serif">
                      Credit Note from Value Transfer
                    </div>
                  </div>
                ) : (
                  <div className="text-center ml-8">
                    <div className="font-black text-2xl pt-8 font-serif">
                      Refund Note from Value Transfer
                    </div>
                  </div>
                ): ordersData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
                  <div className="text-center ml-8">
                    <div className="font-black text-2xl pt-8 font-serif">
                      Credit Note
                    </div>
                  </div>
                ) : (
                  <div className="text-center ml-8">
                    <div className="font-black text-2xl pt-8 font-serif">
                      Refund Note
                    </div>
                  </div>
                ) }
         
        </div>
        <div className="pt-6">
          <div className="flex justify-between">
            <img
              className="h-24 lg:-ml-16"
              src={headerPref?.preferenceInfo?.leftHeaderLogo}
            />
            <img
              className="w-64 h-24 lg:-mr-10"
              src={headerPref?.preferenceInfo?.rightHeaderLogo}
            />
          </div>
          <div className="border border-gray-900"></div>
          <div className="flex flex-col">
            <div className="flex-col">
              <div className="  h-4 w-4  scale-50">
                <Barcode
                  options={"height:30px"}
                  value={creditNote?.customerInfo?.appUserDisplayId}
                />
              </div>
            </div>
            {ordersData?.orderType === MedexOrderType.CORPORATE_AGREEMENT ? (
              <div className="text-center ml-8">
                <div className="font-black text-2xl pt-8 font-serif">
                  Credit Note
                </div>
              </div>
            ) : (
              <div className="text-center ml-8">
                <div className="font-black text-2xl pt-8 font-serif">
                  Refund Note
                </div>
              </div>
            )}
          </div>
          <div className="pt-6">
            <div className="flex justify-between">
              <div className="flex gap-2">
                <div className="">
                  <div className="font-semibold text-xs font-serif">Name</div>
                  <div className="font-serif font-semibold text-xs">
                    Age/Gender
                  </div>
                  <div className="font-serif font-semibold text-xs">
                    Contact No.
                  </div>
                  <div className="font-serif font-semibold text-xs">
                    Address
                  </div>
                  <div className="font-serif font-semibold text-xs">UHID</div>
                </div>
                <div>
                  <div className="font-serif text-xs">:</div>
                  <div className="font-serif text-xs">:</div>
                  <div className="font-serif text-xs">:</div>
                  <div className="font-serif text-xs">:</div>
                  <div className="font-serif text-xs">:</div>
                </div>
                <div>
                  <div className="text-xs capitalize font-serif">
                    {ordersData?.customerInfo?.fullName
                      ? ordersData?.customerInfo?.fullName
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {getAgeFromEpoch(
                      dateNew(ordersData?.customerInfo?.dobInEpoch)
                    )
                      ? getAgeFromEpoch(
                          dateNew(ordersData?.customerInfo?.dobInEpoch)
                        )
                      : "0"}{" "}
                    /{" "}
                    {ordersData?.customerInfo?.gender
                      ? ordersData?.customerInfo?.gender
                      : "--"}{" "}
                  </div>
                  <div className="text-xs font-serif">
                    {ordersData?.customerInfo?.phone
                      ? ordersData?.customerInfo?.phone
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {" "}
                    {ordersData?.customerInfo?.address
                      ? ordersData?.customerInfo?.address
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {ordersData?.customerInfo?.appUserDisplayId
                      ? ordersData?.customerInfo?.appUserDisplayId
                      : "--"}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <div>
                  <div className="font-semibold text-xs font-serif">
                    Bill No.
                  </div>
                  <div className="font-semibold text-xs font-serif">
                    Created Date
                  </div>
                  <div className="font-semibold text-xs font-serif">
                    Referred by
                  </div>
                  <div className="font-semibold text-xs font-serif">Center</div>
                  {ordersData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-semibold text-xs font-serif">
                      Emp No/Auth Code
                    </div>
                  ) : null}
                </div>
                <div>
                  <div className="font-serif text-xs">:</div>
                  <div className="font-serif text-xs">:</div>
                  <div className="font-serif text-xs">:</div>
                  <div className="font-serif text-xs">:</div>
                  {ordersData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="font-serif text-xs">:</div>
                  ) : null}
                </div>
                <div>
                  <div className="text-xs font-serif">
                    {creditNote?.creditNoteDisplayId
                      ? creditNote?.creditNoteDisplayId
                      : "--"}
                  </div>
                  <div className="text-xs font-serif">
                    {/* {dateNew(creditNote?.createdAt)
                    ? moment
                        .unix(creditNote?.createdAt)
                        .format(" MMM Do, YYYY, h:mm A")
                    : "--"} */}
                    {moment(creditNote?.createdAt).format("lll")}
                  </div>
                  <div className="text-xs font-serif">
                    {" "}
                    {ordersData?.referralInfo?.referralType == "Doctor"
                      ? ordersData?.referralInfo?.referralName || "--"
                      : "Self"}
                  </div>
                  <div className="text-xs font-serif">
                    {ordersData?.facilityInfo?.facilityName
                      ? ordersData?.facilityInfo?.facilityName
                      : "--"}
                  </div>
                  {ordersData?.orderType ===
                  MedexOrderType.CORPORATE_AGREEMENT ? (
                    <div className="text-xs font-serif">
                      {ordersData?.employerInfo?.employeeId
                        ? ordersData?.employerInfo?.employeeId
                        : "--"}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
          <div>
          <table className="w-full mt-2">
              <thead className=" border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="text-left font-semibold text-xs font-serif">#</th>
                  <th className=" text-left break-words font-semibold text-xs font-serif">
                    Total Item Details
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Unit Price
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Qty
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Price
                  </th>
                  {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                  <th className="pl-2 text-right font-semibold text-xs font-serif">
                    Discount Amt
                  </th>
                  )}
                  {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="pl-2 text-right font-semibold text-xs font-serif"
                      >
                        Sponsored Amt (%)
                      </th>
                    ) : null}
                  <th className="text-right font-semibold text-xs font-serif">
                    Tax Amt
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Net Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {ordersData?.lineItems?.map((item: any, index: number) => (
                  //item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)

                  <tr key={index}>
                    <td
                      //  className={
                      //   router.query.authToken
                      //     ? classNameForPrint
                      //     : classNameForDownload
                      // }
                      className="text-left font-serif  text-xs"
                    >
                      {index + 1}
                    </td>
                    <td
                       className="text-left w-40 break-words pt-2 font-serif  text-xs"
                    >
                      {item?.itemName ? underscoreWordBreak(item?.itemName) : "--"}
                    </td>
                    <td
                       className="text-right font-serif  text-xs"
                    >
                      {isFloat(item?.unitPrice) ? (item?.unitPrice).toFixed(2) : item?.unitPrice + ".00" || "0.00"}
                    </td>
                    <td
                       className="text-right font-serif  text-xs"
                    >
                      {item?.quantity ? item?.quantity : "--"}
                    </td>
                    <td
                       className="text-right font-serif  text-xs"
                    >
                      {isFloat(item?.price) ? (item?.price).toFixed(2) : item?.price + ".00" || "0.00"}
                    </td>
                    {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null :(
                    <td className="text-right pl-2 text-xs font-serif">
                        {isFloat(item?.price - item?.priceAfterDiscount) ? (item?.price - item?.priceAfterDiscount).toFixed(2) : ((item?.price - item?.priceAfterDiscount) > 0 ?  (item?.price - item?.priceAfterDiscount) + ".00" : "0.00" )}
                    </td>
                      )}
                    {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                        <td className="text-right pl-2 text-xs font-serif">
                        {isFloat(item?.sponsorshipAmount) ? (item?.sponsorshipAmount).toFixed(2) : (item?.sponsorshipAmount) + ".00" || "0.00"}<span>({item?.sponsorshipInfo?.sponsorship}%)</span>
                        </td> 
                      ): null
                      }
                    <td
                       className="text-right font-serif  text-xs"
                    >
                      {isFloat(item?.taxAmount) ? (item?.taxAmount).toFixed(2) : item?.taxAmount + ".00" || "0.00"}
                    </td>
                    <td
                      className="text-right font-serif  text-xs"
                    >
                      {isFloat(item?.totalAfterDiscount)
                        ? (item?.totalAfterDiscount).toFixed(2)
                        : item?.totalAfterDiscount + ".00" || "0.00"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table className="w-full mt-2">
              <thead className=" border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="text-left font-semibold text-xs font-serif">#</th>
                  <th className="text-left font-semibold text-xs font-serif">
                    {ordersData?.isComingFromValueTransfer ? "Value Transfered Items" : "Cancelled Items"}
                    
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Unit Price
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Qty
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Price
                  </th>
                  {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                  <th className="pl-2 text-right font-semibold text-xs font-serif">
                    Discount Amt
                  </th>
                  )}
                  {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="pl-2 text-right font-semibold text-xs font-serif"
                      >
                        Sponsored Amt (%)
                      </th>
                    ) : null}
                  <th className="text-right font-semibold text-xs font-serif">
                    Tax Amt
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Net Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {creditNote?.lineItems?.map((item: any, index: number) => (
                  //item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)

                  <tr key={index}>
                    <td
                       className="text-left font-serif  text-xs"
                    >
                      {index + 1}
                    </td>
                    <td
                       className="text-left w-40 break-words pt-2 font-serif  text-xs"
                    >
                      {item?.itemName ? underscoreWordBreak(item?.itemName) : "--"}
                    </td>
                    <td
                       className="text-right font-serif  text-xs"
                    >
                      {isFloat(item?.unitPrice) ? (item?.unitPrice).toFixed(2) :item?.unitPrice + '.00' || "0.00"}
                    </td>
                    <td
                       className="text-right font-serif  text-xs"
                    >
                      {item?.quantity ? item?.quantity : "--"}
                    </td>
                    <td
                      className="text-right font-serif  text-xs"
                    >
                      {isFloat(item?.price) ? (item?.price).toFixed(2) : item?.price + ".00" || "0.00"}
                    </td>
                    {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null :(
                    <td className="text-right pl-2 text-xs font-serif">
                        {isFloat(item?.price - item?.priceAfterDiscount) ? (item?.price - item?.priceAfterDiscount).toFixed(2) : ((item?.price - item?.priceAfterDiscount) > 0 ?  (item?.price - item?.priceAfterDiscount) + ".00" : "0.00" )}
                    </td>
                      )}
                    {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                        <td className="text-right pl-2 text-xs font-serif">
                        {isFloat(item?.sponsorshipAmount) ? (item?.sponsorshipAmount).toFixed(2) : (item?.sponsorshipAmount) + ".00" || "0.00"}<span>({item?.sponsorshipInfo?.sponsorship}%)</span>
                        </td> 
                      ): null
                      }
                    <td
                       className="text-right font-serif  text-xs"
                    >
                       {isFloat(item?.taxAmount) ? (item?.taxAmount).toFixed(2) : item?.taxAmount + ".00" || "0.00"}
                    </td>
                    <td
                      className="text-right font-serif  text-xs"
                    >
                      {isFloat(item?.totalAfterDiscount)
                        ? (item?.totalAfterDiscount).toFixed(2)
                        : item?.totalAfterDiscount + ".00" || "0.00"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-6">
            <table>
              <thead className="flex">
                <tr>
                <th className="border-t-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-20 border-gray-800">
                  Client Type
                </th>
                <th className="border-t-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-28  border-gray-800">
                  Name
                </th>
                <th className=" border-t-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-10 border-gray-800">
                  Amount
                </th>
                </tr>
              </thead>
              <tbody className="flex mt-2">
                <tr>
                <td className="font-serif text-xs ">
                  {creditNote?.creditTo?.clientType
                    ? creditNote?.creditTo?.clientType
                    : "--"}
                </td>
                </tr>
                <tr>
                <td className="pl-12  w-60 font-serif text-xs ">
                  {creditNote?.creditTo?.name
                    ? creditNote?.creditTo?.name
                    : "--"}
                </td>
                </tr>
                <tr>
                <td className=" text-xs font-serif ">
                  {isFloat(creditNote?.totalAmount) ? (creditNote?.totalAmount).toFixed(2) : creditNote?.totalAmount + ".00" || "0.00"}
                </td>
                </tr>
              </tbody>
            </table>
            <div className="flex m-2">
              <div className="flex">
              <div className="ml-2">
                <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                  Total Amount
                </div>
                <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                Total After Discount
                </div>
                <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                  Credit Amount
                </div>
              </div>
              <div className="ml-2">
                <div className="text-xs font-serif text-gray-800 font-serif">
                  :
                </div>
                <div className="text-xs font-serif text-gray-800 font-serif">
                  :
                </div>
                <div className="text-xs font-serif text-gray-800 font-serif">
                  :
                </div>
              </div>
              <div className="">
                <div className="text-xs text-right font-serif text-gray-600 ml-2">
                  {isFloat(ordersData?.totalAmount) ? (ordersData?.totalAmount).toFixed(2) : ordersData?.totalAmount + ".00" || "0.00"}
                </div>
                <div className="text-xs text-right font-serif text-gray-600 ml-2">
                  {isFloat(ordersData?.totalAfterDiscount)? (ordersData?.totalAfterDiscount).toFixed(2) : ordersData?.totalAfterDiscount+ ".00" || "0.00"}
                </div>
                <div className="text-xs text-right font-serif text-gray-600 ml-2">
                  {isFloat(creditNote?.creditAmount) ? (creditNote?.creditAmount).toFixed(2) : creditNote?.creditAmount + ".00" ||  "0.00"}
                  {/* {item?.totalAfterDiscount ? Math.round(item?.totalAfterDiscount) : "--"} */}
                </div>
              </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-10">
            <div>
              <table className="w-full mt-2">
                <thead className=" border-t-2 border-b-2 border-gray-800">
                  <tr>
                    <th className="text-left font-semibold text-xs font-serif">
                      #
                    </th>
                    <th className=" text-left break-words font-semibold text-xs font-serif">
                      Total Item Details
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Unit Price
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Qty
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Price
                    </th>
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <th className="pl-2 text-right font-semibold text-xs font-serif">
                        Discount Amt
                      </th>
                    )}
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="pl-2 text-right font-semibold text-xs font-serif"
                      >
                        Sponsored Amt (%)
                      </th>
                    ) : null}
                    <th className="text-right font-semibold text-xs font-serif">
                      Tax Amt
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Net Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ordersData?.lineItems?.map((item: any, index: number) => (
                    //item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)

                    <tr key={index}>
                      <td
                        //  className={
                        //   router.query.authToken
                        //     ? classNameForPrint
                        //     : classNameForDownload
                        // }
                        className="text-left font-serif  text-xs"
                      >
                        {index + 1}
                      </td>
                      <td className="text-left w-40 break-words pt-2 font-serif  text-xs">
                        {item?.itemName
                          ? underscoreWordBreak(item?.itemName)
                          : "--"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.unitPrice)
                          ? (item?.unitPrice).toFixed(2)
                          : item?.unitPrice + ".00" || "0.00"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {item?.quantity ? item?.quantity : "--"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.price)
                          ? (item?.price).toFixed(2)
                          : item?.price + ".00" || "0.00"}
                      </td>
                      {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                        <td className="text-right pl-2 text-xs font-serif">
                          {isFloat(item?.price - item?.priceAfterDiscount)
                            ? (item?.price - item?.priceAfterDiscount).toFixed(
                                2
                              )
                            : item?.price - item?.priceAfterDiscount > 0
                            ? item?.price - item?.priceAfterDiscount + ".00"
                            : "0.00"}
                        </td>
                      )}
                      {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                        <td className="text-right pl-2 text-xs font-serif">
                          {isFloat(item?.sponsorshipAmount)
                            ? (item?.sponsorshipAmount).toFixed(2)
                            : item?.sponsorshipAmount + ".00" || "0.00"}
                          <span>({item?.sponsorshipInfo?.sponsorship}%)</span>
                        </td>
                      ) : null}
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.taxAmount)
                          ? (item?.taxAmount).toFixed(2)
                          : item?.taxAmount + ".00" || "0.00"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.totalAfterDiscount)
                          ? (item?.totalAfterDiscount).toFixed(2)
                          : item?.totalAfterDiscount + ".00" || "0.00"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table className="w-full mt-2">
                <thead className=" border-t-2 border-b-2 border-gray-800">
                  <tr>
                    <th className="text-left font-semibold text-xs font-serif">
                      #
                    </th>
                    <th className="text-left font-semibold text-xs font-serif">
                      Cancelled Item Details
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Unit Price
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Qty
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Price
                    </th>
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? null : (
                      <th className="pl-2 text-right font-semibold text-xs font-serif">
                        Discount Amt
                      </th>
                    )}
                    {ordersData?.orderType ===
                    MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="pl-2 text-right font-semibold text-xs font-serif"
                      >
                        Sponsored Amt (%)
                      </th>
                    ) : null}
                    <th className="text-right font-semibold text-xs font-serif">
                      Tax Amt
                    </th>
                    <th className="text-right font-semibold text-xs font-serif">
                      Net Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {creditNote?.lineItems?.map((item: any, index: number) => (
                    //item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)

                    <tr key={index}>
                      <td className="text-left font-serif  text-xs">
                        {index + 1}
                      </td>
                      <td className="text-left w-40 break-words pt-2 font-serif  text-xs">
                        {item?.itemName
                          ? underscoreWordBreak(item?.itemName)
                          : "--"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.unitPrice)
                          ? (item?.unitPrice).toFixed(2)
                          : item?.unitPrice + ".00" || "0.00"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {item?.quantity ? item?.quantity : "--"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.price)
                          ? (item?.price).toFixed(2)
                          : item?.price + ".00" || "0.00"}
                      </td>
                      {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                        <td className="text-right pl-2 text-xs font-serif">
                          {isFloat(item?.price - item?.priceAfterDiscount)
                            ? (item?.price - item?.priceAfterDiscount).toFixed(
                                2
                              )
                            : item?.price - item?.priceAfterDiscount > 0
                            ? item?.price - item?.priceAfterDiscount + ".00"
                            : "0.00"}
                        </td>
                      )}
                      {ordersData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                        <td className="text-right pl-2 text-xs font-serif">
                          {isFloat(item?.sponsorshipAmount)
                            ? (item?.sponsorshipAmount).toFixed(2)
                            : item?.sponsorshipAmount + ".00" || "0.00"}
                          <span>({item?.sponsorshipInfo?.sponsorship}%)</span>
                        </td>
                      ) : null}
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.taxAmount)
                          ? (item?.taxAmount).toFixed(2)
                          : item?.taxAmount + ".00" || "0.00"}
                      </td>
                      <td className="text-right font-serif  text-xs">
                        {isFloat(item?.totalAfterDiscount)
                          ? (item?.totalAfterDiscount).toFixed(2)
                          : item?.totalAfterDiscount + ".00" || "0.00"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between mt-6">
              <table>
                <thead className="flex">
                  <tr>
                    <th className="border-t-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-20 border-gray-800">
                      Client Type
                    </th>
                    <th className="border-t-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-28  border-gray-800">
                      Name
                    </th>
                    <th className=" border-t-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-10 border-gray-800">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="flex mt-2">
                  <tr>
                    <td className="font-serif text-xs ">
                      {creditNote?.creditTo?.clientType
                        ? creditNote?.creditTo?.clientType
                        : "--"}
                    </td>
                  </tr>
                  <tr>
                    <td className="pl-12  w-60 font-serif text-xs ">
                      {creditNote?.creditTo?.name
                        ? creditNote?.creditTo?.name
                        : "--"}
                    </td>
                  </tr>
                  <tr>
                    <td className=" text-xs font-serif ">
                      {isFloat(creditNote?.totalAmount)
                        ? (creditNote?.totalAmount).toFixed(2)
                        : creditNote?.totalAmount + ".00" || "0.00"}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="flex m-2">
                <div className="flex">
                  <div className="ml-2">
                    <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                      Total Amount
                    </div>
                    <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                      Total After Discount
                    </div>
                    <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                      Credit Amount
                    </div>
                  </div>
                  <div className="ml-2">
                    <div className="text-xs font-serif text-gray-800 font-serif">
                      :
                    </div>
                    <div className="text-xs font-serif text-gray-800 font-serif">
                      :
                    </div>
                    <div className="text-xs font-serif text-gray-800 font-serif">
                      :
                    </div>
                  </div>
                  <div className="">
                    <div className="text-xs text-right font-serif text-gray-600 ml-2">
                      {isFloat(ordersData?.totalAmount)
                        ? (ordersData?.totalAmount).toFixed(2)
                        : ordersData?.totalAmount + ".00" || "0.00"}
                    </div>
                    <div className="text-xs text-right font-serif text-gray-600 ml-2">
                      {isFloat(ordersData?.totalAfterDiscount)
                        ? (ordersData?.totalAfterDiscount).toFixed(2)
                        : ordersData?.totalAfterDiscount + ".00" || "0.00"}
                    </div>
                    <div className="text-xs text-right font-serif text-gray-600 ml-2">
                      {isFloat(creditNote?.creditAmount)
                        ? (creditNote?.creditAmount).toFixed(2)
                        : creditNote?.creditAmount + ".00" || "0.00"}
                      {/* {item?.totalAfterDiscount ? Math.round(item?.totalAfterDiscount) : "--"} */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-between mt-10">
              <div>
                <span className="font-semibold text-gray-black font-serif text-xs">
                  Credited Amount in Rupees:
                </span>
                <span className="pl-3 text-xs font-serif">
                  {inWords(Math.round(creditNote?.creditAmount))}
                </span>
              </div>
              <div className="text-xs font-serif">
                <span className="font-semibold text-gray-black font-serif text-xs">
                  Authorized Signature
                </span>
                <span className="pl-3 text-xs font-serif">
                  (
                  {ordersData?.metaInfo?.user_metadata?.fullName
                    ? ordersData?.metaInfo?.user_metadata?.fullName
                    : "--"}
                  )
                </span>
              </div>
              {loading ? (
                <div className="mb-8 ml-4">
                  <Loader />
                </div>
              ) : null}
            </div>
          </div>
          <div className=" border-t-2 border-gray-800 mt-6 break-inside-avoid">
            <div className="font-semibold text-xs text-gray-900 font-serif">
              {" "}
            </div>
            <Markup
              className="text-[9px] px-2"
              content={footerContentPref?.preferenceInfo?.footer}
            />
          </div>
        </div>
        </div>
      </div>
    </>
  );
};

export default CreditNotePdf;
