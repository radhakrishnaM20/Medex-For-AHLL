//@ts-nocheck
import { Fragment, useRef } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import * as XLSX from 'xlsx';
import { jsPDF } from "jspdf";
import 'jspdf-autotable';

export default function GenerateReportPopup({
  openPopup,
  setOpenPopup,
  loading,
  selectedFields,
  reportsData,
  reportInfo
}: any) {
  const cancelButtonRef = useRef(null);

  const handleDownloadPDF = () => {
    if (reportsData.length === 0) {
      alert("No data available to download.");
      return;
    }

    const doc = new jsPDF();


    doc.setFontSize(12);
    doc.text(`${reportInfo?.reportname}`, 10, 10);


    const tableRows = reportsData?.map((report: any) => Object.values(report));
    const tableColumns = Object.keys(reportsData[0]);


    doc?.autoTable({
      head: [tableColumns],
      body: tableRows,
      startY: 20
    });

    // Save the PDF
    doc.save(`${reportInfo?.reportname}`);
  };

  const handleDownloadxlsx = () => {
    if (reportsData.length === 0) {
      alert("No data available to download.");
      return;
    }

    const workbook = XLSX.utils.book_new();

    // Create a worksheet for the report data
    const worksheet = XLSX.utils.json_to_sheet(reportsData);
    const worksheetName = "Report Data";

    // Check if a worksheet with the same name already exists
    if (workbook.SheetNames.includes(worksheetName)) {
      // If it exists, generate a unique name
      let i = 1;
      while (workbook.SheetNames.includes(`${worksheetName} (${i})`)) {
        i++;
      }
      const uniqueWorksheetName = `${worksheetName} (${i})`;
      XLSX.utils.book_append_sheet(workbook, worksheet, uniqueWorksheetName);
    } else {
      XLSX.utils.book_append_sheet(workbook, worksheet, worksheetName);
    }

    const excelBuffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });

    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });


    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = `${reportInfo?.reportname}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  const handleDownloadExcel = () => {
    if (reportsData.length === 0) {
      alert("No data available to download.");
      return;
    }

    const csvRows = [];
    const headers = selectedFields;
    csvRows.push(headers.join(','));

    reportsData.forEach((report: any) => {
      const values = selectedFields.map((field: any) => report[field] ?? '');
      csvRows.push(values.join(','));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);

    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${reportInfo?.reportname}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  };
  return (
    <Transition.Root show={openPopup} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 z-10 overflow-y-auto"
        initialFocus={cancelButtonRef}
        onClose={setOpenPopup}
      >
        <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

        <div className="flex min-h-screen items-center justify-center">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
            enterTo="opacity-100 translate-y-0 md:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 md:scale-100"
            leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
          >
            <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-9 pt-5 pb-4 text-left shadow-xl transition-all w-3/4 h-2/4">

            <div>
            <p
                  className="bg-gray-200 text-gray-700 px-4 py-2  mr-2 hover:bg-gray-300"
                >
                  {reportInfo?.reportname}
                </p>
            </div>
              <div className="flex justify-end mb-5">
                {selectedFields?.length > 0 ?
                 
                  <div>
                    <button
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md mr-2 hover:bg-gray-300"
                      onClick={handleDownloadPDF}
                    >
                      Download PDF
                    </button>
                    <button
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md mr-2 hover:bg-gray-300"
                      onClick={handleDownloadxlsx}
                    >
                      Download Xlsx
                    </button>

                    <button
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md mr-2 hover:bg-gray-300"
                      onClick={handleDownloadExcel}
                    >
                      Download Excel
                    </button>
                  </div> : null}

                <button
                  ref={cancelButtonRef}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300"
                  onClick={() => setOpenPopup(false)}
                >
                  Close
                </button>
              </div>
              <div className="mt-18 flow-root h-96 overflow-y-auto">

                <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">

                  <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                    {
                      loading ?
                        <Loader /> :
                        <>

                          <table className="min-w-full divide-y divide-gray-300 border">
                            <thead>
                              <tr>
                                {selectedFields?.map((field: any, index: any) => (
                                  <th key={index} scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-3">
                                    {field}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="bg-white">
                              {reportsData.length > 0 ?
                                reportsData.slice(0, 10).map((report: any, rowIndex: any) => (
                                  <tr key={rowIndex} className={`${rowIndex % 2 === 0 ? 'even:bg-gray-50' : 'border'}`}>
                                    {selectedFields?.map((field: any, colIndex: any) => (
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
                        </>

                    }


                  </div>
                </div>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

