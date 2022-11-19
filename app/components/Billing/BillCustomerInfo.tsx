import Router from "next/router";
import { dateNew } from "../Billing/ReUsableFunctions";
import { useState,useEffect } from "react";


const BillCustomerInfo = ({ customerDetails }: any) => {
  
  const [epochAge, setEpochAge] = useState<any>();

  console.log(customerDetails, `customerDetails`);

  console.log(customerDetails, "customerDetails in Bill Customer Page");

  useEffect(() => {
    getAgeFromEpoch();
  }, [customerDetails]);

  const getAgeFromEpoch = () => {
    let ageInEpoch;

    //invoiceData?.customerInfo?.dobInEpoch
    if (customerDetails?.customerInfo?.dobInEpoch) {
      const birthYear =
        // dateNew(invoiceData?.customerInfo?.dobInEpoch)
        new Date(dateNew(customerDetails?.customerInfo?.dobInEpoch)).getFullYear();

      const birtyMonth = new Date(
        dateNew(customerDetails?.customerInfo?.dobInEpoch)
      ).getMonth();
      const birtydate = new Date(
        dateNew(customerDetails?.customerInfo?.dobInEpoch)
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

  return (
    <div className="border-b border-gray-200 px-4 py-6">
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Customer</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {customerDetails?.customerInfo?.fullName} (
            {epochAge} |{" "}
            {customerDetails?.customerInfo?.gender})
          </dd>
        </div>

        <div className="sm:col-span-1">
          {/* <dt className="text-sm font-medium text-gray-500">UHID</dt> */}
          <dt className="text-sm font-medium text-gray-500">
            Customer Identifier
          </dt>
          <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex underline">
            <button
              onClick={() => Router.push(`/customer/${customerDetails?.customerInfo?.medexUid}`)}
            >
              {customerDetails?.customerInfo?.appUserDisplayId
                ? customerDetails?.customerInfo?.appUserDisplayId
                : customerDetails?.customerInfo?.uhid}
            </button>
            {/*<PencilIcon className="w-4 h-4 mx-2 text-gray-400" aria-hidden="true" />*/}
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Contact Info</dt>
          <dd className="mt-1 text-sm text-gray-900">
            +91 {customerDetails?.customerInfo?.phone} |{" "}
            {customerDetails?.customerInfo?.email}
          </dd>
        </div>

        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Address</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {customerDetails?.customerInfo?.address}
          </dd>
        </div>
      </div>
    </div>
  );
};

export default BillCustomerInfo;
