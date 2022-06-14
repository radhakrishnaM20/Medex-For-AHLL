//@ts-nocheck
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ReactHTMLTableToExcel from 'react-html-table-to-excel';
import conetnt from "../../services/employer.service";
// import ReactExport from 'react-export-excel';








const EmployersList = () => {
    const router = useRouter();

    const [employersList, setEmployersList] = useState([]);

    // const ExcelFile = ReactExport.ExcelFile;
    // const ExcelSheet = ReactExport.ExcelFile.ExcelSheet;
    // const ExcelColumn = ReactExport.ExcelFile.ExcelColumn;

    //=============Getting All Employers List Function Starts================//
    const getAllEmployersList = async () => {
        const allEmployers = await conetnt.getEmployersList().then((response: any) => {
            if (response.statusText === 'OK' && response.status === 200) {
                setEmployersList(response?.data?.agreement);
            }
        })
        return allEmployers;
    }
    //=============Getting All Employers List Function Ends================//
    const [list$, setList$] = useState([]);

    const convertListToXlSheet = () => {

        employersList.map((response: any) => {
            let listSchema = {
                "agreementName": response?.agreementName,
                "effectiveFrom": response?.effectiveFrom,
                "effectiveTo": response?.effectiveTo,
                "employerInfo": {
                    "employerName": response?.employerInfo?.employerName
                },
                "rateCardInfo": {
                    "rateCardName": response?.rateCardInfo?.rateCardName
                },
                "sponsorshipPercent": response?.sponsorshipPercent,
                "status": response?.isActive
            }
            list$.push(listSchema);
            setList$(list$);
        })
    }
    useEffect(() => {
        getAllEmployersList();
    }, []);


    return (
        <div className="px-4 sm:px-6 lg:px-8 my-5">

            {/* <ExcelFile element={<button>Download Data</button>}> 
            <ExcelSheet data={list$} name="Employees">
            <ExcelColumn label="Name" value={`HemChand`} />
            </ExcelSheet>
                
            </ExcelFile> */}
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Employers List </h1>
                    <button onClick={convertListToXlSheet}>List</button>
                </div>
            </div>
            <div className="mt-8 flex flex-col">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="flex justify-end">
                            <ReactHTMLTableToExcel buttonText="EXPORT TO EXCEL" className="flex items-center justify-end rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 my-5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto" table="table-to-xls" filename="tablexls" sheet="tablexls" />
                        </div>
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300" >
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            S.No
                                        </th>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            Corporate Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Agrement Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            RateCard Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            SponserShipPercentage
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Effective From
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Effective To
                                        </th>

                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Status
                                        </th>
                                        <th scope="col" colSpan={2} className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {employersList?.length ? employersList.map((context: any, idx: any) => (
                                        <tr key={idx}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                {idx + 1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.employerInfo?.employerName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.agreementName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.rateCardInfo?.rateCardName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.sponsorshipPercent}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveFrom}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveTo}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.isActive.toString()}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"

                                                onClick={() => {
                                                    router.push({
                                                        pathname: "/billing/employersettings",
                                                        query: { employerId: context?.employerInfo?.employerId, flagStatus: true },
                                                    });
                                                }}
                                            >
                                                <a
                                                    href="#"
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    View
                                                </a>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"

                                                onClick={() => {
                                                    router.push({
                                                        pathname: "/billing/employersettings",
                                                        query: { employerId: context?.employerInfo?.employerId },

                                                    });
                                                }}
                                            >
                                                <a
                                                    href="#"
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Edit
                                                </a>
                                            </td>
                                        </tr>
                                    )) : <p className="p-5 m-5 flex justify-center align-middle">No Data Found..!</p>}
                                </tbody>
                            </table>
                        </div>







                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg hidden  " >
                            <table className="min-w-full divide-y divide-gray-300" id="table-to-xls">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            S.No
                                        </th>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                            Corporate Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Agrement Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            RateCard Name
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            SponserShipPercentage
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Effective From
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Effective To
                                        </th>

                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {employersList?.length ? employersList.map((context: any, idx: any) => (
                                        <tr key={idx}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                {idx + 1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.employerInfo?.employerName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.agreementName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.rateCardInfo?.rateCardName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.sponsorshipPercent}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveFrom}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveTo}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.isActive.toString()}</td>

                                        </tr>
                                    )) : <p className="p-5 m-5 flex justify-center align-middle">No Data Found..!</p>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}



export default EmployersList;

