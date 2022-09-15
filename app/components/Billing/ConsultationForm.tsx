//@ts-noCheck
import { Dialog, Transition } from "@headlessui/react";
import { ExclamationIcon } from "@heroicons/react/outline";
import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import Fuse from "fuse.js";
import doctorTariffPlanServices from "../../services/doctorTariffPlan.service";
import { el } from "date-fns/locale";
import Search from "antd/lib/transfer/search";

const ConsultationForm = ({
  open,
  setOpen,
  consultationData,
  onItemSelected,
}: any) => {
  const router = useRouter();
  const disableModule = () => {};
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
  const [storeActiveDoctorTariffPlan, setStoreActiveDoctorTariffPlan] =
  

    useState([]);
    const [query, setQuery] = useState('')
    

  const getDate = (unix: any) => {
    return (
      new Date(unix).getFullYear() +
      "-" +
      new Date(unix).getMonth() +
      "-" +
      new Date(unix).getDate()
    );
  };
  
  const getPlanDetails = async () => {
    const getData: any =
      await doctorTariffPlanServices.getAllDoctorTariffPlan();
    const getAcitveTariffPlan =
      await doctorTariffPlanServices.getActiveDoctorTariffPlan();
    setSelectPlan(getData?.data?.getPlans);
    setTempPlan(getData?.data?.getPlans);
    console.log(
      getAcitveTariffPlan?.data?.getActiveDoctorTariffPlan?.[0],
      "doctor plans"
    );

    let activePlanDoctors =
      getAcitveTariffPlan?.data?.getActiveDoctorTariffPlan?.[0]?.doctorInfo?.map(
        (doc: any) => {
          (doc.planId =
            getAcitveTariffPlan?.data?.getActiveDoctorTariffPlan?.[0]?.doctorTariffPlanId),
            (doc.planName =
              getAcitveTariffPlan?.data?.getActiveDoctorTariffPlan?.[0]?.doctorTariffPlanName);
          return doc;
        }
      );
    console.log(activePlanDoctors, "activePlanDoctors");
    setActiveDoctorTariffPlan(activePlanDoctors);
    setStoreActiveDoctorTariffPlan(activePlanDoctors);
  };

  useEffect(() => {
    getPlanDetails();
  }, [open]);

  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }

  const filterDoctor = (e: any) => {
    e.preventDefault();
    setSelectedDoctor(e.target.value);
    let tempDoctorList = activeDoctorTariffPlan;
    const usingFuse = new Fuse(tempDoctorList, {
      keys: ["doctorInfo.doctorName"],
      includeScore: false,
    });
    console.log(tempDoctorList, "using fuse in doc");
    let result: any = usingFuse
      .search(e.target.value)
      .map((Search) => Search?.item);
    console.log(result, "result for doctor fuse");
    if (result?.length) {
      setActiveDoctorTariffPlan(result);
    } else {
      setActiveDoctorTariffPlan(storeActiveDoctorTariffPlan);
    }
  };

  const filterPlan = (e: any) => {
    console.log(e.target.value, "value of onchange");
    setPlanName(e.target.value);
    let tempPlanData = tempPlan;
    const usingFuse = new Fuse(tempPlanData, {
      keys: ["doctorTariffPlanName"],
      includeScore: false,
    });

    let result: any = usingFuse
      .search(e.target.value)
      .map((search) => search?.item);
    console.log(result, "result from fruse");
    setSelectPlan(result?.length ? result : tempPlan);
  };

  const getDoctorsFromPlan = (planData: any) => {
    console.log(planData, "plan data");
    setPlanName(planData?.doctorTariffPlanName);
    let doctorsListData = planData?.doctorInfo;
    doctorsListData?.map((doc: any) => {
      (doc.planId = planData?.doctorTariffPlanId),
        (doc.planName = planData?.doctorTariffPlanName);
    });
    console.log(doctorsList, "docotr list");
    setDoctorsList(doctorsListData);
  };

  const addAsItem = () => {
    if (selectedDoctorDetails?.doctorInfo) {
      let tempItem: any = { ...selectedDoctorDetails };
      tempItem.typeOfVisit = getVisitType;
      if (getVisitType === "reviewvisit") {
        tempItem.visitCharge = tempItem?.reviewVisitTariff;
      } else {
        tempItem.visitCharge = tempItem?.newVisitTariff;
      }
      onItemSelected(tempItem);
    }
    setOpen(false);
  };
  const addDoctorDetails = (item: any) => {
   // setPlaceholderData(`${item?.doctorInfo?.doctorName} - ${item?.specialityInfo?.specialityName}`)
    setSpecialityName(item?.specialityInfo?.specialityName);
    setSelectedDoctorDetails(item);
  };
  console.log(selectedDoctorDetails?.doctorInfo?.doctorName, "consultation data in form");
  console.log(getVisitType, selectedDoctorDetails, "consultation details");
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
              <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-xl sm:w-full sm:p-6">
                {/* <div>
                  <div>
                    <label>Select Plan</label>
                  </div>
                  <div className="w-full">
                    <Combobox
                      as="div"
                      value={selectPlan}
                      onChange={(planData: any) => {
                        getDoctorsFromPlan(planData);
                      }}
                    >
                      <div className="relative mt-1 sm:col-span-1 w-full  focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm  sm:text-sm border-gray-300 rounded-md ">
                        <Combobox.Input
                          placeholder="Search Item......"
                          className=" w-full  rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                          displayValue={(plan: any) => plan?.name}
                          onChange={(e) => {
                            filterPlan(e);
                          }}
                        />
                        <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none"></Combobox.Button>
                        <ul>
                          {selectPlan && (
                            <Combobox.Options className="w-full absolute z-10 mt-1 max-h-60  overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                              {selectPlan.map((item: any, idx) => (
                                <Combobox.Option
                                  key={idx}
                                  value={item}
                                  className={({ active }) =>
                                    classNames(
                                      "relative cursor-default select-none py-2 pl-3 pr-9",
                                      active
                                        ? "bg-indigo-600 text-white"
                                        : "text-gray-900"
                                    )
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="">
                                              <div className="text-md">
                                                {item?.doctorTariffPlanName}
                                              </div>
                                              <div className="flex justify-between">
                                                <div className="flex">
                                                  <div className="text-sm">
                                                    Start Date
                                                  </div>
                                                  <div className="ml-4">
                                                    {getDate(
                                                      item?.effectiveDateFrom
                                                    )}
                                                  </div>
                                                </div>
                                                <div className="flex ml-20">
                                                  <div className="text-sm">
                                                    End Date
                                                  </div>
                                                  <div className="ml-4">
                                                    {getDate(
                                                      item?.effectiveDateTo
                                                    )}
                                                  </div>
                                                </div>
                                              </div>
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
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          )}
                        </ul>
                      </div>
                    </Combobox>
                  </div>
                </div> */}
                <div className="flex mt-3 ">
                  <div>
                    <label htmlFor="">Select Speciality with Doctor name</label>
                    <Combobox className=" w-96"
                      as="div" 
                      value={selectedDoctorDetails? `${selectedDoctorDetails?.doctorInfo?.doctorName} -${selectedDoctorDetails?.specialityInfo?.specialityName}`:""}
                      onChange={(item: any) => {
                        addDoctorDetails(item);
                      }}
                    >
                      <div className="w-100 relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md"> 
                        <Combobox.Input
                          placeholder= "Select items..."
                          className="w-96 rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 " //sm:text-sm
                          onChange={(e) => {
                            setQuery(e.target.value)
                            //setChangePlaceholder(placeholderData)
                            filterDoctor(e);
                          }}
                          defaultValue={selectedDoctorDetails?.doctorInfo?.doctorName}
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
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2"
                              d="M19 9l-7 7-7-7"
                            ></path>
                          </svg>
                        </Combobox.Button>
                        <ul>
                          {activeDoctorTariffPlan && (
                            <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                              {activeDoctorTariffPlan?.map((item: any, idx) => (
                                <Combobox.Option
                                  key={idx}
                                  value={item}
                                  className={({ active }) =>
                                    classNames(
                                      "relative cursor-default select-none py-2 pl-3 pr-9",
                                      active
                                        ? "bg-indigo-600 text-white"
                                        : "text-gray-900"
                                    )
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm">
                                              {item?.doctorInfo?.doctorName} - {item?.specialityInfo?.specialityName}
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
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          )}
                        </ul>
                      </div>
                    </Combobox>
                   
                  </div>
                  {/* <div className="ml-4">
                    <label htmlFor="">Doctor Speciality</label>
                    <input
                      type="text"
                      value={specialityName}
                      disabled={true}
                      className="border w-64 rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div> */}
                </div>
                <div>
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
                </div>
                {/* <div className="flex mt-3">
                  <div>
                    <label htmlFor="">Select Consult Date</label>
                    <input
                      type="date"
                      className="border w-64 rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                  <div className="ml-3">
                    <label htmlFor="">Select Consult Time</label>
                    <input
                      type="time"
                      className="border w-64 rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                    />
                  </div>
                </div> */}

                <div className="mt-5 sm:mt-6">
                  <button
                    type="button"
                    className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                    onClick={addAsItem}
                  >
                    OK
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
export default ConsultationForm;
