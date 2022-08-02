import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import ahllbillingService from "../../services/ahllbilling.service";
import creditNoteService from "../../services/creditNote.service";

const CreditNotePdf = () => {
  const [creditNote, setCreditNote] = useState<any>();

  const { creditNoteId } = useRouter().query;

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  useEffect(() => {
    creditNoteService
      .getCreditNoteByCrditNoteId(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        creditNoteId
      )
      .then((response) => {
        setCreditNote({ ...response?.data?.CreditNote });
        console.log("creditNote", creditNote);
      });
  }, [loggedInUser]);

  const sendWindowUrl = ()=>{
    ahllbillingService.sendWindowurl(window.location.href).then(
      response=>{
        console.log(response);  
      }
    ).catch(err=>console.log(err.message))
  }

  return (
    <div>
      <div className="divide-y-2 pb-10 m-6">
        <div className="row flex justify-between mb-4">
          <div className="flex col">
            <img src="https://www.apolloclinic.com/assets/images/logo.png" />
          </div>
          <div className="flex col pr-6">
            <button 
            onClick={sendWindowUrl}
            className="bg-transparent hover:bg-blue-500 text-blue-700 mt-4 font-semibold hover:text-white py-1 px-3 border border-blue-500 hover:border-transparent rounded">
              Download creditNote
            </button>
          </div>
        </div>
        <div className="ml-3 pt-3 grid pb-3 grid-cols-2 gap-4 w-full">
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-lg text-gray-500">Order Id:  </span>
            {creditNote?.orderId}
          </div>
        </div>
        <div>
          <div className="font-semibold text-xl mt-4 ml-3 text-gray-600">
            Customer Details:
          </div>
          <div className="ml-3 pt-2 pb-3 grid grid-cols-3 gap-2 w-full">
            <div className="text-sm text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Customer Id: </span>
              {creditNote?.customerInfo?.medexUid}
            </div>
            {creditNote?.customerInfo?.fullName ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Name:</span>
                {creditNote?.customerInfo?.fullName}
              </div>
            ) : null}
            {creditNote?.customerInfo?.email ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Email: </span>
                {creditNote?.customerInfo?.email}
              </div>
            ) : null}
            {creditNote?.customerInfo?.age ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Age: </span>
                {creditNote?.customerInfo?.age}
              </div>
            ) : null}
            {creditNote?.customerInfo?.gender ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Gender: </span>
                {creditNote?.customerInfo?.gender}
              </div>
            ) : null}
            {creditNote?.customerInfo?.phone ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Phone: </span>
                {creditNote?.customerInfo?.phone}
              </div>
            ) : null}
            {creditNote?.customerInfo?.phone ? (
              <div className="text-md text-gray-700 pt-2 pb-1">
                <span className="text-lg text-gray-500">Address: </span>
                {creditNote?.customerInfo?.phone}
              </div>
            ) : null}
          </div>
        </div>
        <div className="ml-3 pt-3 pb-3 grid grid-cols-2 gap-4 w-full">
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-lg text-gray-500">Employer Id: </span>
            {creditNote?.employerInfo?.employerId
              ? creditNote?.employerInfo?.employerId
              : "--"}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-lg text-gray-500">Employer Name: </span>
            {creditNote?.employerInfo?.employerName
              ? creditNote?.employerInfo?.employerName
              : "--"}
          </div>
        </div>
        <table className="min-w-full divide-y divide-gray-300 w-full">
          <thead className="bg-gray-50">
            <tr>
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
                Price
              </th>
            </tr>
          </thead>
          <tbody>
            {creditNote?.lineItems?.map((item: any, index: number) => (
              <tr key={index}>
                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                  {index + 1}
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
                  {item?.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="ml-3 mt-2 pt-2 pb-2 grid grid-cols-2 gap-4 w-full">
            <div className="text-md text-gray-700">
              <span className="text-lg text-gray-500">Credit To: </span>
              {creditNote?.creditTo?.name ? creditNote?.creditTo?.name : "--"}
            </div>
            <div className="text-md text-gray-700">
              <span className="text-lg text-gray-500">Address: </span>
              {creditNote?.creditTo?.address
                ? creditNote?.creditTo?.address
                : "--"}
            </div>
            <div className="text-md text-gray-700">
              <span className="text-lg text-gray-500">Refund Mode: </span>
              {creditNote?.creditTo?.refundMode
                ? creditNote?.creditTo?.refundMode
                : "--"}
            </div>
            <div className="text-md text-gray-700">
              <span className="text-lg text-gray-500">ClientType: </span>
              {creditNote?.creditTo?.clientType
                ? creditNote?.creditTo?.clientType
                : "--"}
            </div>
            <div className="text-md text-gray-700">
              <span className="text-lg text-gray-500">Account Name: </span>
              {creditNote?.creditTo?.bankDetails?.accountName
                ? creditNote?.creditTo?.bankDetails?.accountName
                : "--"}
            </div>
            <div className="text-md text-gray-700">
              <span className="text-lg text-gray-500">Account No: </span>
              {creditNote?.creditTo?.bankDetails?.accountName
                ? creditNote?.creditTo?.bankDetails?.accountNo
                : "--"}
            </div>
        </div>
        <div className="border-t border-b">
          <dl className="grid grid-cols-1 rounded-lg bg-white overflow-hidden shadow divide-y divide-gray-200 md:grid-cols-2 md:divide-y-0 md:divide-x">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Total Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {creditNote?.totalAmount}
                </div>
              </dd>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-base font-normal text-gray-900">
                Credit Amount
              </dt>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  {creditNote?.creditAmount}
                </div>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default CreditNotePdf;