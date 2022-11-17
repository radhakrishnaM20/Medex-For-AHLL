//@ts-nocheck

import React, { useEffect, useState } from "react";
import creditNoteService from "../../services/creditNote.service";
import { useAppSelector } from "../../redux/hooks";
import router, { useRouter } from "next/router";
import CreditNotePopup from "../Utility/CreditNotePopup";

function CreditNoteList() {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [creditNotePopup, setCreditNotePopup] = useState(false);
  const [creditNoteId,setCreditNoteId]=  useState("")
  const [creditNoteData, setCreditNoteData] = useState([]);
  const creditNoteList = async () => {
    const getCreditNoteList: any = await creditNoteService.creditNoteList(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setCreditNoteData(getCreditNoteList?.data?.CreditNote);
  };
  console.log(creditNoteData, "credit note data");
  useEffect(() => {
    creditNoteList();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const exportToCsv = (e) => {
    e.preventDefault();

    // Headers for each column
    let headers = ["S.No,CreditNoteId, PatientName, MobileNo, CreditStatus"];
    let idx = 1;
    // Convert users data to a csv
    let creditNote = creditNoteData.reduce((acc, user) => {
      // const {  user.employerInfo.employerName , AgrementName, rateCardInfo.rateCardName, sponsorshipPercent, EffectiveFrom, EffectiveTo, isActive } = user
      acc.push(
        [
          idx,
          user.creditNoteId,
          user.customerInfo?.fullName,
          user.customerInfo?.phone,
          user.status,
        ].join(",")
      );
      idx = idx + 1;
      return acc;
    }, []);

    downloadFile({
      data: [...headers, ...creditNote].join("\n"),
      fileName: "CreditNoteList.csv",
      fileType: "text/csv",
    });
  };
  const downloadFile = ({ data, fileName, fileType }) => {
    const blob = new Blob([data], { type: fileType });
    const a = document.createElement("a");
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };
  const exchangeToken = localStorage.getItem("exchangeToken");

  const printCreditNote = (orderId:any) => {
    window.open(
      //`https://ahll.play.medeintegra.app/print/creditNotePdf?orderId=${orderId}&authToken=${exchangeToken}&creditNoteId=${creditNoteID}`
      `/print/creditNotePdf?orderId=${orderId}&authToken=${exchangeToken}`);
  };
  const downloadCreditNote = () =>{
    // setCreditNoteId(creditNoteId)
    alert(creditNoteId)
    setCreditNotePopup(true)
  }

  

  return (
    <div className="flex flex-col max-h-[49rem] overflow-y-auto">
      <div className="sm:flex bg-[#d5dfd5] sm:items-center justify-between">
        <div className="sm:flex-auto ml-2">
          <h1 className="text-xl font-semibold text-gray-900">
            Credit Note List{" "}
          </h1>
        </div>
        <div>
          <button
            onClick={exportToCsv}
            className="flex items-center mr-2  rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 my-5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
          >
            Add to CSV
          </button>
        </div>
      </div>
      <div className="shadow flex flex-col max-h-[49rem] overflow-y-auto border-b border-gray-200 sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200 ">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                S.No
              </th>

              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                CreditNote Id
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Patient Name
              </th>

              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Mobile NO
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Credit Status
              </th>

              <th
                colSpan={2}
                className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {creditNoteData
              ? creditNoteData.map((contest: any, idx: any) => (
                  <tr key={idx}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contest?.creditNoteId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contest?.customerInfo?.fullName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contest?.customerInfo?.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {contest?.status ? contest?.status : "Initiated"}
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                      onClick={() => {
                        printCreditNote(contest?.orderId)
                      }}
                    >
                      <a
                        href="#"
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        Print
                      </a>
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap  text-sm font-medium"
                      onClick={() => {
                        setCreditNoteId(contest?.creditNoteId)
                        downloadCreditNote()
                        
                      }}  
                    >
                      <a className="text-indigo-600 hover:text-indigo-900">
                        Download
                      </a>
                    </td>
                  </tr>
                ))
              : null}
          </tbody>
        </table>
      </div>
      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg hidden  ">
        <table
          className="min-w-full divide-y divide-gray-300"
          id="table-to-xls"
        >
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                S.No
              </th>

              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                CreditNote Id
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Patient Name
              </th>

              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Mobile NO
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Credit Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {creditNoteData?.length ? (
              creditNoteData.map((context: any, idx: any) => (
                <tr key={idx}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {idx + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {context?.creditNoteId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {context?.customerInfo?.fullName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {context?.customerInfo?.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {context?.status ? context?.status : "Initiated"}
                  </td>
                </tr>
              ))
            ) : (
              <p className="p-5 m-5 flex justify-center align-middle">
                No Data Found..!
              </p>
            )}
          </tbody>
        </table>
      </div>
      <div>
        <CreditNotePopup
          creditNoteID={creditNoteId}
          open={creditNotePopup}
          setOpen={setCreditNotePopup}
        />
      </div>
    </div>
  );
}

export default CreditNoteList;
