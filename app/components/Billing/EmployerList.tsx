import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import conetnt from "../../services/employer.service";

const EmployersList = () => {
    const router = useRouter();

    const [employersList, setEmployersList] = useState([]);

    //=============Getting All Employers List Function Starts================//
    const getAllEmployersList = async () => {
        const allEmployers = await conetnt.getEmployersList().then((response: any) => {
            console.log(response?.data?.aggrement);
            setEmployersList(response?.data?.aggrement);
        })
        return allEmployers;
    }
    //=============Getting All Employers List Function Ends================//


    useEffect(() => {
        getAllEmployersList();
    }, []);


    return (
        <div className="px-4 sm:px-6 lg:px-8 my-5">
            <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                    <h1 className="text-xl font-semibold text-gray-900">Employers List </h1>
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                    >
                        Add user
                    </button>
                </div>
            </div>
            <div className="mt-8 flex flex-col">
                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-300">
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
                                            Ph.No
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Email
                                        </th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                            Name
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
                                    {employersList && employersList.map((context: any, idx: any) => (
                                        <tr key={idx}>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                {idx + 1}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.employerName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.aggrementDetails?.aggrementName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.aggrementDetails?.rateCardInfo?.rateCardName}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.contactInfo?.phoneNo}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.contactInfo?.email}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.contactInfo?.Name}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.isActive.toString()}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"

                                                onClick={() => {
                                                    router.push({
                                                        pathname: "/billing/employersettings",
                                                        query: {aggrementId: context?.aggrementDetails?.aggrementId },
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
                                                        query: { aggrementId: context?.aggrementDetails?.aggrementId },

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
                                            {/* <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                <a href="#" className="text-indigo-600 hover:text-indigo-900">
                                                    Edit<span className="sr-only">, {person.name}</span>
                                                </a>
                                            </td> */}
                                        </tr>
                                    ))}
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

