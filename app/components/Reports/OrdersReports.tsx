//@ts-nocheck

import React, { useState } from 'react';
import axios from 'axios';
import Loader from '../Billing/Loader';
import OrderListItems from './OrderLineItems';
import DropedLineItems from './DropedLineItems';

const reports = [
    {
        name: "ahll_reports_ahll_invoices",
        query: `
            ahll_reports_ahll_invoices(limit: 50) {
                createdat
                createdby
                visitdisplayid
                updatedby
                updatedat
                totalamount
                status
                ordertype
                orderid
                orderdisplayid
                orderclosedat
                orderbillid
                notes
                name
                medexuid
                lineitems
                invoiceid
                invoicedisplayid
                invoiceamount
                facilityname
                facilityid
            }
        `
    },
    {
        name: "ahll_reports_ahll_fulfillments",
        query: `
            ahll_reports_ahll_fulfillments(limit: 50) {
                facilityid
                fulfillmentdisplayid
                fulfillmentid
                groupname
                itemid
                itemname
            }
        `
    },
    {
        name: "ahll_reports_ahll_orders",
        query: `
            ahll_reports_ahll_orders {
                orderbillid
                visitdisplayid
                billtype
                ordertype
                status
                amountpaid
                appuserdisplayid
                closedat
                createdat
                customertopay
                dueamount
                email
                facilityname
                fullname
                gender
                invoicedisplayid
                phone
                totalafterdiscount
                totalamount
                totaltaxamounts
            }
        `
    },
    {
        name: "ahll_reports_deposits",
        query: ` ahll_reports_deposits {
            Address
            Age
            AgeDay
            AgeMonth
            Area
            Balance
            Before_Balance
            Bill_No
            City
            Commission_Amount
            Commission_Percentage
            Corporate_Name
            Country
            Current_Patient_Category
            Current_Visit
            Date_of_Birth
            Deposit_Type
            Document_Type
            EMP_ID_AUTH_CODE_TPA_CODE
            Email_Id
            Expected_Date_of_Delivery_EDD_
            Final_Deposit_Date
            First_Name
            First_Visit_Date
            Gender
            ID
            Initial_Deposit_Date
            Last_Menstrual_Period_Date_LMP_
            Last_Visit_Date
            MRD_Case_File_No_
            MR_No_
            Membership_Type
            Mobile_No_
            Nationality
            Next_of_Kin_Relation
            Old_No_
            Opendate
            Other_Corporate_Name
            PAN_CARD_FORM_60_Number
            PCC_Referred_By
            PIN_CODE
            Passport_No_
            Patient_Employer_Type
            Patient_Name
            Patient_Name_W_O_Title
            Patient_Phone_2
            Patient_Remarks
            Patient_Status
            Patient_Title
            Previous_Visit
            SRF_Form_ID
            Source_of_Awareness
            State
            Total_Deposits
            Total_IP_Balance
            Total_IP_Deposits
            Total_IP_Set_Offs
            Total_Set_Offs
            Unidentified_Patient
            VIP_Status
            ageYear
            facilityName
          }`
    }
];

const OrdersReports = () => {
    const [reportsData, setReportsData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedFields, setSelectedFields] = useState<any>([]);
    const [availableFields, setAvailableFields] = useState<any>([]);

    const fetchReportsData = async (queryData: any) => {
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

    const handleReportChange = (event: any) => {
        const selectedOption = reports.find(report => report.name === event.target.value);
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



    return (
        <div>
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="sm:flex sm:items-center">
                    <div className="sm:flex-auto">
                        <h1 className="py-4 pb-4 pt-3 text-xl bg-surface mt-5 text-center font-sm text-mt-50">
                            Reports
                        </h1>
                    </div>

                </div>
                <div className='flex justify-end'>
                    <div className="sm:col-span-1 pr-4">
                        <select onChange={handleReportChange} className="cursor-pointer hover:bg-gray-100 text-sm divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700 mt-3">
                            <option className='' value="">Select a report</option>
                            {reports.map((report, index) => (
                                <option key={index} value={report.name}>{report.name}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={downloadCSV}
                        className="bg-transparent hover:bg-primary-500 mr-1 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                    >
                        Download CSV
                    </button>
                </div>
                {
                    availableFields.length > 0 ?
                        <div className='mt-10 mb-10 h-96 flex '>
                            <div multiple className="max-w-3xl rounded-lg w-96 mr-24 border-2 overflow-scroll"
                                onDragOver={handleDragOver}
                                onDrop={handleDropAvailable}>
                                {availableFields?.map((field, index) => (
                                    <option className='divide-y capitalize  hover:bg-gray-200 p-2 divide-gray-200 border-b border-t border-gray-200' onClick={() => handleFieldClick(field)} key={index} draggable onDragStart={(e) => handleDragStart(e, field)}>{field}</option>
                                ))}
                            </div>

                            <div className="max-w-3xl rounded-lg w-96 ml-24 border-2 overflow-auto"
                                onDragOver={(e) => handleDragOver(e)}
                                onDrop={(e) => handleDropSelected(e)}>
                                {selectedFields?.map((field, index) => (
                                    <div key={index} draggable="true" onDragStart={(e) => handleDragStart(e, field)}>
                                        <li className="py-3.5 pl-4 capitalize pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3"
                                        >
                                            {field}
                                            <button onClick={() => handleRemoveField(field)}>
                                                <a
                                                    href="#"
                                                    className=" text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                                    title="Delete"
                                                >
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        fill="none"
                                                        viewBox="0 0 24 24"
                                                        strokeWidth="1.5"
                                                        stroke="#ff0000"
                                                        className="w-5 h-5"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            d="M6 18L18 6M6 6l12 12"
                                                        />
                                                    </svg>
                                                </a>
                                            </button>
                                        </li>
                                    </div>
                                ))}
                            </div>

                        </div>
                        : null
                }
                <div className="mt-18 flow-root h-96 overflow-y-auto border">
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
                                                <tr>
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-3" colSpan={selectedFields.length}>
                                                        Please select a report
                                                    </td>
                                                </tr>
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
