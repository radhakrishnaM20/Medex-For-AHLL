import { PaperClipIcon } from "@heroicons/react/outline";
import moment from "moment";

export const AdditionalEMIInProgressInfo = ({ apiSchemaData }: any) => {
    console.log("AdditionalEMIInProgressInfo", apiSchemaData)
    console.log(apiSchemaData?.sponsorInfo,"thisIsTheSponsorInfo" )

    return (
        <div>
            <div className="w-full h-10" style={{ backgroundColor: "#f3f4f6" }}>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                    <p className="text-lg mb-8 -mt-3" style={{ fontWeight: "300" }}>
                        Additional Info:
                    </p>

                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-6">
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
                                        apiSchemaData?.sponsorInfo?.raisedAt *1000
                                    ).format("lll")
                                        ? moment(
                                            apiSchemaData?.sponsorInfo?.raisedAt *1000
                                        ).format("lll")
                                        : "---"}
                                </p>
                            </dd>
                        </div>
                        <div className="sm:col-span-1">
                            {apiSchemaData?.sponsorInfo?.emiDocuments ? (
                                <div className="sm:col-span-1 -ml-9 w-48">
                                    <div className="sm:col-span-2">
                                        <dt className="text-sm font-medium text-gray-500">
                                            uploaded Documents
                                        </dt>
                                        <dd className="mt-1 text-sm text-gray-900">

                                            <ul
                                                role="list"
                                                className="border border-gray-200 rounded-md divide-y divide-gray-200"
                                            >
                                                <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                                                    <div className="w-0 flex-1 flex items-center">
                                                        <PaperClipIcon
                                                            className="flex-shrink-0 h-5 w-5 text-gray-400"
                                                            aria-hidden="true"
                                                        />
                                                       
                                                    </div>
                                                    <div className=" flex-shrink-0">
                                                        <a
                                                            href={apiSchemaData?.sponsorInfo?.emiDocuments}
                                                            target="_blank"
                                                            className="font-medium text-indigo-600 hover:text-indigo-500"
                                                        >
                                                            Open
                                                        </a>
                                                    </div>
                                                </li>
                                            </ul>

                                        </dd>
                                    </div>
                                </div>)
                                : ""}
                        </div>


                    </dl>
                </div>
            </div>
        </div>
    );
};
