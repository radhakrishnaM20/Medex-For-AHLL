import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { saveAs } from "file-saver";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import { dateNew } from "../Billing/ReUsableFunctions";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import { MedexOrderType } from "../../models/MedexOrder";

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

  const { visitId }: any = useRouter().query;

  const exchangeToken = localStorage.getItem("exchangeToken");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [estimateData, setEstimateData] = useState<any>("");
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();

  let date, month, year;
  let localTotalPaidAmount = 0;

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  useEffect(() => {
    if (router.query?.orderID) {
      const data = async () => {
        const res = await ordersService.getOrderByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        );
        setEstimateData(res?.data?.order);
        //window.print();
      };
      data();
    } else {
      const data = async () => {
        const res = await ordersService.getOrderByOrderId(
          orderID,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          authToken
        );
        setEstimateData(res?.data?.order);
      };
      data();
    }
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
      downloadEstimate === true ? sendWindowUrl() : null;
    }
    //{printEstimate===true ? window.print() : null}
  }, [downloadEstimate, open]);

  const sendWindowUrl = () => {
    setLoading(true);
    let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/estimatePdf?orderID=${orderID}&authToken=${exchangeToken}`;
    const billing = blobService
      .sendWindowurl(windowUrl)
      .then((response: any) => {
        console.log(response, "responseData");
        saveAs(
          response.data,
          `${estimateData?.customerInfo?.fullName}_estimate.pdf`
        );
        if (response?.status === 201) {
          window.close();
          setLoading(false);
        }
        console.log(response, "this is the response");
      })
      .catch((err) => console.log(err.message));
  };
console.log(estimateData,`estimateData`)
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
        : "";
    return str;
  }
  console.log(estimateData, "thisistheestimatedta");

  useEffect(() => {
    getAgeFromEpoch();
  }, [estimateData]);

  const getAgeFromEpoch = () => {
    let ageInEpoch;

    //invoiceData?.customerInfo?.dobInEpoch
    if (estimateData?.customerInfo?.dobInEpoch) {
      const birthYear =
        // dateNew(invoiceData?.customerInfo?.dobInEpoch)
        new Date(dateNew(estimateData?.customerInfo?.dobInEpoch)).getFullYear();

      const birtyMonth = new Date(
        dateNew(estimateData?.customerInfo?.dobInEpoch)
      ).getMonth();
      const birtydate = new Date(
        dateNew(estimateData?.customerInfo?.dobInEpoch)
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

  if (estimateData?.payments) {
    localTotalPaidAmount = estimateData?.payments?.reduce(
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

  const classNameForPrint = "pt-3 text-center pl-5 text-s font-serif";
  const classNameForDownload = "pt-3 text-left pl-5 text-s font-serif";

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
          <div className="flex-col ">
            <div className="absolute  h-16 w-16  scale-50">
              <Barcode
                option={"height:50"}
                value={estimateData?.customerInfo?.appUserDisplayId}
              />
            </div>
          </div>
          <div className="text-center ml-8">
            <div className="font-black text-2xl pt-8 font-serif">
              Estimate Bill
            </div>
          </div>
        </div>
        <div className="">
          <div className="mt-6 flex justify-between">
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
              </div>
              <div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
              </div>
              <div>
                <div className="text-s capitalize font-serif">
                  {estimateData?.customerInfo?.fullName
                    ? estimateData?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {epochAge ? epochAge : "--"} /{" "}
                  {estimateData?.customerInfo?.gender
                    ? estimateData?.customerInfo?.gender
                    : "--"}{" "}
                </div>
                <div className="text-s font-serif">
                  {estimateData?.customerInfo?.phone
                    ? estimateData?.customerInfo?.phone
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {estimateData?.customerInfo?.address
                    ? estimateData?.customerInfo?.address
                    : "--"}
                </div>
              </div>
            </div>
            <div className="mr-8 flex gap-8">
              <div>
                <div className="font-serif font-semibold text-s">UHID</div>
                <div className="font-semibold text-s font-serif">
                  Referred by
                </div>
                <div className="font-semibold text-s font-serif">Center</div>
                {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                <div className="font-semibold text-s font-serif">
                  Emp No/Auth Code
                </div>
                      ): null}
              </div>
              <div>
                <div>:</div>
                <div>:</div>
                <div>:</div>
                {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                <div>:</div>
                      ): null}
              </div>
              <div>
                <div className="text-s font-serif">
                  {estimateData?.customerInfo?.appUserDisplayId
                    ? estimateData?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {" "}
                  {estimateData?.referralInfo?.referrerType == "Doctor"
                    ? estimateData?.referralInfo?.referrerName
                    : "--"}
                </div>
                <div className="text-s font-serif">
                  {estimateData?.facilityInfo?.facilityName
                    ? estimateData?.facilityInfo?.facilityName
                    : "--"}
                </div>
                {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                <div className="text-s font-serif">
                  {" "}
                  {estimateData?.employerInfo?.employeeId
                    ? estimateData?.employerInfo?.employeeId
                    : "--"}
                </div>
                      ): null}
              </div>
            </div>
          </div>
          <div>
            <table className="w-full">
              <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-semibold font-serif text-s pt-1">#</th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Department
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Description of Service
                  </th>
                  {/* <th className="pl-10 font-semibold text-s font-serif">
                    Rate Card
                  </th> */}
                  {/* <th className="pl-5 font-semibold text-s font-serif">
                    Group
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Sub Group
                  </th> */}
                  <th className="pl-5 font-semibold text-s font-serif">
                    SAC Code
                  </th>
                  {/* <th className="pl-5 font-semibold text-s font-serif">
                    Item Details
                  </th> */}
                  <th className="pl-5 font-semibold text-s font-serif">
                    Unit Price
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Quatity
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                  Gross Value
                  </th>
                  {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                  <th className="pl-5 font-semibold text-s font-serif">
                    Discount Amount
                  </th>
                  )}
                  {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                      <th
                        scope="col"
                        className="pl-5 font-semibold text-s font-serif"
                      >
                        Sponsored Amount (Percent)
                      </th>
                    ) : null}
                  <th className="pl-5 font-semibold text-s font-serif">Tax</th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Net Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {estimateData?.lineItems?.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="pt-3 text-s font-serif text-center">
                      {index + 1}
                    </td>
                    <td className=" text-s text-center font-serif">
                      {item?.departmentInfo?.departmentName
                        ? item?.departmentInfo?.departmentName
                        : "--"}
                    </td>
                    <td className=" text-s text-center font-serif">
                      {item?.itemName ? item?.itemName : "--"}
                    </td>
                    {/* <td className="pl-8 pt-3 text-start text-s font-serif">
                      {estimateData?.lineItems?.[0]?.rateCardInfo
                        ?.rateCardName ? (
                        estimateData?.lineItems?.[0]?.rateCardInfo?.rateCardName
                      ) : (
                        <span className="flex flex-start">{"--"}</span>
                      )}
                    </td> */}
                    {/* <td className="text-center flex-start pt-3 text-s font-serif">
                      {item?.group?.groupName ? item?.group?.groupName : "--"}
                    </td>
                    <td className=" text-center pt-3 text-s font-serif">
                      {item?.subGroup?.subGroupName
                        ? item?.subGroup?.subGroupName
                        : "--"}
                    </td> */}
                    <td className="text-center flex-start pt-3 text-s font-serif">
                      {item?.group?.sacNumber ? item?.group?.sacNumber : "--"}
                    </td>
                    {/* <td
                      className={
                        router.query.authToken
                          ? classNameForPrint
                          : classNameForDownload
                      }
                    >
                      {item?.itemName ? item?.itemName : "--"}
                    </td> */}
                    <td className="pt-3 text-center text-s font-serif">
                      {item?.unitPrice ? item?.unitPrice : "--"}
                    </td>
                    <td className="pt-3 text-center text-s font-serif">
                      {item?.quantity ? item?.quantity : "--"}
                    </td>
                    <td className="pt-3 pl-5 text-center text-s font-serif">
                      {item?.unitPrice * item?.quantity
                        ? item?.unitPrice * item?.quantity
                        : "--"}
                    </td>
                    {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null :(
                    <td className="text-center pl-5 pt-3 text-s font-serif">
                        {item?.discountInfo?.discount ? (item?.price - item?.priceAfterDiscount) : "--"}
                    </td>
                      )}
                    {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                        <td className="text-center pl-5 pt-3 text-s font-serif">
                        {item?.sponsorshipAmount}<span>({item?.sponsorshipInfo?.sponsorship}%)</span>
                        </td> 
                      ): null
                      }
                    <td className="text-center pl-5 pt-3 text-s font-serif">
                    
                      {(item?.taxAmount.value >=0 ? item?.taxAmount : "--")}
                    </td>
                    <td className="pt-3 text-center text-s font-serif pl-5">
                      {item?.netValue ? item?.netValue : "--"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {estimateData?.payments ? (
            <div className="flex justify-between mt-10">
              <div>
                <div className="flex">
                  <div className="font-serif border-t-2 pt-2 font-bold text-s border-b-2 ml-3 pr-20 border-gray-800">
                    S.NO
                  </div>
                  <div className="font-serif border-t-2 pt-2 font-bold text-s border-b-2 ml-3 pr-20 border-gray-800">
                    Bill Paid
                  </div>
                  <div className="font-serif border-t-2 pt-2 font-bold text-s border-b-2 ml-3 pr-20 border-gray-800">
                    Payment Mode
                  </div>
                  <div className="font-serif border-t-2 pt-2 font-bold text-s border-b-2 ml-3 pr-20 border-gray-800">
                    Payment Status
                  </div>
                </div>
                {estimateData?.payments?.map((item: any, index: number) => (
                  <div key={index} className="flex mt-2">
                    <div className=" font-serif ml-3 w-36 text-s">
                      {index + 1}
                    </div>
                    <div className=" font-serif	w-52 text-s">
                      {item?.paymentAmount / 100
                        ? item?.paymentAmount / 100
                        : "--"}
                    </div>
                    <div className=" font-serif w-36 text-s">
                      {item?.paymentMethod ? item?.paymentMethod : "--"}
                    </div>
                    <div className="font-serif text-s">
                      {item?.paymentStatus ? item?.paymentStatus : "--"}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex mt-4">
                <div className="ml-4">
                  <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                    Total Amount
                  </div>
                  <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                    Amount Paid
                  </div>
                  <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                    Amount Due
                  </div>
                </div>
                <div className="ml-2">
                  <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                    :
                  </div>
                  <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                    :
                  </div>
                  <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                    :
                  </div>
                </div>
                <div className="">
                  <div className="text-s font-serif text-gray-600 ml-4">
                    {estimateData?.totalAmount
                      ? estimateData?.totalAmount
                      : "--"}
                  </div>
                  <div className="text-s font-serif text-gray-600 ml-4">
                    {localTotalPaidAmount ? localTotalPaidAmount : "--"}
                  </div>
                  <div className="text-s font-serif text-gray-600 ml-4">
                    {estimateData?.totalAmount - localTotalPaidAmount
                      ? estimateData?.totalAmount - localTotalPaidAmount
                      : "--"}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-end mt-3">
              <div className="">
                <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                  Total Amount
                </div>
                {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                  Sponsored Amount
                </div>
                      ): null}
                {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                  Total Discount
                </div>
                      )}
                <div className="text-s text-right font-serif font-bold  text-gray-800 font-serif">
                  Amount To Pay
                </div>
              </div>
              <div className="ml-2">
                <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
                <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
                <div className="text-s font-serif font-bold  text-gray-800 font-serif">
                  :
                </div>
              </div>
              <div className="">
                <div className="text-s font-serif text-gray-600 ml-4">
                  {estimateData?.totalAmount ? estimateData?.totalAmount : "--"}
                </div>
                {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? (
                        <div className="text-s font-serif text-gray-600 ml-4">{estimateData?.totalAmount - estimateData?.customerToPay}</div>
                        ):null}
                {estimateData?.orderType ===
                      MedexOrderType.CORPORATE_AGREEMENT ? null : (
                <div className="text-s font-serif text-gray-600 ml-4">
                  {estimateData?.totalAmount - estimateData?.customerToPay }
                </div>
                      )}
                <div className="text-s font-serif text-gray-600 ml-4">
                  {estimateData?.customerToPay}
                </div>
              </div>
            </div>
          )}
          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
          <div className="flex justify-between mt-4">
            <div>
              <span className="font-bold text-gray-800 font-serif text-s">
                Amount in Rupees:
              </span>
              <span className="pl-2 text-s font-serif">
                {inWords(estimateData?.customerToPay)}
              </span>
            </div>
            <div className="text-xs">
              <span className="font-bold text-gray-800 font-serif text-xs">
                Authorized Signature 
              </span>
              <span className="pl-3 text-xs font-serif">
                (
                {estimateData?.metaInfo?.user_metadata?.fullName
                  ? estimateData?.metaInfo?.user_metadata?.fullName
                  : "--"}
                )
              </span>
            </div>
          </div>
        </div>
        <div className="border-t-2 border-gray-800 mt-16">
          <div className="font-semibold text-md text-gray-900 font-serif pt-4"></div>
          <div>
            <Markup
              className="text-[11px] "
              content={footerContentPref?.preferenceInfo?.footer}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default EstimatePdf;
