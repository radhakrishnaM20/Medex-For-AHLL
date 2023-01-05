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

const SelectedDoctotVisitDetailPopUp = ({
  open,
  setOpen,
  selectedDoctorDetails,
  setSelectedDoctorDetails,
  ApiData,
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
  const [rateCardIds, setRateCardIds] = useState();
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [openVisit, setOpenVisit] = useState(false);
  const [visitData, setVisitData] = useState({});
  const [serviceType, setServiceType] = useState(
    consultationData?.sku?.serviceType
  );
  const [storeActiveDoctorTariffPlan, setStoreActiveDoctorTariffPlan] =
    useState([]);
  const [query, setQuery] = useState("");

  console.log(selectedDoctorDetails, "selectedDoctorDetails");

  console.log(
    consultationData?.sku?.serviceType,
    `consultationData?.sku?.serviceType`
  );
  const getConsultationRateCards = async () => {
    const getRateCards = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.CONSULTATION_RATE_CARDS
    );
    console.log(
      getRateCards?.preferenceInfo?.rateCards,
      "rate card info for consultation"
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
      "",
      consultationData?.sku
        ? consultationData?.sku?.serviceType
        : consultationData?.itemInfo?.serviceType
    );
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
    setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);

    console.log(consultationData, "passing ratecards");
    setRateCardIds(passingRateCards);
  };
  // useEffect(() => {
  //   getPlanDetails();
  // }, [open]);

  //   useEffect(() => {
  //     setSelectedDoctorDetails("")
  //     getConsultationRateCards();
  //   }, [open]);

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setSelectedDoctor(e.target.value);
    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIds,
      e.target.value,
      consultationData?.sku
        ? consultationData?.sku?.serviceType
        : consultationData?.itemInfo?.serviceType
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

  console.log( consultationData, "adoc from iam");

  const close = () => {
    setOpen(false);
  };

  const addDoctorDetails = (item: any) => {
    allDocsFromConsultation?.map((doc: any) => {
      doc?.doctorTariffs?.map((docId: any) => {
        if (docId?.doctorId === item?.doctorId) {
          item.rateCardId = doc?.doctorRateCardId;
          item.rateCardName = doc?.doctorRateCardName;
          item.skuType = docId?.speciality
            ? docId?.speciality
            : docId?.specialityInfo?.specialityName;
          console.log(doc, "getting doc details");
        }
      });
    });

    setSpecialityName(
      item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName
    );
    setSelectedDoctorDetails(item);
  };

  //   useEffect(()=>{
  //     checkVisitType()
  //   },[open])

  const checkVisitType = async () => {
    console.log(selectedDoctorDetails, "selected doc in getting ivist");
    const visitData = await ordersService.getVisitType(
      ApiData?.customerInfo?.appUserId,
      ApiData?.clientId,
      selectedDoctorDetails?.doctorId,
      selectedDoctorDetails?.numberOfReviewDays,
      selectedDoctorDetails?.numberOfReviewsAllowed
    );
    setVisitData(visitData?.data?.visitData);

    console.log(visitData, "visit type data");
  };
  console.log(selectedDoctorDetails, "sdf selectedDoctorDetails sdfsdfsfdfs");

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
                  <label>{consultationData?.sku?.doctorName}</label>
                  {console.log(consultationData?.sku?.doctorName, "consultationData?.sku?.serviceType")}
                  <div className="flex justify-end cursor-pointer  ">
                    <XCircle onClick={close} />
                  </div>
                  <div className="flex">
                    <div className="pl-20 text-lg">
                      <label htmlFor="">
                        Select Visit Details
                      </label>
                      {console.log(
                        selectedDoctorDetails,
                        "sdfjslkdjflsjfdojsodj"
                      )}
                      <VisitDetails
                        open={openVisit}
                        //setOpen={setOpenVisit}
                        visitData={visitData}
                        selectedDoctorDetails={selectedDoctorDetails}
                        setSelectedDoctorDetails={setSelectedDoctorDetails}
                        setOpen={setOpen}
                        consultationData={consultationData}
                        onItemSelected={onItemSelected}
                      />
                    </div>
                  </div>

                  {console.log(visitData, "visit data getting")}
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
export default SelectedDoctotVisitDetailPopUp;
