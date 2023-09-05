import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { Combobox } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import ratecardService from "../../services/ratecards.service";
import { ahllServiceTypes } from "../../models/MedexOrder";
import moment from "moment";
import { RadiologyStatus } from "../../models/MedexOrder";

const TechnicianNotes = ({
  open,
  setOpen,
  setRejectReason,
  notes,
  updateRadiologyData,
  revertSignOffUpdate,
  amendment,
  addendum,
  apiBody,
  setApiBody,
  radiologyData
}: any) => {
  const [reason, setReason] = useState("");
  const [logo, setLogo] = useState("");
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [conductingDoctor, setConductingDoctor] = useState<any>();
  const getRejectReasonData = (e: any) => {
    setRejectReason(e.target.value);
    setReason(e.target.value);
  };
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }
  

  const doctorHandler = (items: any) => {
    let conductingDoctorInfo = {
      conductedByName: items?.doctorName,
      conductedById: items?.doctorId,
      conductedAt: moment().unix(),
    };
    setConductingDoctor(conductingDoctorInfo);
console.log(conductingDoctorInfo,"conductingDoctorInfo")
   
      apiBody.conductingDoctorInfo = conductingDoctorInfo
  
  };

  let getScopes: any = [];

  const getConsultationRateCards = async (searchText: any) => {
    let passingRateCards: any;

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType ===
          PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS
      );
      console.log(scopesFromPreference,"scopesFromPreference")
      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map((id: any) => {
        passingRateCards = id?.doctorRateCardId
          ? passingRateCards?.length
            ? passingRateCards + "," + id?.doctorRateCardId
            : id?.doctorRateCardId
          : passingRateCards?.length
          ? passingRateCards + "," + id?.rateCardId
          : id?.rateCardId;
       
      });
    }

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
    "medex_consultation_ratecard|1b3c05cd-fa13-48a9-ad13-22ff52368689,medex_consultation_ratecard|0e459fb1-c933-496e-84c7-2ba713770b42",
      searchText,
      ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION
    );
console.log(doctorFromIam?.data?.ratecards,"doctors")
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };


  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }

    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setOpen}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-white rounded-lg  pt-5 pb-4 text-center overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-xl sm:w-full sm:p-6">
                <div>Updating the Status!</div>

{radiologyData?.status === RadiologyStatus.REPORT_DRAFTED ? 
  <div className="pt-4 pb-2 m-4">


<div className="flex px-4 mb-4">
<p className=" ">Conducting Doctor</p>
<div>
<div className=" col-span-3 w-full ml-4  items-center flex justify-between sm:grid-cols-3">

<Combobox
// disabled={radiologyData?.status === "cancelled" || radiologyData?.status === "Completed"}
className=" w-80 "
as="div"
defaultValue={conductingDoctor?.conductedByName ? conductingDoctor?.conductedByName :  apiBody?.conductingDoctorInfo?.conductedByName}
value={conductingDoctor?.conductedByName ? conductingDoctor?.conductedByName :  apiBody?.conductingDoctorInfo?.conductedByName}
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

<div>
  <textarea
    placeholder="Technician Notes(if any!)..."
    onChange={(e) => getRejectReasonData(e)}
    className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
  ></textarea>
</div>
</div>

:
null}

                <div className="flex justify-end">
                  <div className="mt-5 sm:mt-6 px-2">
                    <button
                      onClick={() => updateRadiologyData()}
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
export default TechnicianNotes;
