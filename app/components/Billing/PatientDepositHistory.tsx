
import React, { useState, useEffect } from "react";
import patientDepositService from "../../services/patientDeposit.service";
import { SearchIcon } from '@heroicons/react/solid'
import { Router, useRouter } from "next/router";
import Fuse from "fuse.js";
import { dateNew } from "./ReUsableFunctions";
import PatientDeposit from "./PatientDeposit";


const PatientDepositHistory = ({ medexUser, appUserId }: any) => {



    const [patientDepositHistory, setPatientDepositHistory] = useState([]);
    const [filterData, setFilterData] = useState([]);
    const [transationTypeFilter, setTransationTypeFilter] = useState([]);

    const customerId = appUserId;
    const router = useRouter();


    console.log(router?.query?.appUserId, "hfdghj")

    const getHistory = async () => {
        const patientDepositHistoryData = await patientDepositService.getPatientDepositHistoryByAppUserId(customerId? customerId : router?.query?.appUserId);
        setPatientDepositHistory(patientDepositHistoryData?.data?.getHistory);
        setTransationTypeFilter(patientDepositHistoryData?.data?.getHistory)
        setFilterData(patientDepositHistoryData?.data?.getHistory);
        console.log("patientDepositHistoryData", patientDepositHistoryData)
    }
    console.log(patientDepositHistory, "Wallet History")

    // const filterHandler = (e: any) => {
    //     const usingFuse = new Fuse(
    //         patientDepositHistory,
    //         {   
    //             keys: [
    //                 "customerInfo.fullName",
    //                 "customerInfo.phone",
    //                 "customerInfo.email"
    //             ],
    //             includeScore: false,
    //         }
    //     );
    //     const results: any = usingFuse.search(e.target.value).map((items: any) => items?.item);
    //     setPatientDepositHistory(results);
    //     if (!results.length) {
    //         setPatientDepositHistory(filterData)
    //     }
    // };
    
    const transationCheckHandler = (e: any) => {
        setPatientDepositHistory([])
        const dataByStatus = transationTypeFilter?.filter((wallets: any) => wallets?.transactionType === e.target.value);
        setPatientDepositHistory(dataByStatus);
        if (e.target.value === "allData") {

            setPatientDepositHistory(transationTypeFilter)
        }
    }
    useEffect(() => {
        getHistory();
    }, []);

    return (
        <>
            <div className="px-4 sm:px-6 lg:px-8">
                {/* =====================   Wallet Section Start ==================== */}
                {/* <div>
                    <PatientDeposit medexUser={medexUser}/>
                </div> */}
                {/* =====================   Wallet Section Ends ==================== */}

                <div className="mt-8 flex flex-col">
                    <div className="flex mb-1 justify-start">
                        <div className="ml-1 mt-1">
                            <select className="focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                name="paymentType" id="paymentType" onChange={(e) => transationCheckHandler(e)}>
                                <option value="allData">Transaction Type</option>
                                <option value="credit">Credit</option>
                                <option value="debit">Debit</option>
                            </select>
                        </div>
                        {/* <div>
                            <div className="ml-2 mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <SearchIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </div>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    onChange={(e) => filterHandler(e)}
                                    className="focus:ring-indigo-500 mr-10 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                                    placeholder="Name, Email, PhoneNumber"
                                />
                            </div>
                        </div> */}

                    </div>
                    <div className="flex mt-2 mb-5 ml-1">
                        <small className="self-end">You can search by transaction type.</small>
                    </div>
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <div className="pb-5 "> <h2 className="text-2xl font-bold">Transaction History</h2></div>
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg mb-2">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            {/* <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                Name
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Email
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Mobile Number
                                            </th> */}
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Before Balance
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Transferred Amount
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Total Balance
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Created At
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Transaction Type
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {patientDepositHistory?.length ? patientDepositHistory.map((history: any, idx: any) => (
                                            <tr key={idx}>
                                                {/* <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                    {history?.customerInfo?.fullName}
                                                    {console.log("history patient", history)}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{history?.customerInfo?.email}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{history?.customerInfo?.phone}</td> */}
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{history?.patientDepsoitBalanceBefore / 100}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 ">{history?.transactionAmount / 100}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{history?.transactionType === 'credit' || history?.transactionType === 'wallet' ? history?.patientDepsoitBalanceBefore / 100 + history?.transactionAmount / 100 : history?.patientDepsoitBalanceBefore / 100 - history?.transactionAmount / 100}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{dateNew(history?.createdAt)}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"><p className={`${history?.transactionType === 'credit' || history?.transactionType === 'patientDeposit' ? "text-center flex-shrink-0 px-2 py-0.5 text-green-800 text-sm font-medium bg-green-100 rounded-full" : "text-center flex-shrink-0 px-2 py-0.5 text-red-800 text-sm font-medium bg-red-100 rounded-full"}`}>{history?.transactionType === 'credit' || history?.transactionType === 'patientDeposit' ? 'Credited' : 'Debited'}</p></td>
                                            </tr>
                                        )) : (<div className="flex justify-content textcenter p-10"><p>No Data Found</p></div>)}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
export default PatientDepositHistory;
