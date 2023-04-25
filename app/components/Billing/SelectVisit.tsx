//@ts-noCheck
import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import iamService from "../../services/iam.service";
import { useRouter } from "next/router";
import { CheckCircleIcon } from "@heroicons/react/solid";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import { useAppSelector } from "../../redux/hooks";

const SelectVisit = ({
  open,
  setOpen,
  visitData,
  selectedDoctorDetails,
  setSelectedDoctorDetails,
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
  const [rateCardIds, setRateCardIds] = useState();
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [storeActiveDoctorTariffPlan, setStoreActiveDoctorTariffPlan] =
    useState([]);
  const [query, setQuery] = useState("");
  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  // const getDate = (unix: any) => {
  //   return (
  //     new Date(unix).getFullYear() +
  //     "-" +
  //     new Date(unix).getMonth() +
  //     "-" +
  //     new Date(unix).getDate()
  //   );
  // };

  console.log(selectedDoctorDetails, "in select form data");

  const getDate = (unix: any) => {
    const currentDate = new Date(unix);
    let currentDate1 = ("0" + currentDate.getDate()).slice(-2);
    let currentMonth = ("0" + (currentDate.getMonth() + 1)).slice(-2);
    let tempDate = `${currentDate.getFullYear()}-${currentMonth}-${currentDate1}`;
    return tempDate;
  };

  const getConsultationRateCards = async () => {
    
    let passingRateCards;
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS);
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
    }

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      ""
    );
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
    setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);

    console.log(passingRateCards, "passing ratecards");
    setRateCardIds(passingRateCards);
  };
  // useEffect(() => {
  //   getPlanDetails();
  // }, [open]);

  useEffect(() => {
    getConsultationRateCards();
  }, [open,getScopes?.length]);

  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setSelectedDoctor(e.target.value);
    let tempDoctorList = activeDoctorTariffPlan;
    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIds,
      e.target.value
    );
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
    console.log(doctorFromIam?.data?.ratecards, "doc from iam");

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

  console.log(getDocsFromSearch, "adoc from iam");

  const addAsItem = () => {
    if (selectedDoctorDetails?.doctorId) {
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
    allDocsFromConsultation?.map((doc: any) => {
      doc?.doctorTariffs?.map((docId: any) => {
        if (docId?.doctorId === item?.doctorId) {
          item.rateCardId = doc?.doctorRateCardId;
          item.rateCardName = doc?.doctorRateCardName;
          item.skuType = docId?.speciality;
          console.log(doc, "getting doc details");
        }
      });
    });
    setSpecialityName(item?.speciality);
    setSelectedDoctorDetails(item);
  };

  const selectReview = () => {
    let tempItem: any = { ...selectedDoctorDetails };
    tempItem.typeOfVisit = "reviewVisit";
    tempItem.visitCharge = tempItem?.reviewVisitTariff;
    setSelectedDoctorDetails(tempItem);
    setOpen(false);
  };

  const selectNew = () => {
    let tempItem: any = { ...selectedDoctorDetails };
    tempItem.typeOfVisit = "newVisit";
    tempItem.visitCharge = tempItem?.newVisitTariff;
    setSelectedDoctorDetails(tempItem);
    setOpen(false);
  };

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
                <div>
                  <div>Reviews Used</div>
                  {visitData?.visitDetails?.map((visits: any) => (

                    <div className="flex mt-3">
                      <CheckCircleIcon className="h-6 fill-lime-600" />

                      <div className="ml-3">Review used on <span className="font-bold">{visits?.displayDate}</span></div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 ">
                  <div className="flex ml-9">
                    <p className="text-slate-600">Reviews left</p>
                    <p className="font-bold ml-3">{visitData.reviewsLeft}</p>
                  </div>
                  <div className="flex ml-9">
                    <p className="text-slate-600">Review Tariff</p>
                    <span className="font-bold ml-2">
                      {selectedDoctorDetails?.reviewVisitTariff}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => selectReview()}
                    class="bg-blue-500 w-40 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
                  >
                    Review visit
                  </button>
                </div>
                <div>
                  <div>New Visit</div>
                  <div class="flex flex-col">
                    <div class="overflow-x-auto sm:-mx-6 lg:-mx-8">
                      <div class="py-2 inline-block min-w-full sm:px-6 lg:px-8">
                        <div class="overflow-hidden">
                          <table class="min-w-full">
                            <thead class="border-b">
                              <tr>
                                <th
                                  scope="col"
                                  class="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                                >
                                  Review Days
                                </th>
                                <th
                                  scope="col"
                                  class="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                                >
                                  {" "}
                                  Reviews Allowed
                                </th>
                                <th
                                  scope="col"
                                  class="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                                >
                                  New Visit Tariff
                                </th>
                                <th
                                  scope="col"
                                  class="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                                >
                                  Review Visit Tariff
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr class="border-b">
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                  {selectedDoctorDetails?.numberOfReviewDays}
                                </td>
                                <td class="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                  {
                                    selectedDoctorDetails?.numberOfReviewsAllowed
                                  }
                                </td>
                                <td class="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                  {selectedDoctorDetails?.newVisitTariff}
                                </td>
                                <td class="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                  {selectedDoctorDetails?.reviewVisitTariff}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end ">
                  <button
                    onClick={() => selectNew()}
                    class="bg-blue-500    w-40 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
                  >
                    New Visit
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
export default SelectVisit;
