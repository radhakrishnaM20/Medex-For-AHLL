//@ts-noCheck
import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import iamService from "../../services/iam.service";
import { useRouter } from "next/router";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import SelectVisit from "./SelectVisit";
import VisitDetails from "./VisitDetails";
import { XCircle } from "heroicons-react";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";

const ConsultationForm = ({
  open,
  setOpen,
  ApiData,
  consultationData,
  onItemSelected,
}: any) => {
  const router = useRouter();
  const disableModule = () => { };
  const [filterData, setFilterData] = useState([]);
  const [placeholderData, setPlaceholderData] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [doctorsList, setDoctorsList] = useState([]);
  const [tempPlan, setTempPlan] = useState([]);
  const [selectPlan, setSelectPlan] = useState([]);
  const [planName, setPlanName] = useState("");
  const [specialityName, setSpecialityName] = useState("");
  const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);
  const [getVisitType, setGetVisitType] = useState("");
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState("");
  const [rateCardIds, setRateCardIds] = useState();
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [openVisit, setOpenVisit] = useState(false);
  const [visitData, setVisitData] = useState({});
  const [apiSchemaData, setApiSchemaData] = useState({})
  const [tableItemData, setTableItemData] = useState([])
  const [serviceType, setServiceType] = useState(consultationData?.sku?.serviceType)
  const [storeActiveDoctorTariffPlan, setStoreActiveDoctorTariffPlan] =
    useState([]);
  const [query, setQuery] = useState("");

  const getDate = (unix: any) => {
    return (
      new Date(unix).getFullYear() +
      "-" +
      new Date(unix).getMonth() +
      "-" +
      new Date(unix).getDate()
    );
  };

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  const getConsultationRateCards = async () => {
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS);

      let passingRateCards;
      scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map(
        (id: any) => {
          passingRateCards = id?.doctorRateCardId
            ? passingRateCards?.length
              ? passingRateCards + "," + id?.doctorRateCardId
              : id?.doctorRateCardId
            : passingRateCards?.length
              ? passingRateCards + "," + id?.rateCardId
              : id?.rateCardId;
        }
      );

      const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
        passingRateCards,
        "",
        consultationData?.sku ? consultationData?.sku?.serviceType : consultationData?.itemInfo?.serviceType
      );
      setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
      setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);
      setRateCardIds(passingRateCards);
    }
  };

  useEffect(() => {
    setSelectedDoctorDetails("")
    getConsultationRateCards();
  }, [open, getScopes?.length]);

  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setSelectedDoctor(e.target.value);
    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIds,
      e.target.value,
      consultationData?.sku ? consultationData?.sku?.serviceType : consultationData?.itemInfo?.serviceType

    );
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);

    {
      /*
  
    const usingFuse = new Fuse(tempDoctorList, {
      keys: ["doctorName"],
      includeScore: false,
    });
    let result: any = usingFuse
      .search(e.target.value)
      .map((Search) => Search?.item);
    if (result?.length) {
      setActiveDoctorTariffPlan(result);
    } else {
      setActiveDoctorTariffPlan(storeActiveDoctorTariffPlan);
    }
  */
    }
  };

  const close = () => {

    setOpen(false);
  };

  const addDoctorDetails = (item: any) => {
    allDocsFromConsultation?.map((doc: any) => {
      doc?.doctorTariffs?.map((docId: any) => {
        if (docId?.doctorId === item?.doctorId) {
          item.rateCardId = doc?.doctorRateCardId;
          item.rateCardName = doc?.doctorRateCardName;
          item.skuType = docId?.speciality ? docId?.speciality : docId?.specialityInfo?.specialityName;
        }
      });
    });

    setSpecialityName(item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName);
    setSelectedDoctorDetails(item);
    checkVisitType(item);
  };

  const checkVisitType = async (selectedDoc) => {
    const visitData = await ordersService.getVisitType(
      ApiData?.customerInfo?.appUserDisplayId,
      ApiData?.clientId,
      selectedDoc?.doctorId,
      selectedDoc?.numberOfReviewDays,
      selectedDoc?.numberOfReviewsAllowed
    );
    setVisitData(visitData?.data?.visitData);
  };

  return (
    <div>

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

            <div className="flex items-end sm:items-center justify-center min-h-screen  p-4 text-center sm:p-0">

              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >

                <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5   pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-3xl sm:w-full sm:p-6">
                  <label>{consultationData?.sku?.serviceType}</label>
                  <div className="flex justify-end cursor-pointer  ">
                    <XCircle onClick={close} />
                  </div>
                  <div className="flex  ">
                    <div>
                      <label htmlFor="">
                        Select Speciality with Doctor name
                      </label>
                      <Combobox
                        className=" w-96 "
                        as="div"
                        value={
                          selectedDoctorDetails
                            ? `${selectedDoctorDetails?.doctorName} -${selectedDoctorDetails?.speciality ? selectedDoctorDetails?.speciality : selectedDoctorDetails?.specialityInfo?.specialityName}`
                            : ""
                        }
                        onChange={(item: any) => {
                          addDoctorDetails(item);
                        }}
                      >
                        <div className="w-100 relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                          <Combobox.Input
                            placeholder="Select items..."
                            className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                            onChange={(e) => {
                              setQuery(e.target.value);
                              //setChangePlaceholder(placeholderData)
                              filterDoctor(e);
                            }}
                            defaultValue={selectedDoctorDetails?.doctorName}
                          />
                          <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                            <svg
                              className="ml-2 w-4 h-4"
                              aria-hidden="true"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                              ></path>
                            </svg>
                          </Combobox.Button>
                          <ul>

                            {getDocsFromSearch ? (
                              <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                {getDocsFromSearch?.map((items: any, idx) =>(
                                  <div key={idx}>
                                    {
                                      items?.doctorTariffs?.map((item) => (
                                        items?.doctorTariffs?.length ?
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
                                                        {item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName}
                                                        {/* <p className="text-xs">
                                                    {item?.skuCode}
                                                  </p> */}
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
                                                  </span>
                                                )}
                                              </>
                                            )}
                                          </Combobox.Option> :
                                          <div className="font-bold flex justify-center text-lg mt-4 text-gray-500">
                                            No Doctors Available
                                          </div>
                                      ))
                                    }
                                  </div>
                                )
                                  
                                )}
                              </Combobox.Options>
                            ) : ""}
                          </ul>
                        </div>
                      </Combobox>
                    </div>
                  </div>

                  {selectedDoctorDetails?.doctorId ?
                    <VisitDetails
                      open={openVisit}
                      setOpen={setOpenVisit}
                      visitData={visitData}
                      selectedDoctorDetails={selectedDoctorDetails}
                      setSelectedDoctorDetails={setSelectedDoctorDetails}
                      setOpen={setOpen}
                      consultationData={consultationData}
                      setApiSchemaData={setApiSchemaData}
                      tableItemData={tableItemData}
                      setTableItemData={setTableItemData}
                      apiSchemaData={apiSchemaData}
                      packageItemSelection={onItemSelected}
                    /> :
                    <div className="flex justify-center mt-36">
                      Please Select Doctor
                    </div>
                  }
                  {/* {visitData?.visitType === ConsultationVisitType.NewVisit ? (
                    "New Visit"
                  ) : (
                    <div>
                      <button
                        onClick={() => setOpenVisit(true)}
                        class="mt-3 w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                      >
                        Select Visit
                      </button>
                      <div>
                        {selectedDoctorDetails?.typeOfVisit}{" "}
                        {selectedDoctorDetails?.visitCharge}
                      </div>
                    </div>
                  )} */}

                  {/* <div>
                    <div className="mt-3">
                      <label htmlFor="">Select Visit Type</label>
                    </div>
                    <div>
                      <select
                        onChange={(e) => setGetVisitType(e.target.value)}
                        name=""
                        id=""
                        className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                      >
                        <option value="" hidden>
                          Select One
                        </option>
                        <option value="newvisit">
                          New Visit - ₹{selectedDoctorDetails?.newVisitTariff}{" "}
                        </option>
                        <option value="reviewvisit">
                          Review visit - ₹
                          {selectedDoctorDetails?.reviewVisitTariff}
                        </option>
                      </select>
                    </div>
                  </div> */}

                  {/* <div className="mt-5 sm:mt-6">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                      onClick={close}
                    >
                      Close
                    </button>
                  </div> */}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <SelectVisit
        open={openVisit}
        setOpen={setOpenVisit}
        visitData={visitData}
        selectedDoctorDetails={selectedDoctorDetails}
        setSelectedDoctorDetails={setSelectedDoctorDetails}
      />
    </div>
  );
};
export default ConsultationForm;
