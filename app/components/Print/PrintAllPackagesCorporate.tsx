import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import moment from "moment";

const PrintAllPackageCorporate = () => {
  const { orderId, paymentId, authToken, facilityId }: any = useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const exchangeToken = localStorage.getItem("exchangeToken");
  const [invoiceData, setInvoiceData] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [ordersData, setOrdersData] = useState<any>();

  const OrdersData = async () => {
    const orderdata = await ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        setOrdersData(response?.data?.order);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const InvoiceData = async () => {
    const data = await ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        setInvoiceData(response?.data?.invoice);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const HeadersData = async () => {
    const Headerdata = await iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.HEADER_LOGO, authToken)
      .then((headerLogoPref: any) => {
        setHeadePref(headerLogoPref);
      })
      .catch((err) => {
        console.log(err);
      });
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}`;
      return age;
    }
  };

  const ReloadFun = () => {
    window.location.reload();
  };
  const routeBack = () => {
    router.push(`../billing/corporatebill?orderId=${orderId}`);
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
         <div  className="bg-white-400 cursor-pointer w-6 h-6">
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
        <div className="flex flex-col p-2 pl-3 bg-onPrimary">
          <div className="flex justify-between">
            <img
              className="h-20"
              src={headerPref?.preferenceInfo?.leftHeaderLogo}
            />
            <img
              className="w-64 h-20"
              src={headerPref?.preferenceInfo?.rightHeaderLogo}
            />
          </div>
          <div className="border border-secondary-800"></div>
          <div className="p-6 pt-6">
            <div className="p-2 border-2 border-secondary-700">
              {/* <div className="flex justify-between">
            <div className="flex gap-1">
              <div className="">
                <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">Name</div>

                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">Address</div>
 
                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">Plan</div>
              </div>
              <div className="">
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
              </div>
              <div>
                <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                  {ordersData?.customerInfo?.fullName
                    ? ordersData?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.65rem] capitalize font-serif">
                  {ordersData?.customerInfo?.address
                    ? ordersData?.customerInfo?.address
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.65rem] lowercase break-all font-serif">
                  {ordersData?.agreementInfo?.agreementName
                    ? ordersData?.agreementInfo?.agreementName
                    : "--"}
                </div>
              </div>
            </div>
            <div className="flex gap-1">
              <div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">Age</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">sex</div>
              </div>
              <div>
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
              </div>
              <div>
                <div className="lg:text-xs print:text-[.65rem] font-serif">
                  {getAgeFromEpoch(
                    dateNew(ordersData?.customerInfo?.dobInEpoch)
                  )
                    ? getAgeFromEpoch(
                        dateNew(ordersData?.customerInfo?.dobInEpoch)
                      )
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.65rem] font-serif">
                  {ordersData?.customerInfo?.gender
                    ? ordersData?.customerInfo?.gender
                    : "--"}
                </div>
              </div>
            </div>
            <div className=" border-r-2 border-onSecondary"></div>
            <div className=" flex gap-1">
              <div className="">
                <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">UHID</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                  OP No.
                </div>

                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">OP No.</div>

                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">Bill No.</div>
                <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">Date</div>
              </div>
              <div className="">
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
                <div className="font-serif lg:text-xs print:text-[.65rem]">:</div>
              </div>
              <div>
                <div className="lg:text-xs print:text-[.65rem] font-serif">
                  {ordersData?.customerInfo?.appUserDisplayId
                    ? ordersData?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>
                {/* <div className="flex-col p-0">
                  <div className="  h-4 w-4  scale-50  ">
                    <Barcode
                      options={"height:30px"}
                      value={ordersData?.customerInfo?.appUserDisplayId}
                    />
                  </div>
                </div> 
                <div className="lg:text-xs print:text-[.65rem] font-serif">
                  {ordersData?.customerInfo?.opNumer
                    ? ordersData?.customerInfo?.opNumer
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.65rem] font-ser if">
                  {invoiceData?.invoiceDisplayId
                    ? invoiceData?.invoiceDisplayId
                    : "--"}
                </div>
                <div className="lg:text-xs print:text-[.65rem] font-serif">
                  {ordersData?.openInfo?.openedAt
                    ? moment
                        .unix(ordersData?.openInfo?.openedAt)
                        .format(" MMM Do, YYYY, h:mm A")
                    : "--"}
                </div>
              </div>
            </div>
          </div> */}
              <div className="grid grid-cols-3 divide-x divide-gray-900">
                <div className="col-span-2">
                  <div className="flex justify-between">
                    <div className="flex">
                      <div className="flex-col space-y-3">
                        <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                          Name
                        </div>
                        <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                          Address
                        </div>
                        <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                          Plan
                        </div>
                      </div>
                      <div className="flex-col space-y-3">
                        <div className="font-serif lg:text-xs print:text-[.65rem] pl-2">
                          :
                        </div>
                        <div className="font-serif lg:text-xs print:text-[.65rem] pl-2">
                          :
                        </div>
                        <div className="font-serif lg:text-xs print:text-[.65rem] pl-2">
                          :
                        </div>
                      </div>
                      <div className="flex-col space-y-3">
                        <div className="lg:text-xs print:text-[.65rem] capitalize font-serif pl-2">
                          {ordersData?.customerInfo?.fullName
                            ? ordersData?.customerInfo?.fullName
                            : "--"}
                        </div>
                        <div className="lg:text-xs print:text-[.65rem] font-serif pl-2">
                          {ordersData?.customerInfo?.address
                            ? ordersData?.customerInfo?.address
                            : "--"}
                        </div>
                        <div className="lg:text-xs print:text-[.65rem] w-64 font-serif pl-2">
                          {ordersData?.agreementInfo?.agreementName
                            ? ordersData?.agreementInfo?.agreementName
                            : "--"}
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="flex-col lg:mr-6 space-y-3">
                        <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                          Age :{" "}
                          <span className="lg:text-xs print:text-[.65rem] font-serif">
                            {" "}
                            {getAgeFromEpoch(
                              dateNew(ordersData?.customerInfo?.dobInEpoch)
                            )
                              ? getAgeFromEpoch(
                                  dateNew(ordersData?.customerInfo?.dobInEpoch)
                                )
                              : "--"}
                          </span>
                        </div>
                        <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                          sex :{" "}
                          <span className="lg:text-xs print:text-[.65rem] font-serif">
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
                    <div className="font-semibold lg:text-xs print:text-[.65rem] font-serif">
                      UHID :
                    </div>
                    <div className="lg:text-xs print:text-[.65rem] font-serif">
                      {ordersData?.customerInfo?.appUserDisplayId
                        ? ordersData?.customerInfo?.appUserDisplayId
                        : "--"}
                    </div>
                  </div>
                  <div className="flex lg:h-4 lg:w-[20rem] print:-translate-y-8 lg:-ml-16 lg:scale-50">
                    <Barcode
                      value={ordersData?.customerInfo?.appUserDisplayId}
                    />
                    <div></div>
                  </div>
                  <div className="lg:mt-16 -mt-6 flex pl-4 print:-mt-12">
                    <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                      OP No.
                    </div>
                    <div className="lg:text-xs print:text-[.65rem] font-serif">
                      {ordersData?.customerInfo?.opNumer
                        ? ordersData?.customerInfo?.opNumer
                        : "--"}
                    </div>
                  </div>
                  <div className="flex pl-4">
                    <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                      Bill No.
                    </div>
                    <div className="lg:text-xs print:text-[.65rem] font-ser if">
                      {invoiceData?.invoiceDisplayId
                        ? invoiceData?.invoiceDisplayId
                        : "--"}
                    </div>
                  </div>
                  <div className="flex pl-4">
                    <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">Date</div>
                    <div className="lg:text-xs print:text-[.65rem] font-serif">
                      {ordersData?.openInfo?.openedAt
                        ? moment
                            .unix(ordersData?.openInfo?.openedAt)
                            .format(" MMM Do, YYYY, h:mm A")
                        : "--"}
                    </div>
                  </div>
                </div>
              </div>
              {ordersData?.lineItems?.map((item: any, index: number) => (
                <div key={index}>
                  <div className="flex pt-2 mb-4">
                    <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                      Package :{" "}
                    </div>
                    <div className="lg:text-xs print:text-[.65rem] font-serif">
                      {item?.itemName ? item?.itemName : "--"}
                    </div>
                  </div>
                  <table className="w-full border-collapse  ">
                    <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                      <tr>
                        <th className="font-semibold  font-serif lg:text-xs print:text-[.65rem]">
                          Sno.
                        </th>
                        <th className="font-semibold  font-serif lg:text-xs print:text-[.65rem]">
                          Service Type/Service Name
                        </th>
                        <th className="font-semibold font-serif lg:text-xs print:text-[.65rem]">
                          Department
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y  divide-onSecondary bg-white">
                      {item?.inclusions?.map((context: any, idx: any) => (
                        <tr key={idx}>
                          <td className="pt-2   lg:text-xs print:text-[.65rem] font-serif text-center">
                            {idx + 1}
                          </td>

                          <td className="pt-2  lg:text-xs print:text-[.65rem] font-serif text-center">
                            {context?.itemName ? context?.itemName : "--"}
                          </td>
                          <td className="pt-2  lg:text-xs print:text-[.65rem] font-serif text-center">
                            {context?.departmentInfo?.departmentName
                              ? context?.departmentInfo?.departmentName
                              : "--"}
                          </td>
                          <td className="pt-2 lg:text-xs print:text-[.65rem] font-serif text-center">
                            <input type="checkbox" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintAllPackageCorporate;
