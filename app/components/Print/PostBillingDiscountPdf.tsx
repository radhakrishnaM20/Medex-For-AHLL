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

const PostBillingDiscountPdf = ({ orderID }: any) => {
  const [creditNoteData, setCreditNoteData] = useState<any>();
  const [loading, setLoading] = useState(false);
  const { orderId, authToken }: any = useRouter().query;
  const router = useRouter();
  //   const [crNoteId, setCrNoteId] = useState(creditNoteID);
  //const creditNoteId  = router.query?.creditNoteId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const orderIDFromLocalStorage = localStorage.getItem(
    "orderIDFromLocalStorage"
  );
  const [headerPref, setHeadePref] = useState<any>();
  const [ordersData, setOrdersData] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  //creditNoteID = router?.query?.orderId
  // console.log(selectedCreditNoteItemId,localStorage,'creditNoteIDcreditNoteIDcreditNoteIDcreditNoteID');
  console.log(localStorage, "thislocalstorage");

  console.log(orderID, "order id for post bill print");

  const getOrdersData = async () => {
    let tempLineItems: any = [];
    const orderData = await getOrdersByOrderId(
      orderID ? orderID : orderIDFromLocalStorage,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    )
    console.log(orderData, "thisthehvrd")
    setOrdersData(orderData?.order);
      tempLineItems = orderData?.order?.lineItems;

    const data = creditNoteService
      .creditnoteByOrderId(
        orderID ? orderID : orderIDFromLocalStorage,
        authToken
      )
      .then((response) => {
        console.log(response, "response for credit not id asdf");
        response?.data?.CreditNote?.map((creditNote: any) => {
          if (creditNote?.lineItems?.length == tempLineItems?.length) {
            setCreditNoteData(creditNote);
          }
        });
      })

      .catch((err) => {
        console.log(err);
      });
    iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.HEADER_LOGO, authToken)
      .then((headerLogoPref: any) => {
        console.log("headerlogores", headerLogoPref);
        setHeadePref(headerLogoPref);
      })
      .catch((err) => {
        console.log(err);
      });
    iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.FOOTER_CONTENT, authToken)
      .then((footerContentPref: any) => {
        console.log("footerContentPref", footerContentPref);
        setFooterContentPref(footerContentPref);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  console.log(ordersData, "orderorderorder")

  useEffect(() => {
    getOrdersData();
  }, [orderID ? orderID : orderIDFromLocalStorage]);

  console.log(creditNoteData, "gvgfvgss");
  console.log(orderID, orderId, "thisorderid");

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

  const classNameForPrint = "text-right text-xs text font-serif";
  const classNameForDownload = "text-right pl-6 text-xs text font-serif";

  function isFloat(n : any){
    return Number(n) === n && n % 1 !== 0;
}

  return (
    <>
      <div className="m-2 pl-3 bg-white">
        <div className="flex justify-between">
          <img
            className="h-20 "
            src={headerPref?.preferenceInfo?.leftHeaderLogo}
          />
          <img
            className="w-64 h-20 "
            src={headerPref?.preferenceInfo?.rightHeaderLogo}
          />
        </div>
        <div className="border border-gray-900"></div>
        <div className="flex flex-col">
          <div className="flex-col">
            <div className="  h-2 w-2  scale-50">
              <Barcode
                options={"height:30px"}
                value={creditNoteData?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>
          <div className="text-center ml-8">
            <div className="font-black text-xl pt-8 font-serif">
              Post Billing Refund Note
            </div>
          </div>
        </div>
        <div className="pt-6">
          <div className="flex justify-between">
            <div className="flex gap-4">
              <div className="">
                <div className="font-semibold text-xs font-serif">Name</div>
                <div className="font-serif font-semibold text-xs">
                  Age/Gender
                </div>
                <div className="font-serif font-semibold text-xs">
                  Contact No.
                </div>
                <div className="font-serif font-semibold text-xs">Address</div>
                <div className="font-serif font-semibold text-xs">UHID</div>
              </div>
              <div className="font-serif font-semibold text-xs">
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
              </div>
              <div>
                <div className="text-xs capitalize font-serif">
                  {creditNoteData?.customerInfo?.fullName
                    ? creditNoteData?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {getAgeFromEpoch(dateNew(creditNoteData?.customerInfo?.dobInEpoch)) ? getAgeFromEpoch(dateNew(creditNoteData?.customerInfo?.dobInEpoch)) : "0"} /{" "}
                  {creditNoteData?.customerInfo?.gender
                    ? creditNoteData?.customerInfo?.gender
                    : "--"}{" "}
                </div>
                <div className="text-xs font-serif">
                  {creditNoteData?.customerInfo?.phone
                    ? creditNoteData?.customerInfo?.phone
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {" "}
                  {creditNoteData?.customerInfo?.address
                    ? creditNoteData?.customerInfo?.address
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {creditNoteData?.customerInfo?.appUserDisplayId
                    ? creditNoteData?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>
              </div>
            </div>
            <div className=" flex gap-4">
              <div>
                <div className="font-semibold text-xs font-serif">Bill No.</div>
                <div className="font-semibold text-xs font-serif">
                  Created Date
                </div>
                <div className="font-semibold text-xs font-serif">
                  Referred by
                </div>
                <div className="font-semibold text-xs font-serif">Center</div>
                <div className="font-semibold text-xs font-serif">
                  Emp No/Auth Code
                </div>
              </div>
              <div className="font-serif font-semibold text-xs">
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
              </div>
              <div>
                <div className="text-xs font-serif">
                  {creditNoteData?.creditNoteDisplayId
                    ? creditNoteData?.creditNoteDisplayId
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {dateNew(creditNoteData?.createdAt)
                    ? moment
                        .unix(creditNoteData?.createdAt)
                        .format(" MMM Do, YYYY, h:mm A")
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {" "}
                  {creditNoteData?.referralInfo?.referralType == "Doctor"
                    ? creditNoteData?.referralInfo?.referralName
                    : "Self"}
                </div>
                <div className="text-xs font-serif">
                  {creditNoteData?.facilityInfo?.facilityName
                    ? creditNoteData?.facilityInfo?.facilityName
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {" "}
                  {ordersData?.employerInfo?.employeeId
                    ? ordersData?.employerInfo?.employeeId
                    : "--"}
                </div>
              </div>
            </div>
          </div>
          <div>
            <table className="w-full">
              <thead className=" border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-semibold text-right  text-xs font-serif">S.NO</th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Item Details
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Unit Price
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Quantity
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Price
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Tax Amount
                  </th>
                  <th className="text-right font-semibold text-xs font-serif">
                    Amount After Discount
                  </th>
                </tr>
              </thead>
              <tbody>
                {creditNoteData?.lineItems?.map((item: any, index: number) => (
                  <tr key={index}>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {index + 1}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {item?.itemName ? item?.itemName : "--"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {isFloat(item?.unitPrice) ? Math.round(item?.unitPrice) : (item?.unitPrice) + ".00" || "0.00"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {(item?.quantity) ? (item?.quantity) : "--"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {isFloat(item?.price) ? Math.round(item?.price) : (item?.price) + ".00" || "0.00"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {isFloat(item?.taxAmount) ? Math.round(item?.taxAmount) : item?.taxAmount + ".00" || "0.00"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {isFloat(item?.totalAfterDiscount)
                        ? Math.round(item?.totalAfterDiscount)
                        : item?.totalAfterDiscount + ".00" || "0.00"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-6">
            <div>
              <div className="flex">
                <div className="border-t-2 pt-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-2 border-gray-800">
                  Client Type
                </div>
                <div className="border-t-2 pt-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-20 border-gray-800">
                  Name
                </div>
                {/* <div className="border-t-2 pt-2 font-semibold font-serif text-xs border-b-2 ml-3 lg:pr-16 sm:pr-10 border-gray-800">
                  Refund Mode
                </div> */}
                <div className="border-t-2 pt-2 font-semibold font-serif text-xs border-b-2 ml-3 pr-4 border-gray-800">
                  Amount
                </div>
              </div>
              <div className="flex mt-2">
                <div className=" ml-4 pl-1 w-18 font-serif text-xs text-start">
                  {creditNoteData?.creditTo?.clientType
                    ? creditNoteData?.creditTo?.clientType
                    : "--"}
                </div>
                <div className="pl-7 w-32  font-serif text-xs text-start">
                  {creditNoteData?.creditTo?.name
                    ? creditNoteData?.creditTo?.name
                    : "--"}
                </div>
                <div className="pl-6 text-xs font-serif text-right">
                  {isFloat(creditNoteData?.totalAmount)
                    ? Math.round(creditNoteData?.totalAmount)
                    : creditNoteData?.totalAmount + ".00" || "0.00"}
                </div>
              </div>
            </div>
            <div className="flex mt-6">
              <div className="ml-2">
                <div className="text-xs text-left  font-serif font-bold  text-gray-800 font-serif">
                  Total Amount
                </div>
                <div className="text-xs text-left  font-serif font-bold  text-gray-800 font-serif">
                Refundable Amount
                </div>
                <div className="text-xs text-left font-serif font-bold  text-gray-800 font-serif">
                  Final Amount
                </div>
              </div>
              <div className="ml-2">
                <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
                <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
                <div className="text-xs font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
              </div>
              {/* {creditNoteData?.lineItems?.map((item: any, index: number) => (
                  item?.itemId === (selectedCreditNoteItemId ?  selectedCreditNoteItemId :localStorage?.creditNoteItemId)

                  ? */}
              <div className="ml-2">
                <div className="text-xs text-right font-serif text-gray-600 ml-4">
                  {ordersData?.totalAfterDiscount
                    ? ordersData?.totalAfterDiscount
                    : "--"}
                </div>
                <div className="text-xs text-right font-serif text-gray-600 ml-4">
                  {creditNoteData?.creditAmount
                    ? (Math.round(creditNoteData?.creditAmount))
                    : "--"}
                  {/* {item?.totalAfterDiscount ? Math.round(item?.totalAfterDiscount) : "--"} */}
                </div>
                <div className="text-xs text-right font-serif text-gray-600 ml-4">
                  {Math.round(ordersData?.totalAfterDiscount - creditNoteData?.creditAmount)}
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
                {inWords(Math.round(creditNoteData?.creditAmount))}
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
        <div className="border-t-2 border-gray-800 mt-4">
          <div className="font-semibold text-xs text-gray-900 font-serif">
            {" "}
          </div>
          <Markup
            className="text-[10px] px-2"
            content={footerContentPref?.preferenceInfo?.footer}
          />
        </div>
      </div>
    </>
  );
};

export default PostBillingDiscountPdf;
