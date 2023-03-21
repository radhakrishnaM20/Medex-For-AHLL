import React from "react";

function CustomerInfo(radiologyData: any) {
  console.log(
    radiologyData,
    radiologyData?.radiologyData?.mrNumber,
    "radiologyData in customer info"
  );
  return (
    <div>
      <div className="border-b border-gray-200 px-4 pb-1">
        <div className="mb-3 border bg-white rounded-lg -m-4 mt-0.5 shadow-md">
          <div className="flex justify-between mt-2 mr-4 mb-4">
            <h3 className="text-lg leading-6 font-bold text-gray-900 pl-3">
              Details
            </h3>
          </div>
          <div className="grid grid-cols-4 gap-4 pl-3 mb-2">
            <div className="font-semibold text-md text-gray-500">Mr No:</div>
            <div className="font-normal text-md text-gray-800 break-words">
              {radiologyData?.radiologyData?.mrNumber
                ? radiologyData?.radiologyData?.mrNumber
                : "--"}
            </div>

            <div className="font-semibold text-md text-gray-500">Name:</div>
            <div className="font-normal text-md text-gray-800">
              {radiologyData?.radiologyData?.customerInfo?.fullName
                ? radiologyData?.radiologyData?.customerInfo?.fullName
                : "--"}
            </div>

            <div className="font-semibold text-md text-gray-500">Visit No:</div>
            <div className="font-normal text-md text-gray-800">
              {radiologyData?.radiologyData?.visitId
                ? radiologyData?.radiologyData?.visitId
                : "--"}
            </div>

            <div className="font-semibold text-md text-gray-500">
              Dept Name:
            </div>
            <div className="font-normal text-md text-gray-800">
              {radiologyData?.radiologyData?.sku?.departmentInfo?.departmentName
                ? radiologyData?.radiologyData?.sku?.departmentInfo
                    ?.departmentName
                : "--"}
            </div>

            <div className="font-semibold text-md text-gray-500">Reg Date:</div>
            <div className="font-normal text-md text-gray-800">21/03/2023</div>

            <div className="font-semibold text-md text-gray-500">
              Referred By:
            </div>
            <div className="font-normal text-md text-gray-800">
              {radiologyData?.radiologyData?.referredBy
                ? radiologyData?.radiologyData?.referredBy
                : "--"}
            </div>

            <div className="font-semibold text-md text-gray-500">
              Rate Plan:
            </div>
            <div className="font-normal text-md text-gray-800">
              {radiologyData?.radiologyData?.ratePlan
                ? radiologyData?.radiologyData?.ratePlan
                : "--"}
            </div>

            <div className="font-semibold text-md text-gray-500">Doctor:</div>
            <div className="font-normal text-md text-gray-800">
              {radiologyData?.radiologyData?.doctor
                ? radiologyData?.radiologyData?.doctor
                : "--"}
            </div>

            <div className="font-semibold text-md text-gray-500">
              Home Collection:
            </div>
            <div className="font-normal text-md text-gray-800">
              {radiologyData?.radiologyData?.sku?.isHomeCollection
                ? "Yes"
                : "No"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerInfo;
