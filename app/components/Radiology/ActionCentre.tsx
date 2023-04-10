//@ts-nocheck
import React, { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import iamService from "../../services/iam.service";
import ratecardService from "../../services/ratecards.service";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import { ahllServiceTypes } from "../../models/MedexOrder";
import moment from "moment";
import radiologyService from "../../services/radiology.service";
import { useAppSelector } from "../../redux/hooks";
import router from "next/router";
import { toast } from "react-toastify";
import { MedexDiagnosisStatus } from "../../models/MedexOrder";


function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

function ActionCentre({
  radiologyData,
  apiBody,
  setApiBody, 
  changeStatus,
  isComplete,
  setIsComplete,
  isValidated,
  setIsValidated,
  uploadedDocuments,
  uploadedImage,
}: any) {
  console.log(radiologyData, "datin test info");
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getConsultationRateCards = async (searchText: any) => {
    console.log("searchTextsearchText", searchText);
    const getRateCards = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.CONSULTATION_RATE_CARDS
    );

    let passingRateCards: any;
    getRateCards?.preferenceInfo?.rateCards?.map((id: any) => {
      passingRateCards = id?.doctorRateCardId
        ? passingRateCards?.length
          ? passingRateCards + "," + id?.doctorRateCardId
          : id?.doctorRateCardId
        : passingRateCards?.length
        ? passingRateCards + "," + id?.rateCardId
        : id?.rateCardId;
    });

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      searchText,
      ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION
    );

    console.log(doctorFromIam?.data?.ratecards, "doctorFromIam");
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };
  const doctorHandler = (items: any) => {
    let conductedBySchema = {
      conductedByName : items?.doctorName,
      conductedById : items?.doctorId,
      conductedAt : moment().unix(),
    };
    setApiBody((apiBody) => ({
      ...apiBody,
      conductedInfo: conductedBySchema,
    }));
    console.log("item9865787568", apiBody);
  };

  const postDiagnosisData = async () => {
    apiBody.facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    apiBody.reportDocuments = uploadedDocuments;
    apiBody.reportImages = uploadedImage
    console.log(apiBody, `apiBodypost11`);

    const postData = await radiologyService
      .updateDiagnosisItems(apiBody)
      .then((response: any) => {
        console.log("next response", response);
        toast.success(response?.data?.message);
        location.reload();
      })
      .catch((err) => {
        const message = `Error Updating`;
        console.log(message, err);
        toast.error(message);
      });

    console.log(apiBody, `apiBodypost`);
    console.log(postData, `postDatapostData`);
  };

 

  const routeToReports = (diagnosisId: any) => {
    router.query.diagnosisId = diagnosisId;
    router.push(`./reports?diagnosisId=${diagnosisId}`);
  };
  const routeToTests = (diagnosisId: any) => {
    router.query.diagnosisId = diagnosisId;
    router.push(`./radiology?diagnosisId=${diagnosisId}`);
  };

  const reportStatusHandler = (event) => {
    if (event.target.value === MedexDiagnosisStatus.COMPLETE  && event.target.checked === true) {
      setIsComplete(!isComplete);
      setIsValidated(!isValidated);
      changeStatus(MedexDiagnosisStatus.COMPLETE);
      // apiBody.status = "Completed"
      // setApiBody(apiBody)}
    }
    else 
    if (event.target.value === MedexDiagnosisStatus.COMPLETE && apiBody?.status === MedexDiagnosisStatus.COMPLETE && event.target.checked === false) {
    changeStatus(MedexDiagnosisStatus.VALIDATED);

      // apiBody.status = "Completed"
      // setApiBody(apiBody)
    }
    
    
    else if (event.target.value === MedexDiagnosisStatus.VALIDATED) {
      changeStatus(MedexDiagnosisStatus.VALIDATED);
      setIsValidated(!isValidated);
      // apiBody.status = "Validated"
      // setApiBody(apiBody)
    }

    // showStatus()
  };

  return (
    <div>
      <div>
        
          <div className="flex px-4 mb-4">
            <p className="mt-2 ">Set Conducting Doctor As </p>
            <div>
              <div className=" col-span-3 w-full ml-4  items-center flex justify-between sm:grid-cols-3">
                {console.log("Apidddd", apiBody)}
                <Combobox
                  className=" w-80 "
                  as="div"
                  defaultValue={apiBody?.conductedInfo?.conductedByName}
                  value={apiBody?.conductedInfo?.conductedByName}
                  onChange={(item) => doctorHandler(item)}
                >
                  <div className="w-100 relative sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                    <Combobox.Input
                      placeholder="Search by doctor or speciality..."
                      className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                      onChange={(e) => {
                        getConsultationRateCards(e.target.value);
                      }}
                      autoComplete="off"
                    />

                    <ul>
                      {getDocsFromSearch?.length > 0
                        ? getDocsFromSearch && (
                            <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                              {getDocsFromSearch?.map((items: any, idx) =>
                                items?.doctorTariffs?.map((item: any) => (
                                  <Combobox.Option
                                    key={idx}
                                    value={item}
                                    className={({ active }) =>
                                      classNames(
                                        "relative  cursor-default select-none py-2 pl-3 pr-9",
                                        active
                                          ? "bg-indigo-600 text-white"
                                          : "text-gray-900"
                                      )
                                    }
                                  >
                                    {({ active, selected }) => (
                                      <>
                                        <li>
                                          <div className="flex  overflow-y-auto ">
                                            <span
                                              className={classNames(
                                                "truncate",
                                                selected && "font-semibold"
                                              )}
                                            >
                                              <div className="text-sm">
                                                {item?.doctorName} -{" "}
                                                {item?.speciality
                                                  ? item?.speciality
                                                  : item?.specialityInfo
                                                      ?.specialityName}
                                              </div>
                                            </span>
                                          </div>
                                        </li>
                                        {selected && (
                                          <span
                                            className={classNames(
                                              "absolute inset-y-0 right-0 flex items-center pr-4",
                                              active
                                                ? "text-white"
                                                : "text-indigo-600"
                                            )}
                                          >
                                            <CheckIcon
                                              className="h-5 w-5"
                                              aria-hidden="true"
                                            />
                                            {item?.doctorName}
                                          </span>
                                        )}
                                      </>
                                    )}
                                  </Combobox.Option>
                                ))
                              )}
                            </Combobox.Options>
                          )
                        : null}
                    </ul>
                  </div>
                </Combobox>
              </div>
            </div>
          </div>

         

        <div className="flex justify-between mt-2">
          <div className="flex mb-4 ">
            <div className="px-4">
              <button
                onClick={postDiagnosisData}
                className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded"
              >
                Save
              </button>
              <button className="bg-transparent ml-4 hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded">
                Save & Print
              </button>
            </div>
            {/* <p className="mt-2">|</p> */}

            <div
              className="mt-2 flex ml-2"
              onClick={() => routeToReports(radiologyData?.diagnosisId)}
            >
              <a className="text-blue-500 cursor-pointer ">Manage Reports</a>
            </div>

            <p className=" mt-2 px-3">|</p>

            <div
              className="mt-2 flex "
              onClick={() => routeToTests(radiologyData?.diagnosisId)}
            >
              <a className="text-blue-500 cursor-pointer ">
                Report Details
              </a>
            </div>
          </div>
          <div>
            <div>
              <input
                type="checkbox"
                className="mr-1"
                value={MedexDiagnosisStatus.COMPLETE}
                defaultChecked={isComplete}
                checked={isComplete}
                onClick={(e: any) => reportStatusHandler(e)}
              />
              <label> Complete</label>
            </div>
            <div>
              <input
                type="checkbox"
                className="mr-1"
                value={MedexDiagnosisStatus.Validate}
                disabled={isComplete}
                defaultChecked={isValidated}
                checked={isValidated}
                onClick={(e: any) => reportStatusHandler(e)}
              />
              <label> Validate</label>
            </div>
          </div>
          <div className="mr-6 mb-4">
            <select
              name=""
              id=""
              className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
            >
              <option value="" hidden>
                Select
              </option>
              <option value="">1</option>
              <option value="">2</option>
              <option value="">3</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ActionCentre;
