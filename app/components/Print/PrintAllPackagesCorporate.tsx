import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from "interweave";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import { MedexOrderType } from "../../models/MedexOrder";
import moment from "moment";
// import { useBarcode } from 'react-barcodes';

const PrintAllPackageCorporate = () => {
  const [loading, setLoading] = useState(false);
  const { orderId, paymentId, authToken, facilityId }: any = useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const exchangeToken = localStorage.getItem("exchangeToken");
  const [invoiceData, setInvoiceData] = useState<any>();
  const [headingName, setHeadingName] = useState<any>();
  const [payment, setPayment] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();
  const [epochAge, setEpochAge] = useState<any>();
  const [ordersData, setOrdersData] = useState<any>();
  const [planName, setPlanName] = useState();

  useEffect(() => {
    const orderdata = ordersService
      .getOrderByOrderId(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        console.log(response, `paymentlist`);
        setOrdersData(response?.data?.order);
        console.log(ordersData, "cashPdfDatacashPdfData");
      })
      .catch((err) => {
        console.log(err);
      });

    const data = ordersService
      .getInvoiceByOrderIdwithToken(orderId, authToken)
      .then((response: any) => {
        console.log(response?.data?.invoice, "invoice data1");
        setInvoiceData(response?.data?.invoice);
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
  }, []);
  console.log(authToken, orderId, "isthisorderIdandauthtokencoming");
  console.log(ordersData, "loggedInUser");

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

  return (
    <div className="flex flex-col h-screen overflow-scroll m-2 pl-3 bg-onPrimary">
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
      <div className="border border-secondary-800"></div>
      <div className="p-6 pt-6">
        <div className="p-2 border-2 border-secondary-700">
          <div className="flex justify-between">
            <div className="flex gap-6">
              <div className="">
                <div className="font-semibold text-xs font-serif">Name</div>

                <div className="font-serif font-semibold text-xs">Address</div>

                <div className="font-serif font-semibold text-xs">plan</div>
              </div>
              <div className="">
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs"></div>
              </div>
              <div>
                <div className="text-xs capitalize font-serif">
                  {ordersData?.customerInfo?.fullName
                    ? ordersData?.customerInfo?.fullName
                    : "--"}
                </div>
                <div className="text-xs capitalize font-serif">
                  {ordersData?.customerInfo?.address
                    ? ordersData?.customerInfo?.address
                    : "--"}
                </div>
                <div className="text-xs capitalize font-serif">
                  {ordersData?.agreementInfo?.agreementName
                    ? ordersData?.agreementInfo?.agreementName
                    : "--"}
                </div>
              </div>
            </div>
            <div className="flex gap-6">
              <div>
                <div className="font-serif font-semibold text-xs">Age</div>
                <div className="font-serif font-semibold text-xs">sex</div>
              </div>
              <div>
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
              </div>
              <div>
                <div className="text-xs font-serif">
                  {getAgeFromEpoch(
                    dateNew(ordersData?.customerInfo?.dobInEpoch)
                  )
                    ? getAgeFromEpoch(
                        dateNew(ordersData?.customerInfo?.dobInEpoch)
                      )
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {ordersData?.customerInfo?.gender
                    ? ordersData?.customerInfo?.gender
                    : "--"}
                </div>
              </div>
            </div>
            <div className=" border-r-2 border-onSecondary"></div>
            <div className=" flex pr-16 gap-6">
              <div className="">
                <div className="font-semibold text-xs font-serif">UHID</div>
                {/* <div className="flex-col p-0">
                  <div className="  h-16 w-16  scale-50  ">
                    <Barcode
                      options={"height:30px"}
                      value={ordersData?.customerInfo?.appUserDisplayId}
                    />
                  </div>
                </div> */}

                <div className="font-serif font-semibold text-xs">
                  OP Number
                </div>

                <div className="font-serif font-semibold text-xs">Bill No.</div>
                <div className="font-serif font-semibold text-xs">Date</div>
              </div>
              <div className="">
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
              </div>
              <div>
                <div className="text-xs font-serif">
                  {ordersData?.customerInfo?.appUserDisplayId
                    ? ordersData?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>

                <div className="text-xs font-serif">
                  {ordersData?.customerInfo?.opNumer
                    ? ordersData?.customerInfo?.opNumer
                    : "--"}
                </div>
                <div className="text-xs font-ser if">
                  {invoiceData?.invoiceDisplayId
                    ? invoiceData?.invoiceDisplayId
                    : "--"}
                </div>
                <div className="text-xs font-serif">
                  {ordersData?.openInfo?.openedAt
                    ? moment
                        .unix(ordersData?.openInfo?.openedAt)
                        .format(" MMM Do, YYYY, h:mm A")
                    : "--"}
                </div>
              </div>
            </div>
          </div>
          {/* <div>
            <div className="font-serif font-semibold text-xs">
              Package Name :{" "}
            </div>
            <div className="text-xs capitalize font-serif">
              {ordersData?.lineItems?.[0]?.itemName
                ? ordersData?.lineItems?.[0]?.itemName
                : "--"}
            </div>
            <table className="w-full">
              <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-semibold font-serif text-xs pt-1">
                    Sno.
                  </th>
                  <th className="font-semibold font-serif text-xs pt-1">
                    Service Type/Service Name
                  </th>
                  <th className="font-semibold font-serif text-xs pt-1">
                    Department
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-onSecondary bg-white">
                {ordersData?.lineItems?.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="pt-3 text-xs font-serif text-center">
                      {index + 1}
                    </td>
                    {console.log(item, "thisistheitem")}
                    <td className="pt-3 text-xs font-serif text-center">
                      {item?.itemName ? item?.itemName : "--"}
                    </td>
                    <td className="pt-3 text-xs font-serif text-center">
                      {item?.departmentInfo?.departmentName
                        ? item?.departmentInfo?.departmentName
                        : "--"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div> */}
          {ordersData?.lineItems?.map((item: any, index: number) => (
              <div>
              <div className="font-serif font-semibold text-xs">
                Package Name :{" "}
              </div>
              <div className="text-xs capitalize font-serif">
                {item?.itemName
                  ? item?.itemName
                  : "--"}
              </div>
              <table className="w-full">
                <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                  <tr>
                    <th className="font-semibold font-serif text-xs pt-1">
                      Sno.
                    </th>
                    <th className="font-semibold font-serif text-xs pt-1">
                      Service Type/Service Name
                    </th>
                    <th className="font-semibold font-serif text-xs pt-1">
                      Department
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-onSecondary bg-white">
                    {item?.inclusions?.map((context: any, idx: any) => (
                             <tr key={index}>
                             <td className="pt-3 text-xs font-serif text-center">
                               {idx + 1}
                             </td>
                             {console.log(item, "thisistheitem")}
                             <td className="pt-3 text-xs font-serif text-center">
                               {context?.itemName? context?.itemName : "--"}
                             </td>
                             <td className="pt-3 text-xs font-serif text-center">
                               {context?.departmentInfo?.departmentName
                                 ? context?.departmentInfo?.departmentName
                                 : "--"}
                             </td>
                           </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
      <div></div>
    </div>
  );
};

export default PrintAllPackageCorporate;
