import type { NextPage } from 'next'
import { useState } from 'react';

const LabTests: NextPage = (facilityDetails: any) => {
    console.log("LabTestsPage:", facilityDetails)

    const [searchTerm, setSearchTerm] = useState("");

    return (
        <div className=''>
            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-5 sticky top-24">
                <div className="px-4 py-5 sm:px-6 grid grid-cols-2">
                    <div>
                        <label htmlFor="search" className="block text-sm font-medium text-gray-700">
                            Search Test:
                        </label>
                        <div className="mt-1 relative flex items-center">
                            <input
                                type="text"
                                name="search"
                                id="search"
                                placeholder='Enter Test Name'
                                value={searchTerm}
                                onChange={(e: any) => { setSearchTerm(e.target.value) }}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-8/12 pr-12 sm:text-sm border-gray-300 rounded-md"
                            />
                        </div>
                    </div>

                    <div className='flex items-center justify-end'>
                        <button className='bg-blue-500 p-2 text-white rounded-md '>Add Test</button>
                    </div>
                </div>
            </div>
            <div className='grid grid-cols-3 gap-14 ml-3 mr-3'>
                {
                    facilityDetails?.availableLabTests.filter((test: any) => {
                        if (searchTerm == "") {
                          return test
                        } else if (test?.testName?.toLowerCase().includes(searchTerm.toLowerCase())) {
                          return test
                        }
                      }).map((test: any, idx:any) => (
                        <div className='bg-white p-4 rounded-lg space-y-3 shadow-lg' key={idx}>
                            <dl className=" sm:grid sm:grid-cols-3 ">
                                <dt className="text-sm font-medium">Test Name:</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{test?.testName || "NA"}</dd>
                            </dl>
                            <dl className=" sm:grid sm:grid-cols-3 ">
                                <dt className="text-sm font-medium">Test Group:</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{test?.testGroup || "NA"}</dd>
                            </dl>
                            <dl className=" sm:grid sm:grid-cols-3 ">
                                <dt className="text-sm font-medium">Sample Type:</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{test?.sampleTypeName || "NA"}</dd>
                            </dl>
                            <dl className=" sm:grid sm:grid-cols-3 ">
                                <dt className="text-sm font-medium">Test Code:</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{test?.testCode || "NA"}</dd>
                            </dl>
                        </div>
                    ))
                }
            </div>
        </div>

    )
}

export default LabTests
