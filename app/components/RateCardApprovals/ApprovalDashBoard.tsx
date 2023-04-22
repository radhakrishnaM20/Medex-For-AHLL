import { useEffect, useState } from "react";
import rateCardApprovalService from "../../services/rateCardApprovals.service";
import Router from 'next/router';

const ApprovalDashBoardComponent = () => {

    const [rateCardResponseData, setRateCardResponseData] = useState<any>([]);
    const [rateCardSkuData, setRateCardSkuData] = useState<any>();


    const rateCardData = async () => {
        const parms = {
            rateCardId: Router?.query
        }
        const rateCard = await rateCardApprovalService?.getApprovlRateCardsList(Router?.query);
        setRateCardResponseData(rateCard?.data?.approvalList);
        rateCard?.data?.approvalList?.map((res: any) => {
            setRateCardSkuData(res);
        });
    }
    const goBackHandler = () => {
        Router.push({
            pathname: '/rateCardApprovalDashBoard/approvalDashboard'
        });
    };
    useEffect(() => {
        rateCardData();
    }, [])
    return (
        <>
            <div className="my-5 p-5">
                <div className="flex justify-between items-center text-gray-500">
                    <div className="text-3xl ">
                        <h1 >SKU'S DashBoard</h1>
                    </div>
                    <div>
                        <button className="text-md mr-4 rounded-full bg-sky-500 hover:bg-sky-700  px-6 py-2 text-white h " onClick={goBackHandler}>Back</button>
                    </div>
                </div>
                <div className=" mt-3 shadow-md">
                    <div className="shadow-md mt-3">
                        <div className="p-5 text-gray-500 text-xl">
                            <h1>Previous Sku's</h1>
                        </div>
                        <div className="mt-2 ">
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
                                                        SKU Name
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        SKU Type
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        SKU Qunatity
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        SKU Price
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200 bg-white">
                                                {rateCardResponseData?.length && rateCardResponseData ? rateCardSkuData?.skus.map((context: any, idx: number) => (
                                                    <tr key={idx}>
                                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                            {idx + 1}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.rateCardName}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveFrom}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveTo}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.isActive}</td>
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
                    </div>
                </div>
                <div className="shadow-md my-5 ">
                    <div className="p-5 text-gray-500 text-xl">
                        <h1>Modified Sku's</h1>
                    </div>
                    <div className="mt-2 flow-root">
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
                                                    SKU Name
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    SKU Type
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    SKU Qunatity
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    SKU Price
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {rateCardResponseData?.length && rateCardResponseData ? rateCardSkuData?.modifiedSkus?.map((context: any, idx: number) => (
                                                <tr key={idx}>
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.skuName}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.skuType}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.skuQuantity}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.skuPrice}</td>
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
                </div>
                <div>
                    <div className="flex justify-end">
                        <button className="text-md mr-4 rounded-full bg-sky-500 hover:bg-sky-700  px-6 py-2 text-white h ">Approve</button>
                        <button className="text-md mr-4 rounded-full bg-red-500 hover:bg-sky-700  px-6 py-2 text-white h ">Reject</button>
                    </div>
                </div>
            </div>


        </>
    )

}
export default ApprovalDashBoardComponent;