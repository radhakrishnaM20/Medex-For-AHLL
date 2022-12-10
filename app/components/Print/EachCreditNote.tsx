import React, { useState } from "react";
import router, { useRouter } from "next/router";
import CreditNotePopup from "../Utility/CreditNotePopup";

function EachCreditNote({ creditNote }: any) {
  const [creditNoteId, setCreditNoteId] = useState();
  const [openCreditNotePopup, setOpenCreditNotePopup] = useState<any>(false);
  const [download, setDownload] = useState(false);


  const { orderId,creditNoteIdDup } = useRouter().query;

  const compareWithcreditNoteId = creditNoteId || creditNoteIdDup;


const creditNotePopupFun = () => {
    setDownload(false);
    setOpenCreditNotePopup(true);
}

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
                {creditNote 
                  ? creditNote?.map((contest: any, idx: any) => (
                      <tr key={idx}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {idx + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.creditNoteDisplayId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {contest?.lineItems?.[0]?.itemName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button
                            className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            onClick={() => {
                                setCreditNoteId(contest?.creditNoteId);
                                creditNotePopupFun();
                            }}
                          >
                            Download
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {/* print() */}
                          <a
                          onClick={() => {
                            setCreditNoteId(contest?.creditNoteId);
                            }}
                            href={`/print/creditNotePdf?orderId=${orderId}&authToken=${exchangeToken}&creditNoteIdDup=${contest?.creditNoteId}`}
                            target="_blank"
                            className="inline-flex items-center px-8 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            rel="noreferrer"
                          >
                            Print
                          </a>
                        </td>
                      </tr>
                    ))
                  : null}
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
          />
        </div>
      </div>
    </div>
  );
}

export default EachCreditNote;
