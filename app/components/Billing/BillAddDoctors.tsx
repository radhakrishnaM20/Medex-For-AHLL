import { useState, useEffect } from "react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import { debounceTime, filter, retry, Subject } from "rxjs";
import Fuse from "fuse.js";
import { useAppSelector } from "../../redux/hooks";
import { MedexOrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import VisitDetails from "./VisitDetails";
import SelectVisit from "./SelectVisit";
import ConsultationForm from "./ConsultationForm";
import SelectedDoctotVisitDetailPopUp from "./SelectedDoctorVisitDetailPopUp";
import AlertMesseages from "./AlertMesseages";
import { SortAscending } from "heroicons-react";

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

export class SearchItemFrom {
  static SKU = "sku";
  static RATE_CARD = "ratecard";
}

/**
 *
 *
 * searchFrom - SKUs, Rate Cards
 * rateCardId -
 *
 *
 * selectedSku
 * @param apiData
 * @param setApiSchemaData
 * @param tableItemData
 * @param setTableItemData
 * @constructor
 */

const BillAddDoctors = ({
  searchItemFrom,
  rateCardId,
  consultationData,
  onItemSelected,
  orderType,
  setOpen,
  open,
  ApiData,
  tableItemData,
  itemsFromRateCard,
  setItemsFromRateCard,
}: any) => {
  const [allRateCardForFilter, setAllRateCardForFilter] = useState([]);
  const [show, setShow] = useState(false);
  const [itemsOfAllRateCards, setItemsOfAllRateCards] = useState([]);
  const [selectedItem, setSelectedItem] = useState();
  const [viewAllItems, setViewAllItems] = useState<any[]>([]);
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState<any>();
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [rateCardIdsForDoctors, setRateCardIdsForDoctors] = useState();
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [query, setQuery] = useState("");
  const [specialityName, setSpecialityName] = useState("");
  const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);
  const [visitData, setVisitData] = useState({});
  const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [openVisit, setOpenVisit] = useState(false);

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  useEffect(() => {
    setSelectedDoctorDetails("");
    getConsultationRateCards();
  }, [getScopes?.length]);

  const getConsultationRateCards = async () => {
    let passingRateCards: any;
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS);
      console.log(scopesFromPreference, "app scopes from preference");
      console.log(
        scopesFromPreference?.[0]?.preferenceInfo?.rateCards,
        "rate card info for consultation"
      );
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
      passingRateCards,
      "",
      consultationData?.sku
        ? consultationData?.sku?.serviceType
        : consultationData?.itemInfo?.serviceType
    );
    setGetDocsFromSearch(doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
    setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);

    console.log(doctorFromIam, "doctorFromIam");
    setRateCardIdsForDoctors(passingRateCards);
  };
  //console.log(allDocsFromConsultation, "thesearealldocsfromconsultation")

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setSelectedDoctor(e.target.value);
    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam:any = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIdsForDoctors,
      e.target.value
    );

    const usingFuse = new Fuse(doctorFromIam, {
      keys: ["doctorTariffs.doctorName", "doctorTariffs.specialityInfo.specialityName"],
      includeMatches: true,
      shouldSort: true,
      includeScore: true,
      threshold: 0.6,
      location: 0,
      distance: 100,
      //  maxPatternLength: 32,
      minMatchCharLength: 4,
    });

    const result: any = usingFuse.search(`'${e}`).map((search) => search.item);

    setGetDocsFromSearch(result?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };
  console.log(getDocsFromSearch, "doctorFromIam");
  const addDoctorDetails = (item: any, getDocsFromSearch: any) => {

    let bookingAppointmentTwice = false

    tableItemData?.map((tableItem: any) => {
      console.log(tableItem.itemId, item?.doctorId, tableItem?.rateCardInfo?.rateCardId, item?.rateCardId, 'checking values of doc')
      if (tableItem.itemId === item?.doctorId && tableItem?.careProviderInfo?.specialityInfo?.specialityId === item?.specialityInfo?.specialityId) {
        bookingAppointmentTwice = true
      }
    })

    if (bookingAppointmentTwice) {
      setQuery('')
      setAlertMessage('cannot book same appointment twice with same doctor')
      setAlertMessageStatus(true)
      return;
    }

    item.rateCardId = getDocsFromSearch?.[0]?.doctorRateCardId;
    item.rateCardName = getDocsFromSearch?.[0]?.doctorRateCardName;

    allDocsFromConsultation?.map((doc: any) => {
      doc?.doctorTariffs?.map((docId: any) => {
        if (docId?.doctorId === item?.doctorId) {
          item.rateCardId = getDocsFromSearch?.doctorRateCardId;
          item.rateCardName = getDocsFromSearch?.doctorRateCardName;
          item.serviceType = doc?.serviceType;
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
    setQuery('')
    checkVisitType(item);
    setOpenSelectDoctorPopUp(true)
  };

  console.log(selectedDoctorDetails, "setSelectedDoctorDetailssetSelectedDoctorDetails");


  const checkVisitType = async (selectedDoc: any) => {
    console.log(selectedDoc, "selected doc");
    const visitData = await ordersService.getVisitType(
      ApiData?.customerInfo?.appUserId,
      ApiData?.clientId,
      selectedDoc?.doctorId,
      selectedDoc?.numberOfReviewDays,
      selectedDoc?.numberOfReviewsAllowed
    );
    setVisitData(visitData?.data?.visitData);

    console.log(visitData, "visit type data");
  };

  console.log(getDocsFromSearch, "thesearedocsfromsearch");

  return (
    <>
      <div className="border-t bg-onPrimary">
        <div className="py-3 px-4 grid grid-cols-4 content-center">
          <h3 className="pt-3 col-span-1 text-lg leading-6 font-medium text-secondary-900 items-center">
            Search Doctor
          </h3>
          <div className="col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
            <Combobox
              className=" w-80 "
              as="div"
              value={
                // selectedDoctorDetails
                //   ? `${selectedDoctorDetails?.doctorName} -${
                //       selectedDoctorDetails?.speciality
                //         ? selectedDoctorDetails?.speciality
                //         : selectedDoctorDetails?.specialityInfo?.specialityName
                //     }`
                //   : ""
                query
              }
              onChange={(item: any) => {
                addDoctorDetails(item, getDocsFromSearch);
              }}
            >
              <div className="w-100 relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm border-gray-300 rounded-md">
                <Combobox.Input
                  placeholder="Search by doctor or speciality..."
                  className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    //setChangePlaceholder(placeholderData)
                    filterDoctor(e);
                  }}
                  autoComplete="off"
                  defaultValue={selectedDoctorDetails?.doctorName}
                />
                {/* <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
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
                      strokeLinejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </Combobox.Button> */}
                <ul>
                  {console.log(
                    getDocsFromSearch,
                    "getDocsFromSearch in dr sesarch"
                  )}
                  {getDocsFromSearch?.length > 0
                    ? getDocsFromSearch && (
                      <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                        {getDocsFromSearch?.map((items: any, idx) =>
                          items?.doctorTariffs?.sort((a: any, b: any) => a?.doctorName?.localeCompare(b?.doctorName))?.map((item: any) => (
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
                                        {console.log(
                                          item,
                                          "doc info in dropdown"
                                        )}
                                        <div className="text-sm">
                                          {item?.doctorName} -{" "}
                                          {item?.speciality
                                            ? item?.speciality
                                            : item?.specialityInfo
                                              ?.specialityName}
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
        <Slider
          show={show}
          setShow={setShow}
          retailRateCard={viewAllItems} //{itemsOfAllRateCards}
          searchItemFrom={searchItemFrom}
        // rateCardName={selectedRateCard?.rateCardName}
        />
        {selectedDoctorDetails?.doctorId ? (
          <SelectedDoctotVisitDetailPopUp
            open={openSelectDoctorPopUp}
            setOpen={setOpenSelectDoctorPopUp}
            visitData={visitData}
            selectedDoctorDetails={selectedDoctorDetails}
            setSelectedDoctorDetails={setSelectedDoctorDetails}
            consultationData={consultationData}
            onItemSelected={onItemSelected}
          />
        ) : null}
      </div>
      <AlertMesseages
        open={alertMessageStatus} setOpen={setAlertMessageStatus} message={alertMessage}
      />
    </>
  );
};
export default BillAddDoctors;
