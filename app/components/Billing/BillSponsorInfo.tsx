import { IdentificationIcon, PaperClipIcon } from "@heroicons/react/outline";
import React, { useState } from "react";

const BillSponsorInfo = ({ sponsorInfo }: any) => {

  return (
    <div className="grid grid-cols-4 py-2 px-2 border-b bg-secondary-200">
      <div className="col-span-1 text-base font-semibold">Sponsor Details:</div>
      <div className="col-span-3 sm:gap-4 sm:items-start">
        <dl className="grid grid-cols-3 gap-x-4 gap-y-8 mb-0">
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500">Sponsor Name</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {sponsorInfo?.employerName}
            </dd>
          </div>
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500">
              Customer Identification Number
            </dt>
            <dd className="mt-1 text-sm flex gap-1 text-gray-900">
              {" "}
              <IdentificationIcon width={20} height={20} />
              {sponsorInfo?.employeeId}
            </dd>
          </div>
          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500">
              Supporting Documents
            </dt>
            {sponsorInfo?.documents?.length > 0 ? <dd className="mt-1 text-sm text-gray-900">
              {sponsorInfo?.documents?.map((doc: any) => (
                <ul key={doc?.name}
                  role="list"
                  className="border border-gray-200 rounded-md divide-y divide-gray-200"
                >
                  <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                    <div className="w-0 flex-1 flex items-center">
                      <PaperClipIcon
                        className="flex-shrink-0 h-5 w-5 text-gray-400"
                        aria-hidden="true"
                      />
                      <span className="ml-2 flex-1 w-0 truncate">
                        {doc?.name}
                      </span>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                      <a
                        href={doc?.url}
                        target="_blank"
                        className="font-medium text-primary-600 hover:text-primary-500"
                      >
                        Open
                      </a>
                    </div>
                  </li>
                </ul>
              ))}
            </dd> :
            <p className="mt-1 text-sm text-gray-900"> No Documents Available </p> }
            {/* <dd className="mt-1 text-sm text-gray-900">
              {sponsorInfo?.documents?.map((doc: any) => (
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
                      <span className="ml-2 flex-1 w-0 truncate">
                        {doc.name}
                      </span>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                      <a
                        href={doc.url}
                        target="_blank"
                        className="font-medium text-primary-600 hover:text-primary-500"
                      >
                        Open
                      </a>
                    </div>
                  </li>
                </ul>
              ))}
            </dd> */}
          </div>
        </dl>
      </div>
    </div>
  );
};

export default BillSponsorInfo;
