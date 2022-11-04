import { PaperClipIcon } from "@heroicons/react/outline";
import moment from "moment";

export const AdditionalEMIInProgressInfo = ({ apiSchemaData }: any) => {
    console.log("AdditionalEMIInProgressInfo", apiSchemaData)
    console.log(apiSchemaData?.sponsorInfo, "thisIsTheSponsorInfo")

    return (
        <div>
            <div className="w-full h-10" style={{ backgroundColor: "#f3f4f6" }}>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                    <p className="text-lg mb-8 -mt-3" style={{ fontWeight: "300" }}>
                        Additional Info:
                    </p>

                    <dl className="grid grid-cols-2  gap-x-4 gap-y-4 sm:grid-cols-6">
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">
                                Sponsor Name
                            </dt>
                            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                                <p>{apiSchemaData?.sponsorInfo?.sponsorName}</p>
                            </dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">
                                Note
                            </dt>
                            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                                <p>{apiSchemaData?.sponsorInfo?.instructions}</p>
                            </dd>
                        </div>

                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">
                                Raised At
                            </dt>
                            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                                <p>
                                    {moment(
                                        apiSchemaData?.sponsorInfo?.raisedAt * 1000
                                    ).format("lll")
                                        ? moment(
                                            apiSchemaData?.sponsorInfo?.raisedAt * 1000
                                        ).format("lll")
                                        : "---"}
                                </p>
                            </dd>
                        </div>
                        <div className="sm:col-span-1">



                            {apiSchemaData?.sponsorInfo?.emiDocuments?.length > 0 ?
                                <div className="sm:col-span-1 -ml-9 w-48">
                                    <div className="sm:col-span-3">
                                        <dt className="text-sm font-medium text-gray-500">
                                            uploaded Documents
                                        </dt>
                                        <div className="p ">
                                            <table className="">
                                                <tbody className="divide-y divide-gray-200 bg-white">
                                                    {apiSchemaData?.sponsorInfo?.emiDocuments?.map((uploadedFile: any) => (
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


                    </dl>
                </div>
            </div>
        </div>
    );
};
