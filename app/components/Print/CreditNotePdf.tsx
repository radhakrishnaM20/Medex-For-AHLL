import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import creditNoteService from "../../services/creditNote.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import { saveAs } from "file-saver";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";

const CreditNotePdf = ({
  downloadCreditNote,
  setDownloadCreditNote,
  creditNoteID,
}: any) => {
  const [creditNote, setCreditNote] = useState<any>();
  const [loading, setLoading] = useState(false);
  const { orderId, authToken }: any = useRouter().query;
  const router = useRouter();
  const [crNoteId, setCrNoteId] = useState(creditNoteID);
  //const creditNoteId  = router.query?.creditNoteId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [headerPref, setHeadePref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  useEffect(() => {
    const data = creditNoteService
      .creditnoteByOrderId(
        orderId ? orderId : creditNoteID,
        // loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response) => {
        console.log(response?.data?.CreditNote, "response for credit not id");
        setCreditNote({ ...response?.data?.CreditNote });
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
    {
      downloadCreditNote === true ? sendWindowUrl() : null;
    }
  }, [downloadCreditNote, open]);

  console.log(creditNoteID, "isThisCreditNoteComing");

  const sendWindowUrl = async () => {
    setLoading(true);
    let windowUrl = `${
      process.env.NEXT_PUBLIC_AUTH0_ORIGIN
    }/print/creditNotePdf?orderId=${
      orderId ? orderId : creditNoteID
    }&authToken=${exchangeToken}`;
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
    "one ",
    "two ",
    "three ",
    "four ",
    "five ",
    "six ",
    "seven ",
    "eight ",
    "nine ",
    "ten ",
    "eleven ",
    "twelve ",
    "thirteen ",
    "fourteen ",
    "fifteen ",
    "sixteen ",
    "seventeen ",
    "eighteen ",
    "nineteen ",
  ];
  var b = [
    "",
    "",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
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
        : "";
    return str;
  }

  useEffect(() => {
    getAgeFromEpoch();
  }, [creditNote]);

  const getAgeFromEpoch = () => {
    let ageInEpoch;

    //invoiceData?.customerInfo?.dobInEpoch
    if (creditNote?.customerInfo?.dobInEpoch) {
      const birthYear =
        // dateNew(invoiceData?.customerInfo?.dobInEpoch)
        new Date(dateNew(creditNote?.customerInfo?.dobInEpoch)).getFullYear();

      const birtyMonth = new Date(
        dateNew(creditNote?.customerInfo?.dobInEpoch)
      ).getMonth();
      const birtydate = new Date(
        dateNew(creditNote?.customerInfo?.dobInEpoch)
      ).getDate();
      const today = new Date();
      console.log(birthYear, today, "dates details", birthYear);
      ageInEpoch = today.getFullYear() - birthYear;
      const m = today.getMonth() - birtyMonth;
      if (m < 0 || (m === 0 && today.getDate() < birtydate)) {
        ageInEpoch--;
      }
      ageInEpoch = Number(ageInEpoch);
      setEpochAge(ageInEpoch);
      console.log(ageInEpoch, "ageeeeeeeeeeeeeee");
      return ageInEpoch;
    }
  };

  // const classNameForPrint='pt-3 text-s font-serif lg:text-center'
  // const classNameForDownload='text-left text-s text font-serif'
  const classNameForPrint = "text-center text-s text font-serif";
  const classNameForDownload = "text-left ml-2 text-s text font-serif";

  return (
    <>
      <div className="m-2 pl-3 bg-white">
        <div className="flex justify-between">
          <img
            className="h-32 lg:-ml-16"
            src={headerPref?.preferenceInfo?.leftHeaderLogo}
          />
          <img
            className="w-80 h-32 lg:-mr-10"
            src={headerPref?.preferenceInfo?.rightHeaderLogo}
          />
        </div>
        <div className="border border-gray-900"></div>
        <div className="flex flex-col">
          <div className="flex-col">
            <div className="absolute  h-16 w-16  scale-50">
              <Barcode
                options={"height:30px"}
                value={creditNote?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>
          <div className="text-center ml-8">
            <div className="font-black text-2xl pt-8 font-serif">
              Credit Note
            </div>
          </div>
        </div>
        <div className="pt-4">
        <div className="flex justify-between">
            <div className="flex gap-8">
              <div className="">
                <div className="font-semibold text-s font-serif">Name</div>
                <div className="font-serif font-semibold text-s">
                  Age/Gender
                </div>
                <div className="font-serif font-semibold text-s">
                  Contact No.
                </div>
                <div className="font-serif font-semibold text-s">Address</div>
                <div className="font-serif font-semibold text-s">UHID</div>
              </div>
              <div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
              </div>
              <div>
                <div className="text-s font-serif">
                  {creditNote?.customerInfo?.fullName
                    ? creditNote?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {epochAge ? epochAge : "0"} /{" "}
                  {creditNote?.customerInfo?.gender
                    ? creditNote?.customerInfo?.gender
                    : "--"}{" "}
                </div>
                <div className="text-s font-serif">
                  {creditNote?.customerInfo?.phone
                    ? creditNote?.customerInfo?.phone
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {creditNote?.customerInfo?.address
                    ? creditNote?.customerInfo?.address
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {creditNote?.customerInfo?.appUserDisplayId
                    ? creditNote?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>
              </div>
            </div>
            <div className="mr-8 flex gap-8">
              <div>
                <div className="font-semibold text-s font-serif">Bill No.</div>
                <div className="font-semibold text-s font-serif">
                Created Date
                </div>
                <div className="font-semibold text-s font-serif">
                  Referred by
                </div>
                <div className="font-semibold text-s font-serif">Center</div>
                <div className="font-semibold text-s font-serif">
                  Emp No/Auth Code
                </div>
              </div>
              <div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
              </div>
              <div>
                <div className="text-s font-serif">
                  {creditNote?.creditNoteDisplayId
                    ? creditNote?.creditNoteDisplayId
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {dateNew(creditNote?.createdAt)
                    ? dateNew(creditNote?.createdAt)
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {creditNote?.referralInfo?.referrerType == "Doctor"
                    ? creditNote?.referralInfo?.referrerName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {creditNote?.facilityInfo?.facilityName
                    ? creditNote?.facilityInfo?.facilityName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {creditNote?.employerInfo?.employeeId
                    ? creditNote?.employerInfo?.employeeId
                    : "--"}
                </div>
              </div>
            </div>
          </div>
          {/* <div className="grid grid-cols-4 gap-4 mt-2">
            <div className="font-semibold text-s font-serif">Name</div>
            <div className="text-s font-serif">
              : {creditNote?.customerInfo?.fullName}
            </div>
            <div className="font-semibold text-s font-serif">Bill No.</div>
            <div className="text-s font-serif">
              : {creditNote?.creditNoteDisplayId}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-serif font-semibold text-s">Age/Gender</div>
            <div className="text-s font-serif">
              : {epochAge} / {creditNote?.customerInfo?.gender}{" "}
            </div>
            <div className="font-semibold text-s font-serif">Created Date</div>
            <div className="text-s font-serif">
              : {dateNew(creditNote?.createdAt)}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-semibold text-s font-serif">Contact No</div>
            <div className="text-s font-serif">
              : {creditNote?.customerInfo?.phone}
            </div>
            <div className="font-semibold text-s font-serif">Referred by</div>
            <div className="text-s font-serif">
              :{" "}
              {creditNote?.referralInfo?.referrerType == "Doctor"
                ? creditNote?.referralInfo?.referrerName
                : "--"}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-semibold text-s font-serif">Address</div>
            <div className="text-s font-serif">
              : {creditNote?.customerInfo?.address}
            </div>
            <div className="font-semibold text-s font-serif">Center</div>
            <div className="text-s font-serif">
              : {creditNote?.facilityInfo?.facilityName}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="font-semibold text-s font-serif">UHID</div>
            <div className="text-s font-serif">
              : {creditNote?.customerInfo?.appUserDisplayId}
            </div>
            <div className="font-semibold text-s font-serif">
              Emp No/Auth Code
            </div>
            <div className="text-s font-serif">
              :{" "}
              {creditNote?.employerInfo?.employeeId
                ? creditNote?.employerInfo?.employeeId
                : "--"}
            </div>
          </div> */}
          <div>
            <table className="w-full">
              <thead className=" border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-semibold text-s font-serif">S.NO</th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Item Details
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Unit Price
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Quantity
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Price
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                  Amount After Discount
                  </th>
                </tr>
              </thead>
              <tbody>
                {creditNote?.lineItems?.map((item: any, index: number) => (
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
                      {item?.unitPrice ? item?.unitPrice : "--"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {item?.quantity ? item?.quantity : "--"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {item?.price ? item?.price : "--"}
                    </td>
                    <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {item?.totalAfterDiscount ? item?.totalAfterDiscount : "--"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-6">
            <div>
              <div className="flex">
                <div className="border-t-2 pt-2 font-semibold font-serif text-s border-b-2 ml-3 lg:pr-16 sm:pr-10 border-gray-800">
                  Client Type
                </div>
                <div className="border-t-2 pt-2 font-semibold font-serif text-s border-b-2 ml-3 lg:pr-16 sm:pr-10 border-gray-800">
                  Name
                </div>
                {/* <div className="border-t-2 pt-2 font-semibold font-serif text-s border-b-2 ml-3 lg:pr-16 sm:pr-10 border-gray-800">
                  Refund Mode
                </div> */}
                <div className="border-t-2 pt-2 font-semibold font-serif text-s border-b-2 ml-3 lg:pr-16 sm:pr-10 border-gray-800">
                  Amount
                </div>
              </div>
              <div className="flex mt-2">
                <div className=" ml-4 lg:w-36 sm:w-24 font-serif text-s text-start">
                  {creditNote?.creditTo?.clientType ? creditNote?.creditTo?.clientType : "--"}
                </div>
                <div className="ml-2 w-32 font-serif text-s text-start">
                  {creditNote?.creditTo?.name ? creditNote?.creditTo?.name : "--"}
                </div>
                {/* <div className=" lg:w-36 sm:w-20 font-serif text-s text-left">
                  {creditNote?.creditTo?.refundMode}
                </div> */}
                <div className=" text-s font-serif text-right">
                  {creditNote?.totalAmount ? creditNote?.totalAmount : "--"}
                </div>
              </div>
            </div>
            {/* <div className="lg:mr-10">
              <div className="flex">
                <div className="text-s font-semibold text-gray-800 font-serif">
                  Total Amount:
                </div>
                <div className="text-s font-serif text-gray-600 ml-8">
                  {creditNote?.totalAmount ? creditNote?.totalAmount : "--"}
                </div>
              </div>
              <div className="flex">
                <div className="text-s font-semibold text-gray-800 font-serif">
                  Credit Amount:
                </div>
                <div className="text-s font-serif text-gray-600 ml-6">
                  {Math.round(creditNote?.creditAmount)}
                </div>
              </div>
            </div> */}
            <div className="flex mt-6">
              <div className="">
                <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                  Total Amount
                </div>
                <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                  Credit Amount
                </div>
              </div>
              <div className="ml-2">
                <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
                <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
              </div>
              {/* {creditNote?.lineItems?.map((item: any, index: number) => ( */}
                <div className="ml-2">
                  <div className="text-s font-serif text-gray-600 ml-4">
                    {creditNote?.totalAmount ? creditNote?.totalAmount : "--"}
                  </div>
                  <div className="text-s font-serif text-gray-600 ml-4">
                    {Math.round(creditNote?.creditAmount) ? Math.round(creditNote?.creditAmount) : "--"}
                  </div>
                </div>
              {/* ))} */}
            </div>
          </div>
          <div className="flex justify-between mt-10">
            <div>
              <span className="font-semibold text-gray-black font-serif text-s">
                Credited Amount in Rupees:
              </span>
              <span className="pl-3 text-s font-serif">
                {inWords(Math.round(creditNote?.creditAmount))}
              </span>
            </div>
            <div className="mr-4 text-s font-serif">
              <span className="font-semibold text-gray-black font-serif text-xs">
                Authorized Signature :
              </span>
              (Anjali Singh)
            </div>
          </div>
        </div>
        <div className="mt-4 border-t-2 border-gray-800 mt-16">
          <div className="font-semibold text-xs text-gray-900 font-serif pt-4">
            {" "}
          </div>
          <Markup
            className="text-[11px] px-2"
            content={footerContentPref?.preferenceInfo?.footer}
          />
        </div>
      </div>
    </>
  );
};

export default CreditNotePdf;
