//@ts-nocheck

import React, { useState } from 'react';
import axios from 'axios';
import Loader from '../Billing/Loader';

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
            console.log(responseData,"responseData")
            if (responseData.length > 0) {
                setAvailableFields(Object.keys(responseData[0]));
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
    };

    const handleRemoveField = (fieldToRemove: any) => {
        setSelectedFields(selectedFields?.filter(field => field !== fieldToRemove));
        setAvailableFields([...availableFields, fieldToRemove]);
    };
console.log(selectedFields,"selectedFieldsselectedFields")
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


    return (
        <div>
            <div className="px-4 sm:px-6 lg:px-8">
                
                <div className="flex items-center justify-between">
                    <div className="flex-auto">
                        <h1 className="text-xl font-semibold text-gray-900">Reports</h1>
                    </div>
                    <div className="ml-4">
                        <select onChange={handleReportChange} className="block w-64 py-2 px-4 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:border-primary-500 focus:ring focus:ring-primary-500 focus:ring-opacity-50">
                            <option value="">Select a report</option>
                            {reports.map((report, index) => (
                                <option key={index} value={report.name}>{report.name}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={downloadCSV}
                        className="ml-4 py-2 px-4 bg-primary-500 text-white font-semibold rounded-lg shadow-sm hover:bg-primary-600 focus:outline-none focus:ring focus:ring-primary-500 focus:ring-opacity-50"
                    >
                        Download CSV
                    </button>
                </div>

                {availableFields.length > 0 &&
                    <div className="mt-8 flex items-center justify-between mb-10">
                        <div className="w-1/2">
                            <select multiple onChange={handleFieldSelection} className="block w-80 h-40 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:border-primary-500 focus:ring focus:ring-primary-500 focus:ring-opacity-50">
                                {availableFields.map((field, index) => (
                                    <option key={index} value={field}>{field}</option>
                                ))}
                            </select>
                        </div>
                        {/* <div className="w-1/2">
                            <ul className="h-40 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm overflow-auto">
                                {selectedFields.map((field, index) => (
                                    <li key={index} className="flex items-center justify-between py-2 text-sm font-semibold text-gray-900">
                                        <span>{field}</span>
                                        <button onClick={() => handleRemoveField(field)} className="ml-2 text-red-500 focus:outline-none hover:text-red-700">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
                                                <path stroke="none" d="M0 0h24v24H0z" />
                                                <path d="M18 6L6 18" />
                                                <path d="M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div> */}
                        <div className="w-1/2">
                            <ul className="h-40 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm overflow-auto">
                                {selectedFields.map((field, index) => (
                                    <li key={index} className="flex items-center justify-between py-2 text-sm font-semibold text-gray-900 hover:bg-gray-100 transition duration-300 ease-in-out">
                                        <span>{field}</span>
                                        <button onClick={() => handleRemoveField(field)} className="ml-2 text-red-500 focus:outline-none hover:text-red-700">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                                <path stroke="none" d="M0 0h24v24H0z" />
                                                <path d="M18 6L6 18" />
                                                <path d="M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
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
