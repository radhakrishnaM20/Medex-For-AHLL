import { useEffect, useState } from "react";
import ahllCustomerReports from "../../services/reports.service";
import { dateNewr } from "./ReUsableFunctions";


const Reports = ({ medexUser }: any) => {
    console.log(medexUser, "medexUser")
    const [reportsData, setReportsData] = useState<any>();

    const downloadReport = async (event: any) => {
        console.log(event, "report Data");
    }

    const getReportsHandler = async () => {
        const medexUid = {
            medexUid: medexUser?.medexUID
        }
        const reports: any = await ahllCustomerReports.getReportsFilter(medexUid);
        setReportsData((reports?.data?.reports).reverse());
    }


    console.log(dateNewr(reportsData?.[0]?.createdAt), "Dateeee")

    useEffect(() => {
        getReportsHandler();
    }, [])
    return (
        <>

            <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">
                    <div className="-my-2 overflow-x-auto" style={{ maxHeight: "800px" }}>
                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-white">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Sno
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Report Id
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Report Type
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                                            >
                                                Created At
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Doctor Name
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white text-gray-600 text-sm">
                                        {reportsData && reportsData.length > 0 ? reportsData?.map((contest: any, idx: any) => {
                                            return (
                                                <tr key={contest?.reportId}>
                                                    <td className="text-center py-4 ">{idx + 1}</td>
                                                    <td className="text-center py-4">{contest?.reportRefId}</td>
                                                    <td className="text-center py-4">{contest.reportType}</td>
                                                    <td className="text-center py-4">{dateNewr(contest?.createdAt)}</td>
                                                    <td className="text-center py-4">{contest?.providerInfo?.doctorName}</td>
                                                    <td className="text-center py-4">
                                                        <a href={contest?.reportUrl} target="_blank" className="cursor-pointer" onClick={(e) => downloadReport(contest)}>
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="w-6 h-6">
                                                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                                            </svg>
                                                        </a>

                                                    </td>
                                                </tr>

                                            )
                                        }) : <div className="p-5">
                                            <p>No Reports Found</p>
                                        </div>}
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
export default Reports