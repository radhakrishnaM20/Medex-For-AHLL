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

  const exchangeToken = localStorage.getItem("exchangeToken");

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [loading, setLoading] = useState(false);
  const [headerPref, setHeadePref] = useState<any>();
  const [estimateData, setEstimateData] = useState<any>("");
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [blockSize,setBlockSize]=useState(0)

  const preferencesList = useAppSelector((state: any) => state?.preferences);
  console.log(preferencesList, "useAppSelector");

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
        setEstimateData(res?.data?.order);
      };
      data();
    }
  };

  const HeaderFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  };

  const FooterFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS,
      authToken
    );
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  const PrintFun = () => {
    if (router.query.authToken) {
      window.print();
    }
  };

  useEffect(() => {
    EstimatePdfData();
    HeaderFun();
    FooterFun();

    const myTimeout = setTimeout(PrintFun, 1500);

    {
      downloadEstimate === true ? sendWindowUrl() : null;
    }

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
  console.log(estimateData, `estimateData`);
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
        "Rupees only"
        : "Rupees only";
    return str;
  }
  console.log(estimateData, "thisistheestimatedta");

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
        console.log(
          Number(accumulator) + Number(item?.paymentAmount / 100),
          "accumulator"
        );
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

  const tableSize = () => {
      const tableElement=document.getElementById('lineItemTable_1')
      const html:any=tableElement?.innerHTML
      console.log(html?.length, "length of table")
      return html?.length;
  } 

  console.log(blockSize, "thisSizeiswhatIwant")
  return (
    <>
      <div id="data" className={styles.media}>
        <div className="p-5 bg-white">
          <div className="print:fixed print:top-2">
            <div className="flex print:max-h-[4rem] print:w-auto">
              <img src={headerPref} />
            </div>
            <div className="border border-gray-900"></div>
          </div>
          <table className="w-full" id='lineItemTable_1'>
            <thead className="">
              <tr>
                <td>
                  <div className="print:h-[80px]">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody className="">
              <tr>
                <td>
                  <div className="print:-mt-[1.5rem]">
                    <div className="flex flex-col">
                      <div className="flex-col ">
                        <div className="print:flex	print:-mt-[4.5rem] print:-mb-[16rem] print:-ml-[4rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                          <Barcode
                            value={estimateData?.customerInfo?.appUserDisplayId}
                          />
                        </div>
                      </div>
                      <div className="text-center ml-8">
                        <div className="font-black lg:text-xl print:text-[0.875rem] lg:pt-8 print:pt-8 font-serif">
                          Estimate Bill
                        </div>
                      </div>
                    </div>
                    <div className="">
                      <div className="mt-6 flex justify-between">
                        <div className="flex lg:gap-2 print:gap-1">
                          <div className="">
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Name
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Age/Gender
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Contact No.
                            </div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              Address
                            </div>
                            {estimateData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.65rem]">
                                Corporate
                              </div>
                            ) : null}
                            {estimateData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif break-words font-semibold lg:text-xs print:text-[.65rem]">
                                Plan
                              </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            {estimateData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                             <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            ) : null}
                            {estimateData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                              {estimateData?.customerInfo?.fullName
                                ? estimateData?.customerInfo?.fullName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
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
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {estimateData?.customerInfo?.phone
                                ? estimateData?.customerInfo?.phone
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                              {" "}
                              {estimateData?.customerInfo?.address
                                ? estimateData?.customerInfo?.address
                                : "--"}
                            </div>
                            {estimateData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                              {" "}
                              {estimateData?.employerInfo?.employerName
                                ? estimateData?.employerInfo?.employerName
                                : "--"}
                            </div>
                            ) : null}
                            {estimateData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                              {" "}
                              {estimateData?.lineItems?.[0]?.agreementInfo
                                  ?.aggrementName
                                ? estimateData?.lineItems?.[0]?.agreementInfo
                                ?.aggrementName
                                : "--"}
                            </div>
                            ) : null}
                          </div>
                        </div>
                        <div className="lg:mr-8 flex lg:gap-2 print:gap-1">
                          <div>
                            <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                              UHID
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Referred by
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Center
                            </div>
                            <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                              Emp No/Auth Code
                            </div>
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null :
                              <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Prescribed Doctor
                              </div>
                            }
                          </div>
                          <div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            <div className="font-serif lg:text-xs print:text-[.65rem]">
                              :
                            </div>
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null :
                              <div className="font-serif lg:text-xs print:text-[.65rem]">
                                :
                              </div>
                            }
                          </div>
                          <div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {estimateData?.customerInfo?.appUserDisplayId
                                ? estimateData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {" "}
                              {estimateData?.referralInfo?.referralName
                                ? estimateData?.referralInfo?.referralName :
                                "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {estimateData?.facilityInfo?.facilityName
                                ? estimateData?.facilityInfo?.facilityName
                                : "--"}
                            </div>
                            <div className="lg:text-xs print:text-[.65rem] font-serif">
                              {" "}
                              {estimateData?.employerInfo?.employeeId
                                ? estimateData?.employerInfo?.employeeId
                                : "--"}
                            </div>
                            {estimateData?.orderType ===
                              MedexOrderType.CORPORATE_AGREEMENT ? null :
                              <div className="lg:text-xs print:text-[.65rem] print:lowercase font-serif">
                                {estimateData?.prescribedInfo?.doctorName
                                  ? estimateData?.prescribedInfo?.doctorName
                                  : "--"}
                              </div>
                            }

                          </div>
                        </div>
                      </div>
                      <div>
                        <table className=" w-full mt-3">
                          <thead className=" w-full border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-semibold font-serif lg:text-xs print:text-[.65rem] pt-1">
                                #
                              </th>
                              <th className="pl-2 font-semibold text-center lg:text-xs print:text-[.65rem] font-serif">
                                Department
                              </th>
                              <th className="break-words pl-2 font-semibold text-center lg:text-xs print:text-[.65rem] font-serif">
                                Description of Service
                              </th>
                              <th className="pl-2 font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                SAC Code
                              </th>
                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Unit Price
                              </th>
                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Qty
                              </th>
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                  Discount Amt
                                </th>
                              )}
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <th
                                  scope="col"
                                  className="pl-2 text-right font-semibold lg:text-xs print:text-[.65rem] font-serif"
                                >
                                  Sponsored Amt (%)
                                </th>
                              ) : null}
                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Gross Value
                              </th>

                              <th className="pl-2 text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Tax
                              </th>
                              <th className=" pl-2 text-right font-semibold lg:text-xs print:text-[.65rem] font-serif">
                                Net Value
                              </th>
                            </tr>
                          </thead>
                          <tbody className="">
                            {estimateData?.lineItems?.map(
                              (item: any, index: number) => (
                                <tr key={index}>
                                  <td className=" lg:text-xs print:text-[.65rem] font-serif text-center">
                                    {index + 1}
                                  </td>
                                  <td className="pl-2 lg:text-xs print:text-[.65rem] text-center break-words font-serif">
                                    {item?.itemDescription === "Registration"
                                      ? "Registration"
                                      : item?.departmentInfo?.departmentName ||
                                      item?.careProviderInfo?.specialityInfo
                                        ?.specialityName ||
                                      item?.inclusions?.[0]?.departmentInfo
                                        ?.departmentName ||
                                      "--"}
                                  </td>
                                  <td className="break-words pl-2 lg:text-xs print:text-[.65rem] text-center font-serif">
                                    {item?.itemName
                                      ? underscoreWordBreak(item?.itemName)
                                      : "--"}
                                      {/* {len(item?.itemName)} */}
                                      {/* { console.log(len(item?.itemName), "MagicMadnessHeavenSins")} */}
                                  </td>
                                  <td className="text-center pl-2 flex-start lg:pt-3 lg:text-xs print:text-[.65rem] font-serif">
                                    {item?.group?.sacNumber
                                      ? item?.group?.sacNumber
                                      : "--"}
                                  </td>
                                  <td className="lg:pt-3 pl-2 text-right lg:text-xs print:text-[.65rem] font-serif">
                                    {isFloat(Number(item?.unitPrice))
                                      ? (item?.unitPrice).toFixed(2)
                                      : item?.unitPrice + ".00" || "0.00"}
                                  </td>
                                  <td className="lg:pt-3 pl-2 text-right lg:text-xs print:text-[.65rem] font-serif">
                                    {item?.quantity ? item?.quantity : "--"}
                                  </td>

                                  {estimateData?.orderType ===
                                    MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                    <td className="text-right pl-2 lg:pt-3 lg:text-xs print:text-[.65rem] font-serif">
                                      {isFloat(
                                        Number(
                                          item?.price - item?.priceAfterDiscount
                                        )
                                      )
                                        ? (
                                          item?.price -
                                          item?.priceAfterDiscount
                                        ).toFixed(2)
                                        : item?.price -
                                          item?.priceAfterDiscount >
                                          0
                                          ? item?.price -
                                          item?.priceAfterDiscount +
                                          ".00"
                                          : "0.00"}
                                    </td>
                                  )}
                                  {estimateData?.orderType ===
                                    MedexOrderType.CORPORATE_AGREEMENT ? (
                                    <td className="text-right pl-2 lg:pt-3 lg:text-xs print:text-[.65rem] font-serif">
                                      {isFloat(item?.sponsorshipAmount)
                                        ? (item?.sponsorshipAmount).toFixed(2)
                                        : item?.sponsorshipAmount + ".00" ||
                                        "0.00"}
                                      <span>
                                        ({item?.sponsorshipInfo?.sponsorship}%)
                                      </span>
                                    </td>
                                  ) : null}
                                  {
                                    <td className=" pl-2 lg:pt-3 text-right lg:text-xs print:text-[.65rem] font-serif">
                                      {isFloat(
                                        item?.unitPrice * item?.quantity -
                                        (item?.priceAfterDiscount
                                          ? item?.price -
                                          item?.priceAfterDiscount
                                          : item?.price - item?.price)
                                      )
                                        ? (
                                          item?.unitPrice * item?.quantity -
                                          (item?.priceAfterDiscount
                                            ? item?.price -
                                            item?.priceAfterDiscount
                                            : item?.price - item?.price)
                                        ).toFixed(2)
                                        : item?.unitPrice * item?.quantity -
                                        (item?.priceAfterDiscount
                                          ? item?.price -
                                          item?.priceAfterDiscount
                                          : item?.price - item?.price) +
                                        ".00" || "0.00"}
                                    </td>
                                  }

                                  <td className="text-right pl-2 lg:pt-3 lg:text-xs print:text-[.65rem] font-serif">
                                    {isFloat(
                                      item?.taxAfterDiscount
                                        ? item?.taxAfterDiscount
                                        : item?.taxAmount
                                    )
                                      ? (item?.taxAfterDiscount
                                        ? item?.taxAfterDiscount
                                        : item?.taxAmount
                                      ).toFixed(2)
                                      : Number(
                                        item?.taxAfterDiscount
                                          ? item?.taxAfterDiscount
                                          : item?.taxAmount
                                      ) + ".00" || "0.00"}
                                  </td>
                                  <td className="pl-2 lg:pt-3 text-right break-words lg:text-xs print:text-[.65rem] font-serif">
                                    {isFloat(
                                      item?.totalAfterDiscount > 0
                                        ? item?.totalAfterDiscount
                                        : item?.netValue
                                    )
                                      ? (item?.totalAfterDiscount > 0
                                        ? item?.totalAfterDiscount
                                        : item?.netValue
                                      ).toFixed(2)
                                      : (item?.totalAfterDiscount > 0
                                        ? item?.totalAfterDiscount
                                        : item?.netValue) + ".00" || "0.00"}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                      {estimateData?.payments?.length ? (
                        <div className="flex justify-between pt-2 break-inside-avoid mt-6">
                          <div className="">
                            <div className="flex">
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.65rem] border-b-2 lg:ml-3 print:ml-1 pr-1 border-gray-800">
                                S.No
                              </div>
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.65rem] border-b-2 lg:ml-3 print:ml-1 pr-8 border-gray-800">
                                Bill Paid
                              </div>
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.65rem] border-b-2 lg:ml-3 print:ml-1 lg:pr-20 print:pr-[2.5rem] border-gray-800">
                                Payment Mode
                              </div>
                              <div className="font-serif border-t-2  font-bold lg:text-xs print:text-[.65rem] border-b-2 lg:ml-3 print:ml-1 pr-1  border-gray-800">
                                Payment Status
                              </div>
                            </div>
                            {estimateData?.payments?.map(
                              (item: any, index: number) => (
                                <div key={index} className="flex mt-2 ">
                                  <div className=" font-serif lg:ml-6 print:ml-[.5rem] lg:text-xs print:text-[.65rem]">
                                    {index + 1}
                                  </div>
                                  <div className=" text-right lg:w-20 print:w-[4.5rem] justify-end  font-serif lg:text-xs print:text-[.65rem]">
                                    {isFloat(item?.paymentAmount / 100)
                                      ? (item?.paymentAmount / 100).toFixed(2)
                                      : item?.paymentAmount / 100 + ".00" ||
                                      "0.00"}
                                  </div>
                                  <div className=" font-serif lg:pl-16 print:pl-[2rem] break-words  lg:w-56 print:w-[9rem] lg:text-xs print:text-[.65rem]">
                                    {item?.paymentMethod
                                      ? item?.paymentMethod
                                      : "--"}
                                  </div>
                                  <div className="font-serif capitalize lg:text-xs print:text-[.65rem]">
                                    {item?.paymentStatus
                                      ? item?.paymentStatus
                                      : "--"}
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                          <div className="flex lg:m-2 print:mt-4">
                            <div className="flex break-inside-avoid">
                              <div className="">
                                <div className="lg:text-xs print:text-[.65rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Total Amount
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Amt After Discount
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Amount Paid
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] text-left lg:mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Amount Due
                                </div>
                              </div>
                              <div className="">
                                <div className="lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                                  :
                                </div>
                              </div>
                              <div className="">
                                <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(estimateData?.totalAmount)
                                    ? (estimateData?.totalAmount).toFixed(2)
                                    : estimateData?.totalAmount + ".00" ||
                                    "0.00"}
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(estimateData?.totalAfterDiscount)
                                    ? (estimateData?.totalAfterDiscount).toFixed(
                                      2
                                    )
                                    : estimateData?.totalAfterDiscount +
                                    ".00" || "0.00"}
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(localTotalPaidAmount)
                                    ? localTotalPaidAmount.toFixed(2)
                                    : localTotalPaidAmount + ".00" || "0.00"}
                                </div>
                                <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(
                                    estimateData?.totalAfterDiscount -
                                      localTotalPaidAmount
                                      ? estimateData?.totalAfterDiscount -
                                      localTotalPaidAmount
                                      : estimateData?.customerToPay
                                  )
                                    ? (estimateData?.totalAfterDiscount -
                                      localTotalPaidAmount
                                      ? estimateData?.totalAfterDiscount -
                                      localTotalPaidAmount
                                      : estimateData?.customerToPay
                                    ).toFixed(2)
                                    : (estimateData?.totalAfterDiscount -
                                      localTotalPaidAmount
                                      ? estimateData?.totalAfterDiscount -
                                      localTotalPaidAmount
                                      : estimateData?.customerToPay) +
                                    ".00" || "0.00"}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex break-inside-avoid justify-end m-3">
                          <div className="flex">
                            <div className="">
                              <div className="lg:text-xs print:text-[.65rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                                Total Amount
                              </div>
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.65rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Corporate Due
                                </div>
                              ) : null}
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <div className="lg:text-xs print:text-[.65rem] text-left mr-4 font-serif font-bold  text-gray-800 font-serif">
                                  Total Discount
                                </div>
                              )}
                              <div className="lg:text-xs print:text-[.65rem] text-left mr-4  font-serif font-bold  text-gray-800 font-serif">
                                Amount To Pay
                              </div>
                            </div>
                            <div className="">
                              <div className="lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                                :
                              </div>
                              <div className="lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                                :
                              </div>
                              <div className="lg:text-xs print:text-[.65rem] font-serif  text-gray-800 font-serif">
                                :
                              </div>
                            </div>
                            <div className="">
                              <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-1">
                                {isFloat(estimateData?.totalAmount)
                                  ? (estimateData?.totalAmount).toFixed(2)
                                  : estimateData?.totalAmount + ".00" || "0.00"}
                              </div>
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? (
                                <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(
                                    estimateData?.totalAmount -
                                    estimateData?.customerToPay
                                  )
                                    ? (
                                      estimateData?.totalAmount -
                                      estimateData?.customerToPay
                                    ).toFixed(2)
                                    : estimateData?.totalAmount -
                                    estimateData?.customerToPay +
                                    ".00" || "0.00"}
                                </div>
                              ) : null}
                              {estimateData?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT ? null : (
                                <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                                  {isFloat(
                                    estimateData?.totalAmount -
                                    estimateData?.customerToPay
                                  )
                                    ? (
                                      estimateData?.totalAmount -
                                      estimateData?.customerToPay
                                    ).toFixed(2)
                                    : estimateData?.totalAmount -
                                    estimateData?.customerToPay +
                                    ".00" || "0.00"}
                                </div>
                              )}
                              <div className="lg:text-xs print:text-[.65rem] text-right font-serif text-gray-600 ml-4">
                                {isFloat(estimateData?.customerToPay)
                                  ? (estimateData?.customerToPay).toFixed(2)
                                  : estimateData?.customerToPay + ".00" ||
                                  "0.00"}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      {loading ? (
                        <div className="mb-8 ml-4">
                          <Loader />
                        </div>
                      ) : null}
                      <div className="flex justify-between mt-3 break-inside-avoid">
                        <div className="">
                          <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.65rem]">
                            Amount in Rupees:
                          </span>
                          <span className="pl-2 lg:text-xs print:text-[.65rem] break-words  font-serif">
                            {inWords(
                              Math.round(
                                estimateData?.totalAfterDiscount -
                                  localTotalPaidAmount
                                  ? estimateData?.totalAfterDiscount -
                                  localTotalPaidAmount
                                  : estimateData?.customerToPay
                              )
                            )}
                          </span>
                        </div>
                        <div className="lg:text-xs print:text-[.65rem]">
                          <span className="font-bold text-gray-800 font-serif lg:text-xs print:text-[.65rem]">
                            Authorized Signature
                          </span>
                          <span className="pl-3 lg:text-xs print:text-[.65rem] font-serif">
                            (
                            {estimateData?.metaInfo?.user_metadata?.fullName
                              ? estimateData?.metaInfo?.user_metadata?.fullName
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
                {estimateData?.orderType ===
                            MedexOrderType.CORPORATE_AGREEMENT ? (
                              tableSize() > 13272 ? <div className="print:h-[100px]">&nbsp;</div> : null
                            ) : tableSize() > 13679 ? <div className="print:h-[100px]">&nbsp;</div> : null}
                  
                </td>
              </tr>
            </tfoot>
          </table>
          <div className="print:fixed print:bottom-4">
            <div className="border border-gray-900"></div>
            <div className="flex print:max-h-[4rem] print:w-auto">
              <img src={footerContentPref} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EstimatePdf;
