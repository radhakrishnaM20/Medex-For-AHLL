import React from "react";
import Router from "next/router";

const CustomerInfo = ({ fulfillmentData }: any) => {
    return (
        <div className="bg-surface border-b">
        <div className="bg-red border-b border-gray-200 px-4 py-6">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Customer</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                        {fulfillmentData?.[0]?.customerInfo?.fullName}
                    </dd>
                </div>

                <div className="sm:col-span-1">
                    {/* <dt className="text-sm font-medium text-gray-500">UHID</dt> */}
                    <dt className="text-sm font-medium text-gray-500">
                        Customer Identifier
                    </dt>
                    <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                        <button
                            onClick={() => Router.push(`/customer/${fulfillmentData?.[0]?.customerInfo?.medexUID}`)}
                        >
                            {fulfillmentData?.[0]?.customerInfo?.appUserDisplayId}
                        </button>
                        {/*<PencilIcon className="w-4 h-4 mx-2 text-gray-400" aria-hidden="true" />*/}
                    </dd>
                </div>

                <div className="sm:col-span-1">
                    <dt className="text-sm font-medium text-gray-500">Contact Info</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                        +91 {fulfillmentData?.[0]?.customerInfo?.phone}
                    </dd>
                </div>


            </div>
        </div>
        </div>
    );
};

export default CustomerInfo;
