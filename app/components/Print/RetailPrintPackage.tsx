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

const RetailPrintPackage = () => {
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
      })
      .catch((err) => {
        console.log(err);
      });
    //setOrdersData(orderdata?.data?.order)
    console.log(orderdata, "getInvoiceByOrderIdwithToken");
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
  console.log(ordersData, "thisistheordersData");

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

  return (
    <div className="flex flex-col h-screen overflow-scroll m-2 pl-3 bg-onPrimary">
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
      <div className="border border-secondary-800"></div>
      <div className="p-6 pt-6">
        <div className="p-2 border-2 border-secondary-700">
          <div className="grid grid-cols-3 divide-x divide-gray-900">
            <div className="col-span-2">
              <div className="flex justify-between ">
                <div className="flex">
                  <div className="flex-col space-y-3">
                    <div className="font-semibold text-sm font-serif">Name</div>
                    <div className="font-serif font-semibold text-sm">
                      Address
                    </div>
                    <div className="font-serif font-semibold text-sm">plan</div>
                    <div className="font-serif font-semibold text-sm">
                      Package Name
                    </div>
                  </div>
                  <div className="flex-col space-y-3">
                    <div className="font-serif font-semibold text-sm pl-2">
                      :
                    </div>
                    <div className="font-serif font-semibold text-sm pl-2">
                      :
                    </div>
                    <div className="font-serif font-semibold text-sm pl-2">
                      :
                    </div>
                    <div className="font-serif font-semibold text-sm pl-2">
                      :
                    </div>
                  </div>
                  <div className="flex-col space-y-3">
                    <div className="text-sm capitalize font-serif pl-2">
                      {ordersData?.customerInfo?.fullName
                        ? ordersData?.customerInfo?.fullName
                        : "--"}
                    </div>
                    <div className="text-sm capitalize font-serif pl-2">
                      {ordersData?.customerInfo?.address
                        ? ordersData?.customerInfo?.address
                        : "--"}
                    </div>
                    <div className="text-sm capitalize font-serif pl-2">
                      {ordersData?.agreementInfo?.agreementName
                        ? ordersData?.agreementInfo?.agreementName
                        : "--"}
                    </div>
                    <div className="text-sm capitalize font-serif pl-2">
                      {ordersData?.lineItems?.[0]?.itemName
                        ? ordersData?.lineItems?.[0]?.itemName
                        : "--"}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="flex-col lg:mr-6 space-y-3">
                    <div className="flex">
                      <div className="font-serif font-semibold text-sm">
                        Age :{" "}
                      </div>
                      <span className="text-sm font-serif lg:pl-2">
                        {getAgeFromEpoch(
                          dateNew(ordersData?.customerInfo?.dobInEpoch)
                        )
                          ? getAgeFromEpoch(
                              dateNew(ordersData?.customerInfo?.dobInEpoch)
                            )
                          : "--"}
                      </span>
                    </div>
                    <div className="flex">
                      <div className="font-serif font-semibold text-sm">
                        sex :{" "}
                      </div>
                      <span className="text-sm font-serif pl-2">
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
                <div className="font-semibold text-sm font-serif">UHID :</div>
                <div className="text-xs font-serif">
                  {ordersData?.customerInfo?.appUserDisplayId
                    ? ordersData?.customerInfo?.appUserDisplayId
                    : "--"}
                </div>
              </div>
              <div className="flex lg:h-4 lg:w-[20rem] lg:-ml-16 lg:scale-50">
                <Barcode value={ordersData?.customerInfo?.appUserDisplayId} />
                <div></div>
              </div>
              <div className="lg:mt-16 flex pl-4">
                <div className="font-serif font-semibold text-xs">OP No.</div>
                <div className="text-xs font-serif">
                  {ordersData?.customerInfo?.opNumer
                    ? ordersData?.customerInfo?.opNumer
                    : "--"}
                </div>
              </div>
              <div className="flex pl-4">
                <div className="font-serif font-semibold text-xs">Bill No.</div>
                <div className="text-xs font-ser if">
                  {invoiceData?.invoiceDisplayId
                    ? invoiceData?.invoiceDisplayId
                    : "--"}
                </div>
              </div>
              <div className="flex pl-4">
                <div className="font-serif font-semibold text-xs">Date</div>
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
          {/* <div className="flex justify-between">
            <div className="flex gap-2">
              <div className="">
                <div className="font-semibold text-xs font-serif">Name</div>

                <div className="font-serif font-semibold text-xs">Address</div>

                <div className="font-serif font-semibold text-xs">plan</div>
                <div className="font-serif font-semibold text-xs">Package Name</div>
              </div>
              <div className="">
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
                <div className="font-serif font-semibold text-xs">:</div>
              </div>
              <div>
                <div className="text-xs capitalize font-serif">
                    {console.log(ordersData, "fullName")}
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
                <div className="text-xs capitalize font-serif">
                  {ordersData?.lineItems?.[0]?.itemName
                    ? ordersData?.lineItems?.[0]?.itemName
                    : "--"}
                </div>
              </div>
            </div>
            <div className="flex  gap-2">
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
                  {getAgeFromEpoch(dateNew(ordersData?.customerInfo?.dobInEpoch)) ? getAgeFromEpoch(dateNew(ordersData?.customerInfo?.dobInEpoch)) : "--"}
                </div>
                <div className="text-xs font-serif">
                  {ordersData?.customerInfo?.gender
                    ? ordersData?.customerInfo?.gender
                    : "--"}
                </div>
              </div>
            </div>
            <div className=" border-r-2 border-onSecondary"></div>
            <div className=" flex gap-2">
              <div className="">
                <div className="font-semibold text-xs font-serif">UHID</div>
                <div className="flex-col p-0">
                  <div className="  h-16 w-16  scale-50  ">
                    <Barcode
                      options={"height:30px"}
                      value={ordersData?.customerInfo?.appUserDisplayId}
                    />
                  </div>
                </div>

                <div className="font-serif font-semibold text-xs">OP No.</div>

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
                  {ordersData?.openInfo?.openedAt ? moment.unix(ordersData?.openInfo?.openedAt).format(' MMM Do, YYYY, h:mm A') : "--"}
                </div>
              </div>
            </div>
          </div> */}
          <div>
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
                {ordersData?.lineItems?.map((item: any, index: number) =>
                  item?.itemId === localStorage?.retailPackageItemId
                    ? item?.inclusions?.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="pt-3 text-xs font-serif text-center">
                            {idx + 1}
                          </td>
                          {console.log(item, "thisistheitem")}
                          <td className="pt-3 text-xs font-serif text-center">
                            {contest?.itemName ? contest?.itemName : "--"}
                          </td>
                          <td className="pt-3 text-xs font-serif text-center">
                            {contest?.departmentInfo?.departmentName
                              ? contest?.departmentInfo?.departmentName
                              : "--"}
                          </td>
                          <td className="pt-3 text-xs font-serif text-center">
                            <input type="checkbox" />
                          </td>
                        </tr>
                      ))
                    : null
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div></div>
    </div>
  );
};

export default RetailPrintPackage;
