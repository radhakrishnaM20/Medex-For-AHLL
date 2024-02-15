//@ts-nocheck

import React, { useEffect, useState } from 'react';
import router, { useRouter } from "next/router";
import axios from 'axios';
import Loader from '../Billing/Loader';
import { Combobox } from "@headlessui/react";
import reportCongif from '../../services/reportConfig.service';
import AlertMesseages from "../Billing/AlertMesseages";


function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
}

const OrdersReports = () => {
    const [reportsData, setReportsData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedFields, setSelectedFields] = useState<any>([]);
    const [availableFields, setAvailableFields] = useState<any>([]);
    const [favouriteListArr, setFavouriteListArr] = useState<any>();
    const [selectedFavList, setSelectedFavList] = useState();
    const [reportSelected, setReportSelected] = useState(false);
    const [reports, setReports] = useState([]);
    const [FavrouitName, setFavouriteName] = useState();
    const [reportId, setReportId] = useState();
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");


    useEffect(() => {
        getReports();
    }, [])

    const { authToken }: any = useRouter().query;


    const fetchReportsData = async (queryData: any) => {
        setSelectedFields([]);
        setSelectedFavList('');
        setFavouriteName('');
        setLoading(true);
        try {
            const headers = {
                'Content-Type': 'application/json'
            };

            const data = {
                query: `
                    query GetAhllOrders {
                        ${queryData.query}
                    }
                `,
                variables: {}
            };

            const response = await axios.post('http://localhost:8080/v1/graphql', data, { headers });
            const responseData = response?.data?.data?.[queryData.name] || [];
            console.log(responseData, "responseData")
            if (responseData.length > 0) {
                const keys = Object.keys(responseData[0]);
                setAvailableFields(keys);
            } else {
                setAvailableFields([]);
            }
            setReportsData(responseData);
        } catch (error) {
            console.error('Error:', error);
        }
        setLoading(false);
    };
    console.log(`vailableFields`, availableFields)

    const fetchFavouriteList = (selectedReport) => {
        const ahll_reports_ahll_invoices = [
            {
                name: "ahll_reports_ahll_invoices1",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_invoices1' },
                    { id: "reportId2", content: 'ahll_invoices2' },
                    { id: "reportId3", content: 'ahll_invoices3' },
                    { id: "reportId4", content: 'ahll_invoices4' },
                    { id: "reportId5", content: 'ahll_invoices5' },
                ]
            },
            {
                name: "ahll_reports_ahll_invoices2",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_invoices1' },
                    { id: "reportId2", content: 'ahll_invoices2' },
                    { id: "reportId3", content: 'ahll_invoices3' },
                    { id: "reportId4", content: 'ahll_invoices4' },
                    { id: "reportId5", content: 'ahll_invoices5' },
                ]
            },
            {
                name: "ahll_reports_ahll_invoices3",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_invoices1' },
                    { id: "reportId2", content: 'ahll_invoices2' },
                    { id: "reportId3", content: 'ahll_invoices3' },
                    { id: "reportId4", content: 'ahll_invoices4' },
                    { id: "reportId5", content: 'ahll_invoices5' },
                ]
            },
            {
                name: "ahll_reports_ahll_invoices4",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_invoices1' },
                    { id: "reportId2", content: 'ahll_invoices2' },
                    { id: "reportId3", content: 'ahll_invoices3' },
                    { id: "reportId4", content: 'ahll_invoices4' },
                    { id: "reportId5", content: 'ahll_invoices5' },
                ]
            },
        ];
        const ahll_reports_ahll_fulfillments = [
            {
                name: "ahll_reports_ahll_fulfillments1",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_fulfillments1' },
                    { id: "reportId2", content: 'ahll_fulfillments2' },
                    { id: "reportId3", content: 'ahll_fulfillments3' },
                    { id: "reportId4", content: 'ahll_fulfillments4' },
                ]
            },
            {
                name: "ahll_reports_ahll_fulfillments2",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_fulfillments1' },
                    { id: "reportId2", content: 'ahll_fulfillments2' },
                    { id: "reportId3", content: 'ahll_fulfillments3' },
                    { id: "reportId4", content: 'ahll_fulfillments4' },
                ]
            },
            {
                name: "ahll_reports_ahll_fulfillments3",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_fulfillments1' },
                    { id: "reportId2", content: 'ahll_fulfillments2' },
                    { id: "reportId3", content: 'ahll_fulfillments3' },
                    { id: "reportId4", content: 'ahll_fulfillments4' },
                ]
            },
            {
                name: "ahll_reports_ahll_fulfillments4",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_fulfillments1' },
                    { id: "reportId2", content: 'ahll_fulfillments2' },
                    { id: "reportId3", content: 'ahll_fulfillments3' },
                    { id: "reportId4", content: 'ahll_fulfillments4' },
                ]
            },
        ];
        const ahll_reports_ahll_orders = [
            {
                name: "ahll_reports_ahll_orders1",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_orders1' },
                    { id: "reportId2", content: 'ahll_orders2' },
                    { id: "reportId3", content: 'ahll_orders3' },
                    { id: "reportId4", content: 'ahll_orders4' },
                ]
            },
            {
                name: "ahll_reports_ahll_orders2",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_orders1' },
                    { id: "reportId2", content: 'ahll_orders2' },
                    { id: "reportId3", content: 'ahll_orders3' },
                    { id: "reportId4", content: 'ahll_orders4' },
                ]
            },
            {
                name: "ahll_reports_ahll_orders3",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_orders1' },
                    { id: "reportId2", content: 'ahll_orders2' },
                    { id: "reportId3", content: 'ahll_orders3' },
                    { id: "reportId4", content: 'ahll_orders4' },
                ]
            },
            {
                name: "ahll_reports_ahll_orders4",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_orders1' },
                    { id: "reportId2", content: 'ahll_orders2' },
                    { id: "reportId3", content: 'ahll_orders3' },
                    { id: "reportId4", content: 'ahll_orders4' },
                ]
            },
        ];
        const ahll_reports_deposits = [
            {
                name: "ahll_reports_deposits1",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_deposits1' },
                    { id: "reportId2", content: 'ahll_deposits2' },
                    { id: "reportId3", content: 'ahll_deposits3' },
                    { id: "reportId4", content: 'ahll_deposits4' },
                ]
            },
            {
                name: "ahll_reports_deposits2",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_deposits1' },
                    { id: "reportId2", content: 'ahll_deposits2' },
                    { id: "reportId3", content: 'ahll_deposits3' },
                    { id: "reportId4", content: 'ahll_deposits4' },
                ]
            },
            {
                name: "ahll_reports_deposits3",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_deposits1' },
                    { id: "reportId2", content: 'ahll_deposits2' },
                    { id: "reportId3", content: 'ahll_deposits3' },
                    { id: "reportId4", content: 'ahll_deposits4' },
                ]
            },
            {
                name: "ahll_reports_deposits4",
                orderListItems: [
                    { id: "reportId1", content: 'ahll_deposits1' },
                    { id: "reportId2", content: 'ahll_deposits2' },
                    { id: "reportId3", content: 'ahll_deposits3' },
                    { id: "reportId4", content: 'ahll_deposits4' },
                ]
            },
        ];
        console.log(selectedReport, "selectedReport")

        if (selectedReport?.name === "ahll_reports_ahll_orders") {
            setFavouriteListArr(ahll_reports_ahll_orders);
        }
        if (selectedReport?.name === "ahll_reports_ahll_invoices") {
            setFavouriteListArr(ahll_reports_ahll_invoices)
        }
        if (selectedReport?.name === "ahll_reports_ahll_fulfillments") {
            setFavouriteListArr(ahll_reports_ahll_fulfillments)
        } if (selectedReport?.name === "ahll_reports_deposits") {
            setFavouriteListArr(ahll_reports_deposits)
        }
    }

    console.log(favouriteListArr, "favouriteListArr")

    const handleReportChange = async (event: any) => {
        setReportSelected(true);
        const selectedOption = reports.find(report => report.name === event.target.value);
        const reportId = reports.find(report => report.name === event.target.value)?.reportConfigId;

        const FavList = await reportCongif.getFavoriteList(reportId).then((response) => {
            console.log(response?.data?.favoriteReport, "responsefROMtHEfAVlIST")
            const favoriteReport = response?.data?.favoriteReport;
            if (favoriteReport) {
                if (Array.isArray(favoriteReport)) {
                    setFavouriteListArr(favoriteReport);
                } else {
                    setFavouriteListArr([favoriteReport]);
                }
            } else {
                console.error("Response does not contain favoriteReport:", response);
            }
        }).catch((err) => {
            console.log(err);
        });

        setReportId(reportId);
        fetchReportsData(selectedOption);
    };

    const handleFieldSelection = (e: any) => {
        const selectedField: string = e.target.value;
        if (!selectedFields.includes(selectedField)) {
            setSelectedFields([...selectedFields, selectedField]);
            setAvailableFields(availableFields?.filter(field => field !== selectedField));
        }
        setAvailableFields([...availableFields, e])
    };

    const handleRemoveField = (fieldToRemove: any) => {
        setSelectedFields(selectedFields?.filter(field => field !== fieldToRemove));
        // setAvailableFields(availableFields?.filter(field => field !== selectedFields));
        setAvailableFields([...availableFields, fieldToRemove]);
    };

    const downloadCSV = () => {
        if (reportsData.length === 0) {
            alert("No data available to download.");
            return;
        }
        const csvRows = [];
        const headers = selectedFields;
        csvRows.push(headers.join(','));

        reportsData.forEach(report => {
            const values = selectedFields.map(field => report[field] ?? ''); // If a value is undefined, replace it with an empty string
            csvRows.push(values.join(','));
        });

        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
        const encodedUri = encodeURI(csvContent);

        // Create a link element and trigger the download
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDragStart = (e, field) => {
        e.dataTransfer.setData('text/plain', field);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDropAvailable = (e) => {
        const field = e.dataTransfer.getData('text/plain');
        setSelectedFields([...selectedFields, field]);
        setAvailableFields(availableFields.filter(f => f !== field));
    };

    const handleDropSelected = (e) => {
        e.preventDefault();
        const field = e.dataTransfer.getData('text/plain');
        setSelectedFields([...selectedFields, field])
        if (!selectedFields.includes(field)) {
            setSelectedFields([...selectedFields, field]);
            setAvailableFields(availableFields.filter(item => item !== field));
        }
    };

    const handleFieldClick = (field) => {
        setSelectedFields([...selectedFields, field])
        if (!selectedFields.includes(field)) {
            setSelectedFields([...selectedFields, field]);
            setAvailableFields(availableFields.filter(item => item !== field));
        } else {
            setSelectedFields(selectedFields.filter(f => f !== field));
        }
    };

    const getFavListOnSelection = async (e: any) => {

    };

    const onSelectFavList = (item: any) => {
        console.log(favouriteListArr, "yuuuhuuuu")
        setSelectedFavList(item);
        const selectedList = favouriteListArr.find((list) => list.favoriteReportName === item);

        console.log(selectedList?.favoriteReportFields, "thisselectedList")
        let ItemName: [];
        ItemName = [selectedList]?.map((listitems: any) => (listitems?.favoriteReportFields))
        if (selectedList) {
            setSelectedFields(selectedList.favoriteReportFields);
        }
    };

    const getReports = async () => {
        let allReports = await reportCongif.getReportsList(authToken).then((response) => {
            console.log(response, "thisResponse")
            setReports(response?.data?.reportsConfig)
        })
            .catch((err) => {
                console.log(err);
            });
    }

    const favouriteName = (e) => {
        let Name = e?.target?.value
        setFavouriteName(Name);
    }

    const createFavrouitList = async () => {
        const FavouriteListSchema = {
            favoriteReport: {
                favoriteReportName: FavrouitName,
                favoriteReportFields: selectedFields,
                reportConfigId: reportId,
                clientId: ""
            }
        }
        let list = await reportCongif.addFavoriteList(FavouriteListSchema);
        setAlertMessage("Favrouit List Created");
        setAlertMessageStatus(true);
        // window.location.reload();
        console.log(list, "thisListonPostAPICall")
    }


    return (
        <div>
            <AlertMesseages
                open={alertMessageStatus}
                setOpen={setAlertMessageStatus}
                message={alertMessage}
            />
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="sm:flex sm:items-center">
                    <div className="sm:flex-auto">
                        <h1 className="py-4 pb-4 pt-3 text-xl bg-surface mt-5 text-center font-sm text-mt-50">
                            Reports
                        </h1>
                    </div>
                </div>
                <div className='flex justify-left'>
                    <div className="sm:col-span-1 pr-4">
                        <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Select Report</legend>
                        <select onChange={handleReportChange} className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700">
                            <option className='' value="">Select a report</option>
                            {reports.map((report, index) => (
                                <option key={index} value={report.name}>{report.name}</option>
                            ))}
                        </select>
                    </div>
                    {reportSelected ? <div>
                        <legend className="text-left pt-2 text-sm font-lg text-gray-900  text-base font-bold leading-6">Favrouit List</legend>
                        <div className="relative w-80  rounded-md h-10 border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                            <Combobox
                                onChange={(item: any) => {
                                    onSelectFavList(item);
                                }}
                                name="list"
                                value={selectedFavList}
                            >
                                <Combobox.Input
                                    id="list"
                                    type="text"
                                    placeholder="Select your favs..."
                                    onChange={(e: any) => {
                                        getFavListOnSelection(e);
                                    }}
                                    className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                />
                                <Combobox.Options className="overflow-y-auto h-80">
                                    {favouriteListArr ?
                                        favouriteListArr?.map((item: any, idx: any) => (
                                            <Combobox.Option
                                                key={idx}
                                                value={item?.favoriteReportName}
                                                className={({ active }) =>
                                                    classNames(
                                                        "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-gray-50 rounded-md z-50",
                                                        active
                                                            ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                                            : "text-gray-900 bg-gray-50"
                                                    )
                                                }
                                            >
                                                {({ active, selected }) => (
                                                    <>
                                                        <li>
                                                            <div className="flex overflow-x-auto">
                                                                <span
                                                                    className={classNames(
                                                                        "truncate",
                                                                        selected && "font-semibold"
                                                                    )}
                                                                >
                                                                    <div className="text-sm pl-6 pt-2">
                                                                        <span className="text-sm">
                                                                            {item?.favoriteReportName}
                                                                        </span>
                                                                    </div>
                                                                </span>
                                                            </div>
                                                        </li>
                                                        {selected && (
                                                            <span
                                                                className={classNames(
                                                                    "absolute inset-y-0 right-0 flex items-center pr-4",
                                                                    active
                                                                        ? "text-white"
                                                                        : "text-indigo-600"
                                                                )}
                                                            ></span>
                                                        )}
                                                    </>
                                                )}
                                            </Combobox.Option>
                                        )) : null}
                                </Combobox.Options>
                            </Combobox>
                        </div>
                    </div> : null}
                    <div className='ml-auto'>
                        <button
                            onClick={downloadCSV}
                            className="h-10 bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                        >
                            Download CSV
                        </button>
                    </div>
                </div>

                {
                    availableFields.length > 0 ?
                        <>
                            <div className='mt-10 mb-10 h-96 flex '>
                                <div multiple className="max-w-3xl rounded-lg w-96 mr-24 border-2 overflow-scroll"
                                    onDragOver={handleDragOver}
                                    onDrop={handleDropAvailable}>
                                    <legend className="text-left pt-2 text-md font-lg text-gray-900  text-base font-bold leading-6">Available Items</legend>
                                    {availableFields?.map((field, index) => (
                                        <>
                                            <option className='divide-y capitalize text-sm  hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200' onClick={() => handleFieldClick(field)} key={index} draggable onDragStart={(e) => handleDragStart(e, field)}> {index + 1}.  {field}</option>
                                        </>
                                    ))}
                                </div>
                                <div className="max-w-3xl rounded-lg w-96 ml-24 border-2 overflow-auto"
                                    onDragOver={(e) => handleDragOver(e)}
                                    onDrop={(e) => handleDropSelected(e)}>
                                    <legend className="text-left pt-2 text-md font-lg text-gray-900  text-base font-bold leading-6">Selected Items</legend>
                                    {selectedFields?.map((field, index) => (
                                        <div key={index} onDragStart={(e) => handleDragStart(e, field)}>
                                            <ol>
                                                <li className="py-3.5 pl-4 capitalize pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                                    {index + 1}. {field}
                                                    <button onClick={() => handleRemoveField(field)}>
                                                        <a
                                                            href="#"
                                                            className=" text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                                            title="Delete"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                                                                <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                            </svg>
                                                        </a>
                                                    </button>
                                                </li>
                                            </ol>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className='flex items-end justify-end pb-2'>
                                <div className="mr-1">
                                    <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 ml-1">
                                        Enter Favrouit Name
                                    </label>
                                    <input
                                        onChange={(e) => favouriteName(e)}
                                        type="text"
                                        value={FavrouitName}
                                        placeholder="Enter Favrouit Name"
                                        className="w-80 mr-4 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                                    />
                                </div>
                                <button
                                    type='button'
                                    onClick={() => createFavrouitList()}
                                    className="bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                                >
                                    Save
                                </button>
                            </div>

                        </>
                        : null
                }
                <div className="mt-18 flow-root h-96 overflow-y-auto">
                    <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                            {
                                loading ?
                                    <Loader /> :
                                    <table className="min-w-full divide-y divide-gray-300 border">
                                        <thead>
                                            <tr>
                                                {selectedFields?.map((field, index) => (
                                                    <th key={index} scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                                        {field}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white">
                                            {reportsData.length > 0 ?
                                                reportsData?.map((report, rowIndex) => (
                                                    <tr key={rowIndex} className={`${rowIndex % 2 === 0 ? 'even:bg-gray-50' : 'border'}`}>
                                                        {selectedFields?.map((field, colIndex) => (
                                                            <td key={colIndex} className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-3">
                                                                {report[field]}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                )) :
                                                null
                                            }
                                        </tbody>
                                    </table>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrdersReports;
