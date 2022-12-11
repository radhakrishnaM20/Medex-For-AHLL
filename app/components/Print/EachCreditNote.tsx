import React, { createContext, useState } from "react";
import router, { useRouter } from "next/router";
import CreditNotePopup from "../Utility/CreditNotePopup";
import CreditNotePdf from "./CreditNotePdf";
import { useContext } from 'react';


function EachCreditNote({ creditNote }: any) {
  const [creditNoteId, setCreditNoteId] = useState(creditNote?.[0]?.creditNoteId);
  const [selectedCreditNoteItemId, setSelectedCreditNoteItemId] = useState();
  const [openCreditNotePopup, setOpenCreditNotePopup] = useState<any>(false);
  const [creditNoteData,setCreditNoteData]=useState(creditNote);
  const [download, setDownload] = useState(false);
  const [printCreditNoteStatuts,setPrintCreditNoteStatus]=useState(false)

    console.log({creditNote, creditNoteData}, "asdfasdf")
  console.log(creditNoteData?.map((cotext:any)=>{
      console.log(cotext?.lineItems,'data mappin in crditnostes')
  }))

  const { orderId,creditNoteIdDup } = useRouter().query;

  const compareWithcreditNoteId = creditNoteId || creditNoteIdDup;
  

const creditNotePopupFun = () => {
    setDownload(false);
    setOpenCreditNotePopup(true);
}

console.log(selectedCreditNoteItemId, "selectedCreditNoteItemId")

  console.log(creditNoteId,"hvgffygiutgc")
  console.log(creditNote, "eduwethbhabb")

  const exchangeToken = localStorage.getItem("exchangeToken");

  return (
    <div>
      <div className="billTotal-main mt-3 ">
        <h4 className="mr-4 text-gray-600 font-bold">Credit Note</h4>
        <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
            {console.log(creditNote,'credit note data')}
          {creditNote ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Sl NO</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-center font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Credit Note Id </h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-center font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Credited Item</h1>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-right font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Actions</h1>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {
                    creditNoteData && creditNoteData?.map((creditNote: any) => (
                        creditNote ? creditNote?.lineItems?.map((contest: any, idx: any) => (
                            <tr key={idx}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {idx + 1}
                              </td>
                              {console.log(creditNoteData,'creditNotecreditNote')
                              }
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {creditNote?.creditNoteDisplayId}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {contest?.itemName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <button
                                  className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                  onClick={() => {
                                      setCreditNoteId(creditNote?.creditNoteId);
                                      setSelectedCreditNoteItemId(contest?.itemId);
                                      creditNotePopupFun();
                                  }}
                                >
                                  Download
                                </button>
                              </td>
                              {console.log(contest.itemId,'contest?.itemdcontest?.itemd')}
                              

                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {/* print() */}
                                <a
                                onClick={() => {
                                    localStorage.setItem('creditNoteItemId',contest?.itemId)
                                   setCreditNoteId(creditNote?.creditNoteId);
                                   setSelectedCreditNoteItemId(contest?.itemId);
                                  }}
                                  id='printCreditNote'
                                  href={`/print/creditNotePdf?orderId=${orderId}&authToken=${exchangeToken}&creditNoteIdDup=${creditNoteId}`}
                                  target="_blank"
                                  className="inline-flex items-center px-8 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                  rel="noreferrer"
                                >
                                         
                                  Print
                                </a>
                              </td>
                            </tr>
                          ))
                        : null
                    ))
                }
              </tbody>
            </table>
          ) : (
            <p className="text-center font-bold py-2">No Credit Note</p>
          )}
        </div>
        <div>
          <CreditNotePopup
           open={openCreditNotePopup}
           setOpen={setOpenCreditNotePopup}
           creditNoteID={creditNoteId}
           selectedCreditNoteItemId={selectedCreditNoteItemId}
          />
        </div>
        <div>
        </div>
      </div>
      {console.log(localStorage,'local storate')}
    </div>
  );
}

export default EachCreditNote;
