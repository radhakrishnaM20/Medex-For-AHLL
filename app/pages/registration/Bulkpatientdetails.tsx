import { NextPage } from "next";
import React, { Fragment, useEffect, useState } from "react";

import Router,{useRouter} from "next/router";

const Bulkpatientdetails: NextPage = () => {

    return (
            <>
             
             <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">
                <h1 className="text-lg font-medium text-gray-900 mb-4">
             Patient Information 
            </h1>

                    <div className="-my-2 overflow-x-auto bg-white p-3 rounded-md">
                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Sno
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Is Valid
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                               Upload Remarks
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                               First name
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                             Middle name
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Last Name 
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                               Gender
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                DOB 
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Age
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Years
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Email id
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Mobile No
                                            </th>
                                            
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Address
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Area
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              City
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              State
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Country
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                              Pincode
                                            </th>

                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">

                                      
                                            <tr>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                 #
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                  #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                 #
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                  #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                 #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                #
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                   #
                                                </td>
                                              
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                 #
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                  #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                 #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                #
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                   #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                 #
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                  #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                 #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                #
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                   #
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                   #
                                                </td>
                                               
                                            </tr>
                                    


                                    </tbody>
                                </table>
                            </div>
                        </div>


                        <div className="text-right">
                        <button
                      type="button"
                      className="mr-2 inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                                        
                    >
                      Cancel
                    </button>
                 
                    <button
                      type="submit"
                  
                      className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Submit
                    </button>


                        </div>
                    </div>
                </div>
            </div>



            </>       
            )        
        }
export default Bulkpatientdetails