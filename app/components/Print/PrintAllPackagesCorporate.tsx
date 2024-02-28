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
  const [footerContentPref, setFooterContentPref] = useState<any>();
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
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS
    );
    setHeadePref(getScopes?.preferenceInfo?.headerLogo);
  };
  const FooterFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.PRINT_LOGOS
    );
    setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
  };

  const PrintFun = () => {
    window.print();
  };

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([
        OrdersData(),
        InvoiceData(),
        HeadersData(),
        FooterFun(),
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${
        monthAge == -1 ? 11 : monthAge
      }M  ${dateAge > 0 ? dateAge + "D" : ""} `;
      return age;
    }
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
        size: A4 portrait
    }`}
      </style>
      <div>
        <div id="data">
          <div className="flex flex-col pr-4 pl-4 bg-onPrimary">
            <div className="header1">
              <div className="flex print:h-[6rem] pt-[8px]">
                <img className="print:w-[49rem]" src={headerPref} />
              </div>
              <div className="border border-gray-900"></div>
            </div>
            <table>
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
                    <div className="lg:p-6 print:p-3">
                      <div className="p-2 border-2 border-secondary-700">
                        <div className="grid grid-cols-3 divide-x divide-gray-900">
                          <div className="col-span-2">
                            <div className="flex justify-between">
                              <div className="flex">
                                <div className="flex-col space-y-3">
                                  <div className="font-semibold lg:text-xs print:text-[.7rem] font-serif">
                                    Name
                                  </div>
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                    Address
                                  </div>
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                    Plan
                                  </div>
                                </div>
                                <div className="flex-col space-y-3">
                                  <div className="font-serif lg:text-xs print:text-[.7rem] pl-2">
                                    :
                                  </div>
                                  <div className="font-serif lg:text-xs print:text-[.7rem] pl-2">
                                    :
                                  </div>
                                  <div className="font-serif lg:text-xs print:text-[.7rem] pl-2">
                                    :
                                  </div>
                                </div>
                                <div className="flex-col space-y-3">
                                  <div className="lg:text-xs print:text-[.7rem] capitalize font-serif pl-2">
                                    {ordersData?.customerInfo?.fullName
                                      ? ordersData?.customerInfo?.fullName
                                      : "--"}
                                  </div>
                                  <div className="lg:text-xs print:text-[.7rem] capitalize font-serif pl-2">
                                    {ordersData?.customerInfo?.address
                                      ? ordersData?.customerInfo?.address
                                      : "--"}
                                  </div>
                                  <div className="lg:text-xs print:text-[.7rem] lg:w-64 print:w-40 font-serif pl-2">
                                    {ordersData?.agreementInfo?.agreementName
                                      ? ordersData?.agreementInfo?.agreementName
                                      : "--"}
                                  </div>
                                </div>
                              </div>
                              <div>
                                <div className="flex-col lg:mr-6 print:mr-2 space-y-3">
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                    Age :
                                    <span className="lg:text-xs print:text-[.7rem] pl-2 font-serif">
                                      {" "}
                                      {getAgeFromEpoch(
                                        dateNew(
                                          ordersData?.customerInfo?.dobInEpoch
                                        )
                                      )
                                        ? getAgeFromEpoch(
                                            dateNew(
                                              ordersData?.customerInfo
                                                ?.dobInEpoch
                                            )
                                          )
                                        : "--"}
                                    </span>
                                  </div>
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                    sex :{" "}
                                    <span className="lg:text-xs print:text-[.7rem] font-serif">
                                      {ordersData?.customerInfo?.gender
                                        ? ordersData?.customerInfo?.gender
                                        : "--"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex justify-between mt-10">
                              <div>
                                {ordersData?.lineItems?.map(
                                  (item: any, index: number) => (
                                    <>
                                      {item?.inclusions?.length &&
                                      item?.status !== "cancelled" ? (
                                        <div className="flex">
                                          <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                            Package:
                                          </div>
                                          <div className="lg:text-xs print:text-[.7rem] font-serif">
                                            {item?.itemName
                                              ? item?.itemName
                                              : ""}
                                          </div>
                                        </div>
                                      ) : (
                                        ""
                                      )}
                                    </>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                          <div>
                            <div className="flex pl-4">
                              <div className="font-semibold lg:text-xs print:text-[.7rem] font-serif">
                                UHID :
                              </div>
                              <div className="pl-2 lg:text-xs print:text-[.7rem] font-serif">
                                {ordersData?.customerInfo?.appUserDisplayId
                                  ? ordersData?.customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>
                            </div>
                            <div className="print:flex print:-mt-[3.5rem] print:-mb-[8rem] print:-ml-[3.5rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                              <Barcode
                                value={
                                  ordersData?.customerInfo?.appUserDisplayId
                                }
                              />
                              <div></div>
                            </div>
                            <div className="lg:mt-16 print:-mt-12">
                              <div className="flex pl-4">
                                <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                  OP No:
                                </div>
                                <div className="lg:text-xs pl-2 print:text-[.7rem] font-serif">
                                  {ordersData?.visitDisplayId
                                    ? ordersData?.visitDisplayId
                                    : "--"}
                                </div>
                              </div>
                              <div className="flex pl-4">
                                <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                  Bill No:
                                </div>
                                <div className="lg:text-xs pl-2 print:text-[.7rem] font-serif">
                                  {ordersData?.orderBillId
                                    ? ordersData?.orderBillId
                                    : "--"}
                                </div>
                              </div>
                              <div className="flex pl-4">
                                <div className="font-serif font-semibold lg:text-xs print:text-[.7rem]">
                                  Date:
                                </div>
                                <div className="lg:text-xs pl-2 print:text-[.7rem] font-serif">
                                  {ordersData?.openInfo?.openedAt
                                    ? moment
                                        .unix(ordersData?.openInfo?.openedAt)
                                        .format(" MMM Do, YYYY, h:mm A")
                                    : "--"}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        {ordersData?.lineItems?.map(
                          (item: any, index: number) => (
                            <div key={index}>
                              {item?.inclusions?.length &&
                              item?.status !== "cancelled" ? (
                                <table className="w-full">
                                  <thead className=" pr-4 pl-4 border-t-2 border-b-2 border-gray-800">
                                    <tr>
                                      <th className="font-semibold  w-16 border-r border-gray-800  font-serif lg:text-xs print:text-[.7rem]">
                                        Sno.
                                      </th>
                                      <th className="font-semibold pl-4 w-3/5 text-left  border-r border-gray-800  font-serif lg:text-xs print:text-[.7rem]">
                                        Service Type/Service Name
                                      </th>
                                      <th className="font-semibold  pl-4 w-48 text-left border-r border-gray-800 font-serif lg:text-xs print:text-[.7rem]">
                                        Department
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-onSecondary bg-white">
                                  {/* {<p className="lg:text-xs  print:text-[.7rem]  pl-4 border-r border-gray-800 font-serif text-left">{index}{item?.itemName}</p>} */}
                                    {item?.inclusions?.map(
                                      (context: any, idx: any) => (
                                        <tr key={idx}>
                                          <td className="lg:text-xs print:text-[.7rem] border-r border-gray-800 font-serif text-center">
                                            {idx + 1}
                                          </td>

                                          <td className="lg:text-xs   print:text-[.7rem]  pl-4 border-r border-gray-800 font-serif text-left">
                                            {context?.itemName
                                              ? context?.itemName
                                              : context?.itemInfo?.itemName}
                                          </td>
                                          <td className="lg:text-xs  print:text-[.7rem]  pl-4 border-r border-gray-800 font-serif text-left">
                                            {context?.departmentInfo
                                              ?.departmentName
                                              ? context?.departmentInfo
                                                  ?.departmentName
                                              : context?.itemInfo
                                                  ?.departmentInfo
                                                  ?.departmentName}
                                          </td>
                                          <td className="lg:text-xs   print:text-[.7rem] font-serif text-center">
                                            <input type="checkbox" />
                                          </td>
                                        </tr>
                                      )
                                    )}
                                  </tbody>
                                </table>
                              ) : (
                                ""
                              )}
                            </div>
                          )
                        )}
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
      </div>
    </>
  );
};

export default PrintAllPackageCorporate;
