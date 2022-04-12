import { NextPage } from "next";
import React, { Fragment, useEffect, useState } from "react";

import Router,{useRouter} from "next/router";

const Preregistration: NextPage = () => {
    const [value2, setValue2] = useState("indv");
    
  const Bulkupload = async () => {
    Router.push(
      "/registration/Bulkpatientdetails"
    );
  };
    return (
            <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                        <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                            <div className="flex items-center">
                                <input
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                    type="radio"
                                    name="radio1"
                                    value="indv"
                                    id="indv"
                                    checked={value2 === "indv"}
                                    onChange={(e) => setValue2(e.currentTarget.value)}
                                />
                                <label htmlFor="indv" className="ml-3 block text-sm font-medium text-gray-700">Individual</label>
                            </div>

                            <div className="flex items-center">
                                <input
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                    type="radio"
                                    value="Bulk"
                                    id="Bulk"
                                    name="radio1"
                                    checked={value2 === "Bulk"}
                                    onChange={(e) => setValue2(e.currentTarget.value)}
                                />
                                <label htmlFor="Bulk" className="ml-3 block text-sm font-medium text-gray-700">Bulk</label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {value2 === "Bulk" && (
                <div className="mx-auto py-2 sm:px-6 lg:px-8 h-full">
                    <div className="mx-auto h-full">
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-1 sm:p-6">
                                <form className="sm:flex sm:items-center">
                                    <div className="w-full sm:max-w-xs">
                                        <label htmlFor="bulk" className="sr-only">Bulk</label>
                                        <input type="file" name="bulk" id="bulk" />
                                    </div>
                                    <button type="button"  onClick={(e) => Bulkupload()} className="mt-3 w-full inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                                        Upload
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {value2 === "indv" && (
                <div className="mx-auto py-2 sm:px-6 lg:px-8 h-full">
                    <div className="mx-auto h-full">
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-1 sm:p-6">
                                <form className="sm:flex sm:items-center">
                                    <div className="w-full sm:max-w-xs">
                                        <label htmlFor="individual" className="sr-only">Individual</label>
                                        <input type="text" name="individual" id="individual" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" placeholder="Mobile No" />
                                    </div>
                                    <button type="submit" className="mt-3 w-full inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                                        Send SMS Link
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
           </>
    )

}
export default Preregistration