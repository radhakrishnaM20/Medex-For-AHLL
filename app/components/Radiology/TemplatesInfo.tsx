import React from "react";
import style from "../Billing/Billing.module.css";
import { dateNew } from "../Billing/ReUsableFunctions";
import { Fragment, useEffect, useState } from "react";
import TemplatesPreviewModal from "./TemplatesPreviewModal";
import { RadiologyStatus } from "../../models/MedexOrder";

function TemplatesInfo({ radiologyData, apiBody, setRadiologyData, setReversedReportNotes }: any) {
  console.log(
    radiologyData,
    apiBody,
    setRadiologyData,
    
    "radiologyData in customer info"
  );

  const [templateModal, setTemplateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [technicianNotes,setTechnicianNotes] = useState("");

  const editTemplatePreview = () => {
    setTemplateModal(true);
    setLoading(true);

    setLoading(false);
  };
  return (
    <div className="border-b border-gray-200 px-4 ">
      <div className="border-b border-gray-200 p-2">
        <div className=" px-2 flex justify-between">
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Test Name
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.testName}
              </dd>
            </div>

            <div className="px-2 sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Department
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.departmentInfo?.departmentName}
              </dd>
            </div>
          </div>
          <div>
            {/* {radiologyData} */}
            {console.log("apiBody?.reportNotes?.length",
            apiBody?.reportNotes 
            )}
            {(radiologyData?.status === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM) || (apiBody?.reportNotes?.length === 0 && radiologyData?.status === RadiologyStatus.PATIENT_ARRIVED) ? (
              <div className="px-24 sm:col-span-1">
                <button
                  className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  onClick={editTemplatePreview}
                >
                  Choose Template
                </button>
              </div>
            ) : (
              <div className="px-24 sm:col-span-1">
                <button
                  className="float inline-flex m-4 p-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md  bg-gray-400  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
                  onClick={editTemplatePreview}
                  disabled={true}
                >
                  Choose Template
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {radiologyData ? (
        <TemplatesPreviewModal
          open={templateModal}
          setOpen={setTemplateModal}
          loading={loading}
          radiologyData={radiologyData}
          setTechnicianNotes={setTechnicianNotes}
          technicianNotes={technicianNotes}
          apiBody={apiBody}
          setRadiologyData = {setRadiologyData}
        setReversedReportNotes = {setReversedReportNotes}
        ></TemplatesPreviewModal>
      ) : null}
    </div>
  );
}

export default TemplatesInfo;
