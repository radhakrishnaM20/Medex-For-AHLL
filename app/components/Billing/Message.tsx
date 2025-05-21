//@ts-nocheck
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { useEffect, useState } from "react";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";
import { PaperClipIcon } from "@heroicons/react/outline";
import Loader from "./Loader";
import { RefundTypes } from "../../models/MedexOrder";

const Message = ({
  ApiData,
  refundDetailsBank,
  setRefundDetailsBank,
  getBankDetails,
  disabled,
}: any) => {
  const [showDocuments, setShowDocuments] = useState(false);
  const [loading, setLoading] = useState(false);
  const loggedInUserPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const cardTypeOptions: string[] = ["VISA", "MASTER", "RUPAY"];
  const bankNamesList: string[] = ["SBI", "ICICI", "HDFC", "IDFC", "PAYMENT GATEWAY", "OTHERS"];

  const fileHandler = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader?.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    let doc = {
      url: uploadResult?.data?.data?.blobUrl,
      documentName: uploadResult?.data?.data?.extraInfo?.fileOriginalName,
    };
    refundDetailsBank?.documents?.push?.(doc);
    setRefundDetailsBank((refundDetailsBank) => refundDetailsBank);
    setLoading(false);
  };

  const deleteDocs = async (uploadedFile: any) => {
    setLoading(true);
    const filteredDocuments = refundDetailsBank.documents.filter(
      (value: any) => value.url !== uploadedFile?.url
    );

    setRefundDetailsBank({
      ...refundDetailsBank,
      documents: filteredDocuments,
    });
    setLoading(false);
  };

  useEffect(() => {
    if (ApiData?.refundInfo) {
      setRefundDetailsBank({
        ...ApiData?.refundInfo,
        paymentMode: ApiData?.refundInfo?.paymentMode || refundDetailsBank?.paymentMode,
      });
      return;
    }
  }, [ApiData]);

  function handleCardNo(e: any) {
    // Remove non-numeric characters from the input value
    const numericValue = e.target.value.replace(/\D/g, '');
    // Update the state only if the resulting value is numeric
    if (/^[0-9]*$/.test(numericValue)) {
      setRefundDetailsBank((prevVal: any) => ({
        ...prevVal,
        cardNo: numericValue
      }));
    }
  }

  return (
    <div className="bg-onPrimary pt-5">
      <div>
        <div className="font-semibold my-1 text-md text-left">
          Fill In The Required Details
        </div>

        <div className="grid grid-cols-2 gap-4 items-center">
          {refundDetailsBank?.refundMode === RefundTypes?.REFUNDABLE ? (
            <>
              {refundDetailsBank?.paymentMode &&
              refundDetailsBank?.paymentMode !== "neft" ? (
                <div>
                  {refundDetailsBank?.paymentMode.includes("card") && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col">
                        <label htmlFor="cardType" className="font-semibold">
                          Card Type <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="cardType"
                          id="cardType"
                          maxLength={40}
                          disabled={disabled}
                          value={refundDetailsBank?.cardType || null}
                          onChange={(e) => getBankDetails(e)}
                          options={cardTypeOptions}
                          className="w-full border rounded-md border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                          <option value={""}>Select Card Type</option>
                          {cardTypeOptions.map((item: any, index: number) => (
                            <option key={`${item}__${index}`} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-col">
                        <label htmlFor="cardNo" className="font-semibold">
                          Card No. <span className="text-red-500">*</span>
                        </label>
                        <input value={refundDetailsBank?.cardNo} disabled={disabled} onChange={(e: any) => handleCardNo(e)} id="cardNo" maxLength={4} type="text" placeholder="Enter last 4 digits" className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
                      </div>
                    </div>
                  )}
                  {
                    refundDetailsBank?.paymentMode.includes("upi") && (
                      <div className="flex flex-col">
                        <label className="font-semibold" htmlFor="selectBank">Select Bank <span className="text-red-500">*</span></label>
                        <select name="selectBank" disabled={disabled} value={refundDetailsBank?.selectBank || null}
                          onChange={(e) => getBankDetails(e)} id="selectBank" className="w-full border rounded-md border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                          <option value={""}>Select Bank Name</option>
                          {
                            bankNamesList.map((item: string, index: number) => (
                              <option key={`${index}__${item}_${index}`} value={item}>{item}</option>
                            ))
                          }
                        </select>
                      </div>
                    )
                  }
                  <div className="flex flex-col">
                    <label htmlFor="referenceNo" className="font-bold">
                      Reference No <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="referenceNo"
                      id="referenceNo"
                      maxLength={40}
                      disabled={disabled}
                      value={refundDetailsBank?.referenceNo}
                      onChange={(e) => getBankDetails(e)}
                      placeholder="Enter Reference No. for Payment"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="col-span-1">
                    <label className="text-sm ml-1 font-bold">
                      Account Holder Name<span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="accountName"
                      id="accountName"
                      disabled={disabled}
                      value={refundDetailsBank?.accountName}
                      maxLength={40}
                      onChange={(e) => getBankDetails(e)}
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 "
                      placeholder="Account Holder Name"
                    />
                  </div>

                  {/* Account Number */}
                  <div className="col-span-1">
                    <label className="text-sm ml-1 font-bold">
                      Account Number<span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="accountNo"
                      maxLength={18}
                      disabled={disabled}
                      onChange={(e) => getBankDetails(e)}
                      value={refundDetailsBank?.accountNo}
                      id="accountNo"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 "
                      placeholder="Account No"
                    />
                  </div>

                  {/* IFSC */}
                  <div className="col-span-1">
                    <label className="text-sm ml-1 font-bold">
                      IFSC<span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="ifsc"
                      maxLength={11}
                      disabled={disabled}
                      onChange={(e) => getBankDetails(e)}
                      value={refundDetailsBank?.ifsc}
                      id="ifsc"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 "
                      placeholder="IFSC"
                    />
                  </div>

                  {/* Bank Name */}
                  <div className="col-span-1">
                    <label className="text-sm ml-1 font-bold">
                      Bank Name<span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      maxLength={30}
                      disabled={disabled}
                      onChange={(e) => getBankDetails(e)}
                      value={refundDetailsBank?.bankName}
                      id="bankName"
                      className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 "
                      placeholder="Bank Name"
                    />
                  </div>

                  {/* Select Account Type */}
                  <div className="col-span-1">
                    <label className="text-sm font-bold">
                      Select Account Type<span className="text-red-600">*</span>
                    </label>
                    <select
                      id="accountType"
                      name="accountType"
                      disabled={disabled}
                      value={refundDetailsBank?.accountType}
                      onChange={(e) => getBankDetails(e)}
                      className="w-full shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300"
                    >
                      <option value=""> Select Account </option>
                      <option value="savings">Savings Account</option>
                      <option value="current">Current Account</option>
                    </select>
                  </div>
                </>
              )}
            </>
          ) : null}

          {/* Refund Remarks */}
          <div className="col-span-1">
            <label className="text-sm ml-1 font-bold">Refund Remarks</label>
            <input
              type="text"
              name="refundRemarks"
              maxLength={100}
              disabled={disabled}
              onChange={(e) => getBankDetails(e)}
              value={refundDetailsBank?.refundRemarks}
              id="refundRemarks"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 "
              placeholder="Refund Remarks"
            />
          </div>

          {/* Upload Documents */}
          {disabled === false ? (
            <div
              className="sm:col-span-1 mt-3 w-44 text-left"
              onMouseEnter={() => setShowDocuments(true)}
              onMouseLeave={() => setShowDocuments(false)}
            >
              <p className="text-sm font-bold text-gray-500 -mt-3 text-sm ml-1">
                Upload Documents.
              </p>
              <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                <label className="w-44 flex flex-col items-center bg-white text-blue shadow-sm tracking-wide uppercase border border-blue cursor-pointer">
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                  </svg>
                  <span className="mt-2 text-sm">Select a file</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => fileHandler(e)}
                  />
                </label>
              </dd>
            </div>
          ) : null}

          {loading ? <Loader loading={loading} /> : null}
          {/* Display uploaded documents */}
          {refundDetailsBank?.documents?.length > 0 && (
            <div className="col-span-2 mt-4">
              <div className="sm:col-span-3">
                <dt className="text-sm font-bold text-gray-500">
                  Uploaded Documents:
                </dt>
                <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                  <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                      <tr>
                        <th scope="col" className="px-6 py-3">
                          Document(s)
                        </th>
                        <th scope="col" className="px-6 py-3">
                          Action(s)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {refundDetailsBank?.documents?.map((uploadedFile: any) =>
                        uploadedFile?.documentName ? (
                          <tr
                            key={uploadedFile?.documentName}
                            class="bg-white border-b dark:bg-orange-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                          >
                            <td
                              scope="row"
                              className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white"
                            >
                              <div className="flex">
                                <PaperClipIcon
                                  className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                  aria-hidden="true"
                                />
                                <a href={uploadedFile?.url} target="_blank">
                                  {uploadedFile?.documentName}
                                </a>
                              </div>
                            </td>
                            <td
                              scope="row"
                              className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white"
                            >
                              {disabled === false ? (
                                <button
                                  onClick={(e) => deleteDocs(uploadedFile)}
                                  className="text-red-600"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </button>
                              ) : null}
                            </td>
                          </tr>
                        ) : null
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default Message;
