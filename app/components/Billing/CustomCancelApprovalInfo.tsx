import { PaperClipIcon } from "@heroicons/react/outline";
import moment from "moment";

export const CustomCancelApprovalInfo = ({ apiSchemaData }: any) => {
    console.log("AdditionalEMIInProgressInfo", apiSchemaData)

    return (
        <div>
            <div className="w-full h-40" style={{ backgroundColor: "#f3f4f6" }}>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                    <p className="text-lg mb-8 -mt-3" style={{ fontWeight: "300" }}>
                        Approval Rejection Info:
                    </p>

                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-6">
                    <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">
                                Remarks
                            </dt>
                            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                                <p>{apiSchemaData?.rejectInfo?.rejectedReason}</p>
                            </dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">
                                Rejected At
                            </dt>
                            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                                <p>
                                    {moment(
                                        apiSchemaData?.rejectInfo?.rejectedAt *1000
                                    ).format("lll")
                                        ? moment(
                                            apiSchemaData?.rejectInfo?.rejectedAt *1000
                                        ).format("lll")
                                        : "---"}
                                </p>
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
};
