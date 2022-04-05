import { NextPage } from "next";
import React, { Fragment, useEffect, useState } from "react";
import iamService from "../../services/iam.service";
const Familytagging: NextPage = () => {
    const [filteredResults, setFilteredResults] = useState([]);
    const searchItems = async (e:any) => {
        // alert("hi");
        const searchResult = await iamService.searchUserByPhoneNumber("9052056622");
        //   const searchResult = await iamService.searchUserByPhoneNumber(
        //     e.target.value
        //   );    
        const result = JSON.parse(JSON.stringify(searchResult.data.users));
       // console.log("result :" + result);
        setFilteredResults(result);
        // alert("dataFound"+dataFound)
    };

    useEffect(() => {
        searchItems("e:any");
    }, []);
    return (
        <>
            <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">
                <h1 className="text-lg font-medium text-gray-900 mb-4">
                       Family Information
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
                                                Name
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
                                                Area
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Is Primary
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Relationship Type
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">

                                        {filteredResults.map((item: any, idx) => (
                                            <tr key={idx} className={idx % 2 === 0 ? undefined : 'bg-gray-50'}>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {idx + 1}
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {item.appUserInfo.name}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {item.appUserInfo.gender}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {item.appUserInfo.age}
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {item.appUserInfo.city}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    <div className="flex items-center">
                                                        <input id="Yes" name="notification-method" type="radio"  className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300" />
                                                        <label htmlFor="Yes" className="ml-3 block text-sm font-medium text-gray-700"> &nbsp;</label>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-1 text-sm font-medium">
                                                    <select
                                                        id="location"
                                                        name="location"
                                                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"

                                                    >
                                                        <option value="">Select</option>
                                                        <option value="Father">Father</option>
                                                        <option value="Mother">Mother</option>
                                                        <option value="Husband">Husband</option>
                                                        <option value="Wife">Wife</option>  
                                                        <option value="Son">Son</option>
                                                        <option value="Daughter">Daughter</option>                                                       
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}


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
export default Familytagging


