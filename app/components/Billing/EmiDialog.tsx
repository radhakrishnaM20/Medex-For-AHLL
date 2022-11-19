import { useState } from "react";

import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import { nanoid } from "nanoid";
import { PaperClipIcon } from "@heroicons/react/outline";
import Loader from "./Loader";

const EmiDialog = ({
    sponsorName,
    setSponsorName,
    emiDocuments,
    setEmiDocuments,
    instructions,
    setInstructions,
    ApiData

}: any) => {

    const [showDocuments, setShowDocuments] = useState(false);
    const [loading, setLoading] = useState(false);

    const loggedInUserPreferences: any = useAppSelector(
        (state: any) => state.preferences
    );
    console.log("loggedInUserPreferences", loggedInUserPreferences);
    const preference = loggedInUserPreferences.find(
        (pref: any) => pref.preferenceType === PREFERENCE_TYPES.BILLING
    );
    console.log("billing preference", preference);



    const fileHandler = async (event: any) => {
        setLoading(true);
        const file = event.target.files;
        let reader = new FileReader();
        reader.readAsDataURL(file[0]);
        reader.onload = (e) => {
            const imageData = { file: e.target?.result };
            //  setEmiDocuments(imageData);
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
        const result = JSON.parse(JSON.stringify(uploadResult));
        // console.log(result.data.data.blobUrl, `blobyrll`);
        emiDocuments.push({
            url: result?.data?.data?.blobUrl,
            documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        });
        setEmiDocuments(emiDocuments);
        console.log(emiDocuments, `emiDocuments12312`)
        setLoading(false);
    };
    const deleteDocs = async (uploadedFile: any) => {
        setLoading(true);
        console.log(uploadedFile,`uploadedFile123`)
        let newBlobUrl = emiDocuments?.filter(
          (value: any) => value.url !== uploadedFile.url
        );
        console.log(newBlobUrl, `newBlobUrl`);
        setEmiDocuments(newBlobUrl);
        setLoading(false);
       // apiData.supportedDocuments = newBlobUrl;
      };

    // console.log("blobbb", blobUrl);




    return (
        <div className="w-full  px-5 py-3 border-t border-grey-200 space-y-3">
            {/* <form onSubmit={handleSubmit(reasonHandler)}> */}
            <div className="md:flex md:flex-row w-full flex-col md:space-x-10 md:space-y-0 space-x-0 space-y-2">
                <label className="text-sm mt2 font-medium text-gray-500 mt-3">sponsor name :</label>
                <input
                    placeholder="Sponsor Name"
                    onChange={(e) => setSponsorName(e.target.value)}
                    value={sponsorName}
                    defaultValue={sponsorName}
                    className="block focus:ring-indigo-500 focus:border-indigo-500 pl-2  w-full shadow-sm sm:text-sm border-gray-300 rounded-md"

                >

                </input>
                <label className="text-sm font-medium text-gray-500 ">sponsor Amount:</label>
                <input
                    placeholder="Sponsor Amount"
                    // onChange={(e) => setSponsorAmount(ApiData?.customerToPay)}
                    value={ApiData?.customerToPay}
                    defaultValue={Math.round(ApiData?.customerToPay)}
                    className="block focus:ring-indigo-500 p-3 focus:border-indigo-500 pl-2  w-full shadow-sm sm:text-sm border-gray-300 rounded-md"

                >

                </input>
            </div>
            <div
                className=" mt-8 p-4  w-full"
                onMouseEnter={() => setShowDocuments(true)}
                onMouseLeave={() => setShowDocuments(false)}
            >
                <p className="text-sm font-medium text-gray-500 -mt-3">
                    Upload Documents.
                </p>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                    <label className="w-44 flex flex-col items-center  bg-white text-blue rounded-lg shadow-sm tracking-wide uppercase border border-blue cursor-pointer ">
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
                            //defaultValue={emiDocuments}
                            onChange={(e) => fileHandler(e)}
                        />
                    </label>

                </dd>
                {loading ? (
                <div className="mb-8 ml-4">
                  <Loader />
                </div>
              ) : null}
                {emiDocuments?.length > 0 ?
                    <div className="sm:col-span-1 -ml-9 w-48">
                        <div className="sm:col-span-3">
                            <dt className="text-sm font-medium text-gray-500">
                                uploaded Documents
                            </dt>
                            <div className="py-4 ">
                                <table className="">
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {emiDocuments?.map((uploadedFile: any) => (
                                            <tr key={uploadedFile?.documentName}>
                                                {/* <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                        {uploadedFile?.documentFor}
                      </td> */}
                                                <td className="w-8 px-3 py-4 text-sm text-gray-500">
                                                    <div className="flex">
                                                        <PaperClipIcon
                                                            className="flex-shrink-0 h-5 w-5 text-gray-400 mr-1"
                                                            aria-hidden="true"
                                                        />
                                                        <a href={uploadedFile?.url} target="_blank">
                                                            {uploadedFile?.documentName}
                                                        </a>
                                                        <button
                                                  onClick={(e) =>
                                                    deleteDocs(uploadedFile)
                                                  }
                                                  style={{
                                                    pointerEvents: "initial",
                                                  }}
                                                >
                                                  <a href="#">
                                                    <svg
                                                      xmlns="http://www.w3.org/2000/svg"
                                                      className="h-6 w-6 fill-error"
                                                      viewBox="0 0 20 20"
                                                    >
                                                      <path
                                                        fillRule="evenodd"
                                                        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                                        clipRule="evenodd"
                                                      />
                                                    </svg>
                                                  </a>
                                                </button>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>





                        </div>
                    </div>
                    : null}
            </div>



            {/* <h5 className="text-base font-semibold">Reason for cancel<sup><b className="text-red-400">*</b></sup></h5> */}
            <div className="w-full">
                <textarea
                    cols={50}
                    rows={2}
                    value={instructions}
                    placeholder="Enter Instructions"
                    onChange={(e) => setInstructions(e.target.value)}
                    className="rounded-md w-full"
                />
            </div>
            {/* <div>
      <button
        type="button"
        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Add
      </button>
      </div> */}
        </div>
    );
};
export default EmiDialog;
