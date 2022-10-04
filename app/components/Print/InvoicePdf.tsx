import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ahllbillingService from "../../services/ahllbilling.service";

const Invoicepdf = ({ download, setDownload }: any) => {
  const { orderId, authToken }: any = useRouter().query;

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [invoiceData, setInvoiceData] = useState<any>();

  useEffect(() => {
    const data = ahllbillingService
      .getOrderByOrderIdwithToken(
        orderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        authToken
      )
      .then((response: any) => {
        setInvoiceData({ ...response?.data?.order });
        //sendWindowUrl();
      })
      .catch((err) => {
        console.log(err);
      });
  }, []);

  const sendWindowUrl = () => {
    let windowUrl =
      `https://ahll.play.medeintegra.app/print/invoicePdf?orderId=${orderId}&authToken=${exchangeToken}`;
    let billing = ahllbillingService
      .sendWindowurl(windowUrl)
      .then((response: any) => {
        saveAs(response.data);
        if (response?.status === 201) {
          window.close();
        }
      })
      .catch((err) => console.log(err.message));
  };

  return (
    <>
      {download == true ? sendWindowUrl() : null}

      <div className="divide-y-2 pb-10 m-6">
        <div className="row flex justify-between mb-4">
          <div className="col">
            <img
              className="w-30 h-30 "
              src="https://www.apolloclinic.com/assets/images/logo.png"
            ></img>
          </div>
          <div className="self-center justify-center">
            <h1 className="text-4xl text-gray-600">Apollo Clinics </h1>
            <p className="text-sm text-gray-500 text-center mt-4">{`Facility : ${invoiceData?.facilityInfo?.facilityName}`}</p>
          </div>
          <div className="self-center">
            <p className="text-sm text-gray-500 text-center mt-4 mr-4">{`Date : ${
              new Date().getDate() +
              "-" +
              new Date().getDay() +
              "-" +
              new Date().getFullYear()
            }`}</p>
          </div>
        </div>
        <div>
          <div className="font-semibold text-xl mt-4 ml-3 text-gray-600">
            Customer Details:
          </div>
          <div className="ml-3 pt-2 pb-3 grid grid-cols-3 gap-2 w-full">
            <div className="text-sm text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Customer Id: </span>
              {invoiceData?.customerInfo?.medexUid}
            </div>
            {invoiceData?.customerInfo?.fullName ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Name:</span>
                {invoiceData?.customerInfo?.fullName}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.email ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Email: </span>
                {invoiceData?.customerInfo?.email}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.age ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Age: </span>
                {invoiceData?.customerInfo?.age}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.gender ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Gender: </span>
                {invoiceData?.customerInfo?.gender}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.phone ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Phone: </span>
                {invoiceData?.customerInfo?.phone}
              </div>
            ) : null}
            {invoiceData?.customerInfo?.address ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Address: </span>
                {invoiceData?.customerInfo?.address}
              </div>
            ) : null}
          </div>
        </div>
        <div className="ml-3 pt-3 pb-3 grid grid-cols-2 gap-4 w-full">
          {invoiceData?.referralInfo?.referrerType == "Doctor" ? (
            <>
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Referred By: </span>
                {invoiceData?.referralInfo?.referrerType}
              </div>
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Referrer Name: </span>
                {invoiceData?.referralInfo?.referrerName}
              </div>
            </>
          ) : (
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Referred By: </span>
              {invoiceData?.referralInfo?.referrerType}
            </div>
          )}
        </div>
        <table className="min-w-full divide-y divide-gray-300 w-full">
          <thead className="bg-gray-50">
            <tr className="pl-3">
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                S.NO
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Rate Card
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Group
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Sub Group
              </th>̀
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Item Details
              </th>
              <th
                scope="col"
                className="py-3.5 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Unit Price
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Quantity
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                {" "}
                Gross Value
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Tax Amount
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Net Value
              </th>
            </tr>
          </thead>
          <tbody>
          {invoiceData?.lineItems?.map((item: any, index: number) => (
            <tr key={index}>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                {index + 1}
              </td>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                {item?.rateCardName}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                {item?.group?.groupName}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                {item?.subGroup?.subGroupName}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                {item?.itemName}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                {item?.unitPrice}
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                {item?.quantity}
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                {item?.unitPrice * item?.quantity}
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                {item?.taxAmount}
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                {item?.netValue?.toFixed(2)}
              </td>
            </tr>
          ))}
          </tbody>
        </table>
        {/* <div className="border-t border-b">
        <dl className="grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 lg:grid-cols-2 md:divide-y-0 md:divide-x">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">
              Total Amount
            </dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {invoiceData?.totalAmount}
              </div>
            </dd>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-base font-normal text-gray-900">Amount Paid</dt>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {invoiceData?.customerToPay}
              </div>
            </dd>
          </div>
        </dl>
      </div> */}
        <div className="grid grid-cols-2 divide-x-2 mt-2">
          <div className="ml-4">
            <span className="text-base font-normal text-gray-900">
              Total Amount
            </span>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {invoiceData?.totalAmount}
              </div>
            </dd>
          </div>
           <div className="pl-6 -mb-4">
            <span className="text-base font-normal text-gray-900">
             Amount Paid
            </span>
            <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
              <div className="flex items-baseline text-2xl font-semibold">
                <span className="mr-2 text-sm font-medium text-gray-500">
                  INR
                </span>
                {invoiceData?.customerToPay}
              </div>
            </dd>
          </div>
        </div>
        <div className="flex justify-between my-4 mx-1">
          <div className="mb-2 mt-4">
            {/* <p className="text-gray-500">{`Sponser Amount :`}</p> */}
          </div>
          <div className="mb-2 mt-4">
            <p className="mb-16 text-gray-500">{`Signature`}</p>
            <p className="text-gray-500">{`(Authorised Person)`}</p>
          </div>
        </div>

        <div className=" flex justify-between ">
          <div className="flex divide-x mt-4">
            <div className="col my-4 mr-1 self-center">
              <img
                className="w-30 h-30 "
                src="https://www.apolloclinic.com/assets/images/logo.png"
              ></img>
            </div>
            <div className="grid grid-cols-1 my-4 ">
              <p className="text-xs text-gray-500">{`Facility : ${invoiceData?.facilityInfo?.facilityName}`}</p>
              <p className="text-xs text-gray-500">{`Address : 1-1-2A, Kondapur , Hyderabad , 500090 , Telangana`}</p>
              <h1 className="text-xs text-gray-500 mb-1">
                {" "}
                APOLLO SPECIALTY HOSPITALS PRIVATE LIMITED
              </h1>
              <p className="text-xs text-gray-500 mb-1">{`Visit Us:www.apollocradle.com || Write to us :Kondapur@apollocradle.com`}</p>
              <p className="text-xs text-gray-500">{`Regd.Office : 1-10-162/2 , Kondapur , Hyderabad , 500090, Telangana`}</p>
            </div>
          </div>
          <div className="mt-8 border-l-4 border-gray-300 ">
            <h1 className="text-sm text-gray-500 ml-2">{`GSTIN:36AADCN1803G1ZU`}</h1>
            <p className="text-xs text-gray-500 ml-2">{`Address:  1-1-2A, Kondapur , Hyderabad , 500090 , Telangana`}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Invoicepdf;
