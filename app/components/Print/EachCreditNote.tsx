import React, { createContext, useState } from "react";
import router, { useRouter } from "next/router";
import CreditNotePopup from "../Utility/CreditNotePopup";
import CreditNotePdf from "./CreditNotePdf";
import { useContext } from "react";

function EachCreditNote({ creditNote }: any) {
  const [creditNoteId, setCreditNoteId] = useState(
    creditNote?.[0]?.creditNoteId
  );
  const [selectedCreditNoteItemId, setSelectedCreditNoteItemId] = useState();
  const [openCreditNotePopup, setOpenCreditNotePopup] = useState<any>(false);
  const [creditNoteData, setCreditNoteData] = useState(creditNote);
  const [download, setDownload] = useState(false);
  const [printCreditNoteStatuts, setPrintCreditNoteStatus] = useState(false);

  console.log({ creditNote, creditNoteData }, "asdfasdf");
  console.log(
    creditNoteData?.map((cotext: any) => {
      console.log(cotext?.lineItems, "data mappin in crditnostes");
    })
  );

  const { orderId, creditNoteIdDup } = useRouter().query;

  const compareWithcreditNoteId = creditNoteId || creditNoteIdDup;
  console.log(creditNoteData, "CREDITNOTEDATA")

  const creditNotePopupFun = () => {
    setDownload(false);
    setOpenCreditNotePopup(true);
  };

  console.log(selectedCreditNoteItemId, "selectedCreditNoteItemId");

  console.log(creditNoteId, "hvgffygiutgc");
  console.log(creditNote, "eduwethbhabb");

  const exchangeToken = localStorage.getItem("exchangeToken");

  return (
    <div>
      <div className="billTotal-main mt-3 ">
        <h4 className="mr-4 text-gray-600 font-bold">Refund Note</h4>
        <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
          {console.log(creditNote, "credit note data")}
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
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Refund Note Id</h1>
                  </th>
                  {/* <th
                    scope="col"
                    className="px-6 py-3 text-left font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Credited Item</h1>
                  </th> */}
                  <th
                    scope="col"
                    className="px-6 py-3 text-center font-bold  text-xs  text-gray-500 uppercase tracking-wider"
                  >
                    <h1>Actions</h1>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {creditNoteData &&
                  creditNoteData?.map((creditNote: any, idx: any) =>
                  ( 
                    
                          <tr key={idx}>
                            
                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {idx + 1}
                            </td>
                            <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {creditNote?.creditNoteDisplayId}
                            </td>
                            {/* <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {contest?.itemName}
                            </td> */}
                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              <button
                                className="inline-flex items-center mx-2 px-2 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                onClick={() => {
                                  setCreditNoteId(creditNote?.creditNoteId);
                                  //setSelectedCreditNoteItemId(contest?.itemId);
                                  creditNotePopupFun();
                                }}
                               >
                                Download
                              </button>
                                <a
                                  onClick={() => {
                                    // localStorage.setItem(
                                    //   "creditNoteItemId",
                                    //   contest?.itemId
                                    // );
                                    setCreditNoteId(creditNote?.creditNoteId);
                                    // setSelectedCreditNoteItemId(
                                    //   contest?.itemId
                                    // );
                                  }}
                                  className="ml-20 inline-flex items-center mx-2 px-5 py-2 border border-transparent text-[16px] font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                  id="printCreditNote"
                                  href={`/print/creditNotePdf?orderId=${orderId}&authToken=${exchangeToken}&creditNoteIdDup=${creditNoteId}`}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  Print
                                </a>
                            </td>
                          </tr>
                        
                  ))}
              </tbody>
            </table>
          ) : (
            <p className="text-center font-bold py-2">No Refund Note</p>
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
        <div></div>
      </div>
      {console.log(localStorage, "local storate")}
    </div>
  );
}

export default EachCreditNote;
