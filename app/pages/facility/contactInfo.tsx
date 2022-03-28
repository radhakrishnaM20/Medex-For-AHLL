
const ContactInfo = (facilityDetails: any) => {
    // console.log("ContactInfoPage:", facilityDetails)
    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 grid grid-cols-2 sticky top-0">
                <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center justify-start">Facility Details</h3>
                {/* <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details and application.</p> */}
                {/* <div className='flex items-center justify-end'>
                    <button className='bg-blue-500 p-2 text-white rounded-md '>Edit Info</button>
                </div> */}
            </div>
            <div className="border-t border-gray-200">
                <dl className='divide-gray-200 divide-y-2'>
                    <dl className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <div className="text-sm font-medium text-gray-500">Facility Contact Information</div>
                        <div className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Facility Name</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.facilityName || "NA"}</dd>
                            </div>
                            
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Phone Number</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.phone || "NA"}</dd>
                            </div>
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Address</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.address || "NA"}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">State</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.state || "NA"}</dd>
                            </div>
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Country</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.country || "NA"}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Zipcode</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.zipcode || "NA"}</dd>
                            </div>
                        </div>
                    </dl>
                    <dl className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <div className="text-sm font-medium text-gray-500">Spoc Contact Information</div>
                        <div className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Name</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.spoc || "NA"}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Phone Number</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.spocPhone || "NA"}</dd>
                            </div>
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Email</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.spocEmail || "NA"}</dd>
                            </div>
                        </div>
                    </dl>
                </dl>
            </div>
        </div>
    )
}

export default ContactInfo