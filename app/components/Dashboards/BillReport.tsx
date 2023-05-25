import React, { useEffect, useState, useRef } from 'react';
import { DatePicker, Button } from "antd";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import Fuse from "fuse.js";
import usersService from "../../services/users.service";
import "react-date-range/dist/styles.css";
import { saveAs } from "file-saver";
// import "react-date-range/dist/theme/default.css";
import XLSX from 'xlsx'
import blobService from "../../services/blob.service";
import "antd/dist/antd.css";
import { dateNew } from "../Billing/ReUsableFunctions";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import Pagination from "../Billing/Pagination";
const { RangePicker } = DatePicker;
import { toast } from "react-toastify";

import * as FileSaver from "file-saver"
import { ExportBillChargeTemplateFields } from "../../models/MedexOrder";
import TableToCsvData from './TableToCsvData';


const BillReport = (tableId:any) => {
    const DEFAULT_DATE_RANGE: any = [
        moment().startOf("day"),
        moment().endOf("day"),
    ];
    const [orderDataByFilter, setOrderDataByFilter] = useState<any>([])
    const [beforeFilterData, setBeforeFilterData] = useState<any>()
    const [openCalendar, setOpenCalendar] = useState<boolean>(false);
    const [statusFilter, setStatusFilter] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState(10);
    // const [tableId, setTableId] = useState('billChargeId');

    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);
    const [loading, setLoading] = useState(false)
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [dateFilters, setDateFilters] = useState<any>({
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
    });
    const [patientName, setPatientName] = useState("");
    const [selectedDateRanges, setSelectedDateRanges] =
        useState<any>(DEFAULT_DATE_RANGE);


    const getData = async (dateFilters: any) => {
        // setLoading(true);
        // setOrderDataByFilter([]);

        let from = dateFilters.from;
        let to = dateFilters.to;
        console.log(
            from,
            to,
            `toDateFiltertoDateFilter`
        );
        const userList = await usersService.getUsers(
            from,
            to
        )
        console.log(userList, `userListuserList`);
        setOrderDataByFilter(userList);
        setBeforeFilterData(userList);

        // setLoading(false);
    };


    useEffect(() => {
        getData(dateFilters);

    }, [dateFilters]);


    const currentPost = paginateIndex(
        currentPage,
        postPerPage,
        orderDataByFilter
    );



    const paginate = (pageNumber: number) => {
        setCurrentPage(pageNumber),
            setDisablePrevious(false),
            setDisableNext(false),
            pageNumber * postPerPage >= orderDataByFilter.length
                ? setDisableNext(true)
                : setDisableNext(false),
            pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    };
    let indexOfLastPost = currentPage * postPerPage;
    let indexOfFirstPost = indexOfLastPost - postPerPage;
    let currentPostInPage = orderDataByFilter?.slice(
        indexOfFirstPost,
        indexOfLastPost
    );



    const onDateChange = (dates: any, dateStrings: any) => {
        console.log("onDatechange.........");
        console.log({ dates });
        setSelectedDateRanges(dates);
        // remove filter and close calendar if there were no dates selected
        if (!dates) {
            console.log("Daterange filter removed");
            setOpenCalendar(false);
            setDateFilters({});
        }
    };
    const onDaterangeCancel = () => {
        console.log("Api last used date ranges:", dateFilters);
        setOpenCalendar(false);
        // setting api last used date ranges in calendar UI accordingly
        if (!dateFilters.from || !dateFilters.to) {
            setSelectedDateRanges(null);
        } else {
            setSelectedDateRanges([
                moment(dateFilters.from * 1000),
                moment(dateFilters.to * 1000),
            ]);
        }
    };

    const addDateFilter = () => {
        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
            const dateFilters = {
                from: dates[0].startOf("day").unix(),
                to: dates[1].endOf("day").unix(),
            };
            setDateFilters(dateFilters);
        } else {
            console.log("Daterange filter removed");
            setDateFilters({});
        }
        setOpenCalendar(false);
    };

    const clearFilter = () => {
        setPatientName("")
        setDateFilters(
            {
                from: DEFAULT_DATE_RANGE[0].unix(),
                to: DEFAULT_DATE_RANGE[1].unix(),
            }
        )
        setSelectedDateRanges(
            DEFAULT_DATE_RANGE
        );
    }


    useEffect(() => {
        orderDataByFilter
    }, [orderDataByFilter.length])

    console.log("orderDataByFilter", orderDataByFilter)
    const filterOrderByName = (e: any) => {
        const getSerach = e.target.value;
        console.log(e, 'searching deposits')

        let tempOrdersArray: any = orderDataByFilter

        setPatientName(getSerach)
        console.log("tempOrdersArray", tempOrdersArray)

        if (getSerach.length > 0) {
            const usingFuse = new Fuse(tempOrdersArray, {
                useExtendedSearch: true,
                keys: [
                    "appUserInfo.fullName",
                    "appUserInfo.communication.emailId",
                    "appUserInfo.mobileNumber",
                    "appUserDisplayId",
                ]
            });
            let result: any = usingFuse
                .search(`^${e.target.value}`)
                .map((search) => search.item);
            setOrderDataByFilter(
                result
            );
        } else {
            setOrderDataByFilter(beforeFilterData)
        }
    };

    
    // function generatePDF() {
    //     // Get the table element
    //     const table:any = document.getElementById(tableId);
            
    //     const startRow = (currentPage - 1) * postPerPage;
    //     const endRow = startRow + postPerPage;
      
    //     const tableClone = table.cloneNode(true);
    //     const tableRows = tableClone.querySelectorAll('tbody tr');
    //     for (let i = 0; i < tableRows.length; i++) {
    //       if (i < startRow || i >= endRow) {
    //         tableRows[i].remove();
    //       }
    //     }
      
    //     const win:any = window.open('', '_blank');
    //     const htmlContent = `
    //       <html>
    //         <head>
    //           <title>Table to PDF</title>
    //           <style>
    //             /* Add any custom styling for the print preview here */
    //           </style>
    //         </head>
    //         <body>
    //           ${tableClone.outerHTML}
    //         </body>
    //       </html>
    //     `;
      
    //     // Set the HTML content to the new window
    //     win.document.open();
    //     win.document.write(htmlContent);
    //     win.document.close();
      
    //     // Wait for the window content to load
    //     win.onload = () => {
    //       // Use the window's print function to generate the PDF
    //       win.print();
    //       win.onafterprint = () => {
    //         // Close the window after printing is completed
    //         win.close();
    //       };
    //     };
    //   }

    const generatePDF = () => {
        // Retrieve the response data (assuming it's an array of objects)
        const responseData:any = orderDataByFilter;
      
        // Create a table element
        const table = document.createElement('table');
      
        // Create table header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        // Assuming your response data objects have keys for the table headers
        Object.keys(responseData[0]).forEach((key) => {
          const th = document.createElement('th');
          th.textContent = key;
          headerRow.appendChild(th);
        });
        thead.appendChild(headerRow);
        table.appendChild(thead);
      
        // Create table body
        const tbody = document.createElement('tbody');
        responseData.forEach((data:any) => {
          const row:any = document.createElement('tr');
          Object.values(data).forEach((value) => {
            const td:any = document.createElement('td');
            td.textContent = value;
            row.appendChild(td);
          });
          tbody.appendChild(row);
        });
        table.appendChild(tbody);
      
        // Rest of the code remains the same
        const startRow = (currentPage - 1) * postPerPage;
        const endRow = startRow + postPerPage;
      
        const tableClone:any = table.cloneNode(true);
        const tableRows = tableClone.querySelectorAll('tbody tr');
        for (let i = 0; i < tableRows.length; i++) {
          if (i < startRow || i >= endRow) {
            tableRows[i].remove();
          }
        }
      
        const win:any = window.open('', '_blank');
        const htmlContent = `
          <html>
            <head>
              <title>Table to PDF</title>
              <style>
                /* Add any custom styling for the print preview here */
              </style>
            </head>
            <body>
              ${tableClone.outerHTML}
            </body>
          </html>
        `;
      
        win.document.open();
        win.document.write(htmlContent);
        win.document.close();
      
        win.onload = () => {
          win.print();
          win.onafterprint = () => {
            win.close();
          };
        };
      };

    return (
        <div>
            <div className="overflow-hidden">
                <div className="p-2 bg-surface">
                    <div className="flex ml-2 mb-2">
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="block text-gray-700 text-sm font-bold mb-2">
                                Filter By Date
                            </label>
                            <RangePicker
                                className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                                ranges={{
                                    Today: [moment().startOf("day"), moment().endOf("day")],
                                    "Last Week": [
                                        moment().subtract(6, "d").startOf("day"),
                                        moment().endOf("day"),
                                    ],
                                    "This Month": [
                                        moment().startOf("month"),
                                        moment().endOf("month"),
                                    ],
                                }}
                                open={openCalendar}
                                onChange={onDateChange}
                                onOpenChange={(value: boolean) => {
                                    console.log({ value });
                                    value && setOpenCalendar(true);
                                }}
                                value={selectedDateRanges}
                                renderExtraFooter={() => {
                                    return (
                                        <>
                                            <Button
                                                type="primary"
                                                size={"small"}
                                                className="float-right mt-2"
                                                onClick={addDateFilter}
                                            >
                                                Ok
                                            </Button>
                                            <Button
                                                type="default"
                                                size={"small"}
                                                className="float-right mt-2 mr-2"
                                                onClick={onDaterangeCancel}
                                            >
                                                Cancel
                                            </Button>
                                        </>
                                    );
                                }}
                            />
                        </div>
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Customer
                            </label>
                            <input
                                placeholder="UHID/Mobile No/Patient Name"
                                value={patientName}
                                className="max-w-sm w-60 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                onChange={(e) => filterOrderByName(e)}
                                type="text"
                            />
                        </div>

                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">

                            <button
                                onClick={generatePDF}
                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                                Export PDF
                            </button>
                        </div>
                        {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">

                            <TableToCsvData tableId="tableId" />
                        </div> */}
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                            {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
                            <button
                                onClick={clearFilter}
                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                                Reset Filters
                            </button>
                        </div>
                    </div>
                </div>
                <div className="mt-3 relative">
                    {orderDataByFilter?.length > 0 ? (
                        <div className="items-end ">
                            <Pagination
                                postPerPage={postPerPage}
                                totalPosts={orderDataByFilter.length}
                                paginate={paginate}
                                currentPage={currentPage}
                                setCurrentPage={setCurrentPage}
                                disablePrevious={disablePrevious}
                                setDisablePrevious={setDisablePrevious}
                                disableNext={disableNext}
                                setDisableNext={setDisableNext}
                            />
                        </div>
                    ) : (
                        ""
                    )}
                </div>
                <div className="px-2 py-5 sm:px-3 -mt-4">
                    <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
                        <div className="py-2 align-middle sm:px-6 lg:px-8">
                            <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
                                <table id={tableId} className="w-full p-2 m-1 divide-gray-200">
                                    <thead className="w-full bg-gray-100">

                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Sno
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                            >
                                                Bill No.
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                            >
                                                Patient Name
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Bill Status
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Item Amount w/o Taxes
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Net Amount w/o Taxes
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {
                                            // orderDataByFilter.length ? (
                                            currentPostInPage?.map((res: any, index: number) => (
                                                <tr key={index}>
                                                    <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {(currentPage - 1) * postPerPage + (index + 1)}                                        </td>
                                                    <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.appUserInfo?.fullName}
                                                    </td>
                                                    <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.appUserDisplayId}
                                                    </td>
                                                    <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.appUserInfo?.mobileNumber ? res?.appUserInfo?.mobileNumber : "Not Available"}
                                                    </td>
                                                    <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.appUserInfo?.communication?.emailId ? res?.appUserInfo?.communication?.emailId : "Not Available"}
                                                    </td>
                                                    <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {res?.appUserInfo?.gender ? res?.appUserInfo?.gender : "Not Available"}
                                                    </td>
                                                   
                                                </tr>

                                            ))
                                            // ) : ""
                                        }
                                        <tr>

                                            {/* <button onClick={exportToExcel}>Export Data</button> */}
                                        </tr>
                                        <tr>
                                            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">

                                                <TableToCsvData tableId={tableId} />
                                            </div>
                                            <div>
                                                {/* <button onClick={generatePDF}>Generate PDF</button> */}

                                            </div>
                                        </tr>
                                    </tbody>
                                </table>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

;

export default BillReport;