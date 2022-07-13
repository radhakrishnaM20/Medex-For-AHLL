const BillCustomerInfo = ({customerDetails}: any) => {
    console.log(customerDetails, "customerDetails in Bill Customer Page")
    return (
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                <div className="sm:col-span-1">
                    {/* <dt className="text-sm font-medium text-gray-500">UHID</dt> */}
                    <dt className="text-sm font-medium text-gray-500">Customer Identifier</dt>
                    <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                        <a>{customerDetails?.customerInfo?.appUserDisplayId ? customerDetails?.customerInfo?.appUserDisplayId : customerDetails?.customerInfo?.uhid}</a>
                        {/*<PencilIcon className="w-4 h-4 mx-2 text-gray-400" aria-hidden="true" />*/}
                    </dd>
                </div>
                <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Customer</dt>
                    <dd className="mt-1 text-sm text-gray-900">{customerDetails?.customerInfo?.fullName} ({customerDetails?.customerInfo?.age} | {customerDetails?.customerInfo?.gender})</dd>
                </div>
                <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Contact Info</dt>
                    <dd className="mt-1 text-sm text-gray-900">+91 {customerDetails?.customerInfo?.phone} | {customerDetails?.customerInfo?.email}</dd>
                </div>

                <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Address</dt>
                    <dd className="mt-1 text-sm text-gray-900">{customerDetails?.customerInfo?.address}</dd>
                </div>
                {
                    customerDetails?.employerInfo?.employerName ?
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">Employer Name</dt>
                            <dd className="mt-1 text-sm text-gray-900">{customerDetails?.employerInfo?.employerName}</dd>
                        </div> : null
                }

            </dl>
        </div>
    );
};

export default BillCustomerInfo;
