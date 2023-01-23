import Router from "next/router";


const patientInfo = ({ patientDetails }: any) => {
    

 
  return (
    <div className="py-6">
      {/* <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Customer</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {patientDetails?.customerInfo?.fullName} (
            {patientDetails?.customerInfo?.gender})
          </dd>
        </div>
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Customer Identifier</dt>
          <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex underline">
            <button onClick={() => Router.push(`/customer/${patientDetails?.customerInfo?.medexUid}`)}>
              {patientDetails?.customerInfo?.appUserDisplayId
                ? patientDetails?.customerInfo?.appUserDisplayId
                : patientDetails?.customerInfo?.uhid}
            </button>
          </dd>
        </div>
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Contact Info</dt>
          <dd className="mt-1 text-sm text-gray-900">
            +91 {patientDetails?.customerInfo?.phone} | {patientDetails?.customerInfo?.email}
          </dd>
        </div>
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-gray-500">Address</dt>
          <dd className="mt-1 text-sm text-gray-900">
            {patientDetails?.customerInfo?.address}
            </dd>
        </div>
      </div> */}
      <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
        <div className="text-start text-sm font-medium text-gray-500">Customer:</div>
        <div className="text-start text-sm text-gray-900">{patientDetails?.customerInfo?.fullName} ({patientDetails?.customerInfo?.gender})</div>
        <div className="text-start text-sm font-medium text-gray-500">Customer Identifier:</div>
        <div className="text-start text-sm text-gray-900 underline inline-flex">
          <button onClick={() => Router.push(`/customer/${patientDetails?.customerInfo?.medexUid}`)}>
              {patientDetails?.customerInfo?.appUserDisplayId
                ? patientDetails?.customerInfo?.appUserDisplayId
                : patientDetails?.customerInfo?.uhid}
            </button>
        </div>
        <div className="text-start text-sm font-medium text-gray-500">Contact Info:</div>
        <div className="text-start text-sm text-gray-900">+91 {patientDetails?.customerInfo?.phone} | {patientDetails?.customerInfo?.email}</div>
        <div className="text-start text-sm font-medium text-gray-500">Address:</div>
        <div className="text-start text-sm text-gray-900">{patientDetails?.customerInfo?.address}</div>
      </div>
    </div>
  );
};

export default patientInfo;
