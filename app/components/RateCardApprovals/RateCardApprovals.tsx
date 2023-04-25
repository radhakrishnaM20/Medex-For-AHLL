import { Fragment, useEffect, useState } from 'react'
import Router from 'next/router';
import rateCardApprovalService from '../../services/rateCardApprovals.service';
import { useAppSelector } from '../../redux/hooks';


const RateCardApprovalsParent = () => {
    //Define State 
    const [rateCardResponseData, setRateCardResponseData] = useState<any>();

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const getApprovalRateCardData = async () => {
        const filterData = {
            "email": loggedInUser?.decodedTokenInfo?.email,
            "status": "Pending"
        }
        const rateCardsData = await rateCardApprovalService?.getApprovlRateCardsList(filterData);
        console.log(rateCardsData?.data?.approvalList, "SingleRate Card Data");
        setRateCardResponseData(rateCardsData?.data?.approvalList)
    }
    const approveHandler = async (event: any) => {
        console.log(event?.rateCardId, "SingleRate Card Data")
        Router.push({
            pathname: "/rateCardApprovalDashBoard/dashBoard",
            query: `sourceId=${event?.rateCardId}`
        });
    }
    useEffect(() => {
        getApprovalRateCardData();
    }, [loggedInUser]);

    return (
        <>
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="sm:flex sm:items-center my-5">
                    <div className="sm:flex-auto">
                        <h1 className="text-xl font-bold leading-6 text-gray-600">Rate Card Approval DashBoard</h1>
                    </div>
                </div>
            </div>
            <div className="mt-8">
                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                        <div className="overflow-y-auto shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            S.No
                                        </th>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            RateCard Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            EffectiveFrom
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            EffectiveTo
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Active
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {rateCardResponseData?.length && rateCardResponseData ? rateCardResponseData.map((context: any, idx: number) => (
                                        <tr key={idx}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                {idx + 1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.rateCardName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveFrom}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveTo}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.isActive}</td>
                                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                <div className="flex justify-content-center align-items-center">
                                                    <button className="text-gray-600 mr-4  px-4  " onClick={(e) => approveHandler(context)} >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : <>
                                        <div className=' flex justify-content-center'>
                                            <p className='text-center'>No Data Found</p>
                                        </div>
                                    </>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
export default RateCardApprovalsParent;