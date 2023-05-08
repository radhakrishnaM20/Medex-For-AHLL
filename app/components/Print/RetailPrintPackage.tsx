import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import moment from "moment";

const RetailPrintPackage = () => {
  const { orderId, paymentId, authToken, facilityId }: any = useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const exchangeToken = localStorage.getItem("exchangeToken");
  const [invoiceData, setInvoiceData] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [ordersData, setOrdersData] = useState<any>();
  const preferencesList = useAppSelector((state: any) => state?.preferences);

  const OrdersData = async () => {
    const orderdata = await ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        console.log(response, `paymentlist`);
        setOrdersData(response?.data?.order);
      })

      .catch((err) => {
        console.log(err);
      });
  };

  const InvoiceData = async () => {
    const Invoicedata = await ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        console.log(response?.data?.invoice, "invoice data1");
        setInvoiceData(response?.data?.invoice);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const HeadersData = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  };

  const PrintFun = () => {
    window.print();
  };

  useEffect(() => {
    OrdersData();
    InvoiceData();
    HeadersData();

    const myTimeout = setTimeout(PrintFun, 1500);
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
  };

  const ReloadFun = () => {
    window.location.reload();
  };
  const routeBack = () => {
    router.push(`../billing/retailBill?orderId=${orderId}`);
    let timOut = setTimeout(ReloadFun);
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
    <div>
      <div className="bg-white-400 cursor-pointer w-6 h-6">
        {(window.onclick = routeBack)}
        <button>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
            />
          </svg>
        </button>
      </div>
      <div id="data">
        <div className="flex flex-col lg:p-4 bg-onPrimary">
          <div>
            <div className="flex justify-between">
              <img src={headerPref} />
            </div>
            <div className="border border-secondary-800"></div>
          </div>
          <table>
            <thead>
              <tr>
                <td>
                  <div className="p-2">&nbsp;</div>
                </td>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div className="lg:p-6 print:p-3 ">
                    <div className="p-2 border-2 border-secondary-700">
                      <div className="grid grid-cols-3 divide-x divide-gray-900">
                        <div className="col-span-2">
                          <div className="flex justify-between">
                            <div className="flex">
                              <div className="flex-col space-y-3">
                                <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                                  Name
                                </div>
                                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                  Address
                                </div>
                                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                  Plan
                                </div>
                                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                  Package
                                </div>
                              </div>
                              <div className="flex-col space-y-3">
                                <div className="font-serif lg:text-xs print:text-[.5rem] lg:pl-2">
                                  :
                                </div>
                                <div className="font-serif lg:text-xs print:text-[.5rem] lg:pl-2">
                                  :
                                </div>
                                <div className="font-serif lg:text-xs print:text-[.5rem] lg:pl-2">
                                  :
                                </div>
                                <div className="font-serif lg:text-xs print:text-[.5rem] lg:pl-2">
                                  :
                                </div>
                              </div>
                              <div className="flex-col space-y-3">
                                <div className="lg:text-xs print:text-[.5rem] capitalize font-serif pl-2">
                                  {ordersData?.customerInfo?.fullName
                                    ? ordersData?.customerInfo?.fullName
                                    : "--"}
                                </div>
                                <div className="lg:text-xs print:text-[.5rem] font-serif pl-2">
                                  {ordersData?.customerInfo?.address
                                    ? ordersData?.customerInfo?.address
                                    : "--"}
                                </div>
                                <div className="lg:text-xs print:text-[.5rem] capitalize font-serif pl-2">
                                  {ordersData?.agreementInfo?.agreementName
                                    ? ordersData?.agreementInfo?.agreementName
                                    : "--"}
                                </div>
                                <div className="lg:text-xs print:text-[.5rem] capitalize font-serif pl-2">
                                  {ordersData?.lineItems?.[0]?.itemName
                                    ? ordersData?.lineItems?.[0]?.itemName
                                    : "--"}
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className="flex-col lg:mr-6 space-y-3">
                                <div className="flex">
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                    Age :{" "}
                                  </div>
                                  <span className="lg:text-xs print:text-[.5rem] font-serif lg:pl-2">
                                    {getAgeFromEpoch(
                                      dateNew(
                                        ordersData?.customerInfo?.dobInEpoch
                                      )
                                    )
                                      ? getAgeFromEpoch(
                                          dateNew(
                                            ordersData?.customerInfo?.dobInEpoch
                                          )
                                        )
                                      : "--"}
                                  </span>
                                </div>
                                <div className="flex">
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                                    sex :{" "}
                                  </div>
                                  <span className="lg:text-xs print:text-[.5rem] font-serif pl-2">
                                    {ordersData?.customerInfo?.gender
                                      ? ordersData?.customerInfo?.gender
                                      : "--"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="flex pl-4">
                            <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">
                              UHID:
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {ordersData?.customerInfo?.appUserDisplayId
                                ? ordersData?.customerInfo?.appUserDisplayId
                                : "--"}
                            </div>
                          </div>
                          <div className="flex lg:h-4 lg:w-[20rem] lg:-ml-16 print:-translate-y-8 lg:scale-50">
                            <Barcode
                              value={ordersData?.customerInfo?.appUserDisplayId}
                            />
                            <div></div>
                          </div>
                          <div className="lg:mt-16 flex pl-4 print:-mt-16">
                            <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                              OP No:
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {ordersData?.customerInfo?.opNumer
                                ? ordersData?.customerInfo?.opNumer
                                : "--"}
                            </div>
                          </div>
                          <div className="flex pl-4">
                            <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                              Bill No:
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-ser if">
                              {invoiceData?.invoiceDisplayId
                                ? invoiceData?.invoiceDisplayId
                                : "--"}
                            </div>
                          </div>
                          <div className="flex pl-4">
                            <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">
                              Date:
                            </div>
                            <div className="lg:text-xs print:text-[.5rem] font-serif">
                              {ordersData?.openInfo?.openedAt
                                ? moment
                                    .unix(ordersData?.openInfo?.openedAt)
                                    .format(" MMM Do, YYYY, h:mm A")
                                : "--"}
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* <div className="flex justify-between">
            <div className="flex gap-2">
              <div className="">
                <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">Name</div>

                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">Address</div>

                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">plan</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">Package Name</div>
              </div>
              <div className="">
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
              </div>
              <div>
                <div className="lg:text-xs print:text-[.5rem] capitalize font-serif">
                    {console.log(ordersData, "fullName")}
                  {ordersData?.customerInfo?.fullName
                    ? ordersData?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.5rem] capitalize font-serif">
                  {ordersData?.customerInfo?.address
                    ? ordersData?.customerInfo?.address
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.5rem] capitalize font-serif">
                  {ordersData?.agreementInfo?.agreementName
                    ? ordersData?.agreementInfo?.agreementName
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.5rem] capitalize font-serif">
                  {ordersData?.lineItems?.[0]?.itemName
                    ? ordersData?.lineItems?.[0]?.itemName
                    : "--"}
                </div>
              </div>
            </div>
            <div className="flex  gap-2">
              <div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">Age</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">sex</div>
              </div>
              <div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
              </div>
              <div>
                <div className="lg:text-xs print:text-[.5rem] font-serif">
                  {getAgeFromEpoch(dateNew(ordersData?.customerInfo?.dobInEpoch)) ? getAgeFromEpoch(dateNew(ordersData?.customerInfo?.dobInEpoch)) : "--"}
                </div>
                <div className="lg:text-xs print:text-[.5rem] font-serif">
                  {ordersData?.customerInfo?.gender
                    ? ordersData?.customerInfo?.gender
                    : "--"}
                </div>
              </div>
            </div>
            <div className=" border-r-2 border-onSecondary"></div>
            <div className=" flex gap-2">
              <div className="">
                <div className="font-semibold lg:text-xs print:text-[.5rem] font-serif">UHID</div>
                <div className="flex-col p-0">
                  <div className="  h-16 w-16  scale-50  ">
                    <Barcode
                      options={"height:30px"}
                      value={ordersData?.customerInfo?.appUserDisplayId}
                    />
                  </div>
                </div>

                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">OP No.</div>

                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">Bill No.</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">Date</div>
              </div>
              <div className="">
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.5rem]">:</div>
              </div>
              <div>
                <div className="lg:text-xs print:text-[.5rem] font-serif">
                  {ordersData?.customerInfo?.appUserDisplayId
                    ? ordersData?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>

                <div className="lg:text-xs print:text-[.5rem] font-serif">
                  {ordersData?.customerInfo?.opNumer
                    ? ordersData?.customerInfo?.opNumer
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.5rem] font-ser if">
                  {invoiceData?.invoiceDisplayId
                    ? invoiceData?.invoiceDisplayId
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.5rem] font-serif">
                  {ordersData?.openInfo?.openedAt ? moment.unix(ordersData?.openInfo?.openedAt).format(' MMM Do, YYYY, h:mm A') : "--"}
                </div>
              </div>
            </div>
          </div> */}
                      <div>
                        <table className="w-full">
                          <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                            <tr>
                              <th className="font-semibold font-serif lg:text-xs print:text-[.5rem]">
                                Sno.
                              </th>
                              <th className="font-semibold font-serif lg:text-xs print:text-[.5rem]">
                                Service Type/Service Name
                              </th>
                              <th className="font-semibold font-serif lg:text-xs print:text-[.5rem]">
                                Department
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-onSecondary bg-white">
                            {ordersData?.lineItems?.map(
                              (item: any, index: number) =>
                                item?.itemId ===
                                localStorage?.retailPackageItemId
                                  ? item?.inclusions?.map(
                                      (contest: any, idx: any) => (
                                        <tr key={idx}>
                                          <td className="pt-3 lg:text-xs print:text-[.5rem] font-serif text-center">
                                            {idx + 1}
                                          </td>
                                          {console.log(item, "thisistheitem")}
                                          <td className="pt-3 lg:text-xs print:text-[.5rem] font-serif text-center">
                                            {contest?.itemName
                                              ? contest?.itemName
                                              : "--"}
                                          </td>
                                          <td className="pt-3 lg:text-xs print:text-[.5rem] font-serif text-center">
                                            {contest?.departmentInfo
                                              ?.departmentName
                                              ? contest?.departmentInfo
                                                  ?.departmentName
                                              : "--"}
                                          </td>
                                          <td className="pt-3 lg:text-xs print:text-[.5rem] font-serif text-center">
                                            <input type="checkbox" />
                                          </td>
                                        </tr>
                                      )
                                    )
                                  : null
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RetailPrintPackage;
