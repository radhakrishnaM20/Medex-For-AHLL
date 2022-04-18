import { NextPage } from "next";
import React, { Fragment, useEffect, useState } from "react";
import iamService from "../../services/iam.service";
import Router, { useRouter } from "next/router";

const Familytagging: NextPage = () => {
    const [filteredFamilyResults, setfilteredFamilyResults] = useState([]);
    const displayFamilyDetails = async (req: any) => {
        const familyResult = await iamService.searchUserByPhoneNumber(req);
        const result = JSON.parse(JSON.stringify(familyResult?.data?.users));
        setfilteredFamilyResults(result);
    };
    const router = useRouter();
    const BackToPatientView = async () => {
        Router.push("/registration/PatientNewvisit?appuserid=" + router.query.appuserid);
    }
    useEffect(() => {
        displayFamilyDetails(router.query.mobileno);
    }, []);
    return (
        <>
            <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">
                    <h1 className="text-lg font-medium text-gray-900 mb-4">
                        Family Tagging Information Of :{router.query.mobileno}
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
                                                Age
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
                                        {filteredFamilyResults.map((familydata: any, idx) => (
                                            <tr key={idx} className={idx % 2 === 0 ? undefined : 'bg-gray-50'}>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {idx + 1}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {familydata?.appUserInfo?.name}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {familydata?.appUserInfo?.gender}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {familydata?.appUserInfo?.age?.replace(","," ")}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    {familydata?.appUserInfo?.city}
                                                </td>
                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                    <div className="flex familydatas-center">
                                                        <input id="Yes" name="notification-method" type="radio" className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300" />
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
                                                        <option value="Daughter-in-law">Daughter-in-law</option>
                                                        <option value="Father-in-law">Father-in-law</option>
                                                        <option value="Son-in-law">Son-in-law</option>
                                                        <option value="Guardian">Guardian</option>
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
                                onClick={BackToPatientView}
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