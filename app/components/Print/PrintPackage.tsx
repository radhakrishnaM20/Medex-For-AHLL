import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import styles from "../../styles/PackagePrints.module.css";
import moment from "moment";

const PrintPackage = () => {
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

  const OrdersData = () => {
    const orderdata = ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        setOrdersData(response?.data?.order);
      })
      .catch((err) => {
        // console.log(err);
      });
  };

  const InvoiceData = () => {
    const data = ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        setInvoiceData(response?.data?.invoice);
      })
      .catch((err) => {
        // console.log(err);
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
        FooterFun()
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
      let age = `${yearAge > 0 ? yearAge + "Y" : ""}  ${monthAge == -1 ? 11 : monthAge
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
                    <div className="lg:p-6 print:p-3 ">
                      <div className="p-2 border-2 border-secondary-700">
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
                                  <div className="lg:text-xs print:text-[.65rem] capitalize font-serif pl-2">
                                    {ordersData?.customerInfo?.address
                                      ? ordersData?.customerInfo?.address
                                      : "--"}
                                  </div>
                                  <div className="lg:text-xs print:text-[.65rem] lg:w-64 print:w-64  font-serif pl-2">
                                    {ordersData?.agreementInfo?.agreementName
                                      ? ordersData?.agreementInfo?.agreementName
                                      : "--"}
                                  </div>
                                  {/* <div className="flex -ml-[3rem]">
                                    <div className="font-serif font-semibold  lg:text-xs print:text-[.65rem]">
                                      Package
                                    </div>
                                    <div className="font-serif lg:text-xs  print:text-[.65rem] pl-2">
                                      :
                                    </div>
                                    <div className="lg:text-xs print:text-[.65rem] lg:w-64 print:w-56  font-serif pl-2">
                                      {router.query.itemName
                                        ? router.query.itemName
                                        : "--"}
                                    </div>
                                  </div> */}
                                </div>

                              </div>
                              <div>
                                <div className="flex-col lg:mr-6 space-y-3">
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                    Age :
                                    <span className="lg:text-xs pl-2 print:text-[.65rem] font-serif">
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
                                  <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                    sex :{" "}
                                    <span className="lg:text-xs pl-2 print:text-[.65rem] font-serif">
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
                              <div className="lg:text-xs pl-2 print:text-[.65rem] font-serif">
                                {ordersData?.customerInfo?.appUserDisplayId
                                  ? ordersData?.customerInfo?.appUserDisplayId
                                  : "--"}
                              </div>
                            </div>
                            <div className="print:flex print:-mt-[4.5rem] print:-mb-[9rem] print:-ml-[3.5rem] h-2 w-2 print:w-[18rem] print:h-[18rem] scale-50">
                              <Barcode
                                value={ordersData?.customerInfo?.appUserDisplayId}
                              />
                            </div>
                            <div className="lg:mt-16 sm:mt-10 -mt-4 print:-mt-14 flex pl-4">
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                OP No.
                              </div>
                              <div className="lg:text-xs pl-2 print:text-[.65rem] font-serif">
                                {ordersData?.visitDisplayId
                                  ? ordersData?.visitDisplayId
                                  : "--"}
                              </div>
                            </div>
                            <div className="flex pl-4">
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                Bill No.
                              </div>
                              <div className="lg:text-xs pl-2 print:text-[.65rem] font-ser if">
                                {ordersData?.orderBillId
                                  ? ordersData?.orderBillId
                                  : "--"}
                              </div>
                            </div>
                            <div className="flex pl-4">
                              <div className="font-serif font-semibold lg:text-xs print:text-[.65rem]">
                                Date :
                              </div>
                              <div className="lg:text-xs pl-2 print:text-[.65rem] font-serif">
                                {ordersData?.openInfo?.openedAt
                                  ? moment
                                    .unix(ordersData?.openInfo?.openedAt)
                                    .format(" MMM Do, YYYY, h:mm A")
                                  : "--"}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <table className="w-full">
                            <thead className="pl-4 pr-4 border-t-2 border-b-2 border-gray-800">
                              <tr>
                                <th className="font-semibold w-16 font-serif lg:text-xs print:text-[.65rem] border-r border-gray-800">
                                  Sno.
                                </th>
                                <th className="font-semibold pl-4 w-3/5 text-left font-serif lg:text-xs print:text-[.65rem] border-r border-gray-800">
                                  Service Type/Service Name
                                </th>
                                <th className="font-semibold pl-4 w-48 text-left font-serif lg:text-xs print:text-[.65rem] border-r border-gray-800">
                                  Department
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-onSecondary bg-white">
                              <tr>
                                <td className="lg:text-xs print:text-[.7rem] border-r border-gray-800 font-serif text-center">
                                      {1}
                                    </td>
                                <td colSpan={2} className="lg:text-xs print:text-[.7rem] pl-4 border-r border-gray-800 font-serif text-left">
                                  {router?.query?.itemName}
                                </td>
                              </tr>
                              {ordersData?.lineItems?.map(
                                (item: any, index: number) =>
                                  item?.itemId === localStorage?.packageItemId
                                    ? item?.inclusions?.map(
                                      (contest: any, idx: any) => (

                                        <tr key={idx}>
                                          <td className=" lg:text-xs   print:text-[.65rem] font-serif text-right border-r border-gray-800">
                                            {idx + 1}
                                          </td>
                                          <td className=" lg:text-xs print:text-[.65rem] pl-4 font-serif text-left border-r border-gray-800">
                                            {contest?.itemName
                                              ? contest?.itemName
                                              : contest?.itemInfo?.inputDisabledMName
                                            }
                                          </td>
                                          <td className=" lg:text-xs print:text-[.65rem] pl-4 font-serif text-left border-r border-gray-800">
                                            {contest?.departmentInfo
                                              ?.departmentName
                                              ? contest?.departmentInfo
                                                ?.departmentName
                                              : contest?.itemInfo?.departmentInfo
                                                ?.departmentName}
                                          </td>
                                          <td className=" lg:text-xs print:text-[.65rem] font-serif text-center">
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
              <div className="flex print:max-h-[6rem] pb-2">
                <img className="print:w-[49rem]" src={footerContentPref} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrintPackage;
