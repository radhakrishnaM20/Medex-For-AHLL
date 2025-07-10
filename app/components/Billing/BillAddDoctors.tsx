import { useState, useEffect } from "react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";
import skuservice from "../../services/sku.service";
import Slider from "./slider";
import { debounceTime, filter, retry, Subject } from "rxjs";
import Fuse from "fuse.js";
import { useAppSelector } from "../../redux/hooks";
import { DiscountStatus, DiscountType, MedexOrderStatus, MedexOrderType, OrderType } from "../../models/MedexOrder";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ratecardService from "../../services/ratecards.service";
import ordersService from "../../services/orders.service";
import VisitDetails from "./VisitDetails";
import SelectVisit from "./SelectVisit";
import ConsultationForm from "./ConsultationForm";
import SelectedDoctotVisitDetailPopUp from "./SelectedDoctorVisitDetailPopUp";
import AlertMesseages from "./AlertMesseages";
import loggedInUser from "../../redux/slices/loggedInUser";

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
 * @param setDiscountApprover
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
  setTableItemData,
  setApiData,
  setDiscountInfo,
  discountInfo,
  selectedAgreement,
  discountApprover,
  setDiscretionaryDiscountApprovers,
  setDiscountApprover,
  setAuthorityApproverForDiscretionary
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

    let isMounted = true;

    const fetchData = async () => {
      if (isMounted) {
        getConsultationRateCards();
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [getScopes?.length, selectedAgreement?.cntRateCards, ApiData?.agreementInfo?.cntRateCards]);

  const getConsultationRateCards = async () => {
    let passingRateCards: any;

    if (ApiData?.orderType === OrderType?.CORPORATE_AGREEMENT) {

      console.log(selectedAgreement, "selectedAgreementselectedAgreementselectedAgreement");
      const objCntRateCards = selectedAgreement?.cntRateCards ? [...selectedAgreement?.cntRateCards] : ApiData?.agreementInfo?.cntRateCards;
      if (objCntRateCards?.length > 0) {
        objCntRateCards?.map((id: any) => {
          passingRateCards = id?.doctorRateCardId
            ? passingRateCards?.length
              ? passingRateCards + "," + id?.doctorRateCardId
              : id?.doctorRateCardId
            : passingRateCards?.length
              ? passingRateCards + "," + id?.rateCardId
              : id?.rateCardId;
        })
      }
    }
    else {
      if (getScopes?.length > 0) {
        const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS);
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
    }
    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      "",
      consultationData?.sku
        ? consultationData?.sku?.serviceType
        : consultationData?.itemInfo?.serviceType
    );
    setGetDocsFromSearch(() => doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    setAllDocsFromConsultation(doctorFromIam?.data?.ratecards);
    setRateCardIdsForDoctors(passingRateCards);
    setDiscretionaryDiscountApprovers(() => []);
    // debugger
    setDiscountApprover(null);
    setAuthorityApproverForDiscretionary((objAuth: any) => ({ ...objAuth, email: null }));
  };

  const filterDoctor = async (e: any) => {
    e.preventDefault();
    setSelectedDoctor(e.target.value);
    let tempDoctorList = activeDoctorTariffPlan;

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      rateCardIdsForDoctors,
      e.target.value
    );

    setGetDocsFromSearch(() => doctorFromIam?.data?.ratecards?.sort((a: any, b: any) => a?.doctorTariffs?.doctorName?.localeCompare(b?.doctorTariffs?.doctorName)));
    // setGetDocsFromSearch(doctorFromIam?.data?.ratecards);
  };
  //   const addDoctorDetails = (item: any, getDocsFromSearch: any) => {
  // console.log(item,"itemememeemmeme")
  //     let bookingAppointmentTwice = false

  //     tableItemData?.map((tableItem: any) => {
  //       if (tableItem.itemId === item?.doctorId && tableItem?.careProviderInfo?.specialityInfo?.specialityId === item?.specialityInfo?.specialityId) {
  //         bookingAppointmentTwice = true
  //       }
  //     })

  //     if (bookingAppointmentTwice) {
  //       setQuery('')
  //       setAlertMessage('cannot book same appointment twice with same doctor')
  //       setAlertMessageStatus(true)
  //       return;
  //     }

  //     item.rateCardId = getDocsFromSearch?.[0]?.doctorRateCardId;
  //     item.rateCardName = getDocsFromSearch?.[0]?.doctorRateCardName;

  //     allDocsFromConsultation?.map((doc: any) => {
  //       doc?.doctorTariffs?.map((docId: any) => {
  //         if (docId?.doctorId === item?.doctorId) {
  //           item.rateCardId = getDocsFromSearch?.doctorRateCardId;
  //           item.rateCardName = getDocsFromSearch?.doctorRateCardName;
  //           item.serviceType = doc?.serviceType;
  //           item.skuType = docId?.speciality
  //             ? docId?.speciality
  //             : docId?.specialityInfo?.specialityName;
  //         }
  //       });
  //     });


  //     setSpecialityName(
  //       item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName
  //     );
  //     setSelectedDoctorDetails(item);
  //     setQuery('')
  //     checkVisitType(item);
  //     setOpenSelectDoctorPopUp(true)
  //   };

  const addDoctorDetails = ({ item, doctorRateCardId }: any, getDocsFromSearch: any) => {
    // console.log('item-1', item, doctorRateCardId, getDocsFromSearch)
    let bookingAppointmentTwice = false;
    tableItemData?.map((tableItem: any) => {
      if (tableItem.itemId === item?.doctorId && tableItem?.careProviderInfo?.specialityInfo?.specialityId === item?.specialityInfo?.specialityId) {
        bookingAppointmentTwice = true
      }
    });

    if (bookingAppointmentTwice) {
      setQuery('')
      setAlertMessage('cannot book same appointment twice with same doctor')
      setAlertMessageStatus(true)
      return;
    }

    getDocsFromSearch?.map((doc: any) => {
      if (doc.doctorRateCardId === doctorRateCardId) {
        item.rateCardId = doc.doctorRateCardId;
        item.rateCardName = doc?.doctorRateCardName;

        let objDocTariffs = doc?.doctorTariffs?.filter((docId: any) => docId?.doctorId === item?.doctorId);

        if (objDocTariffs?.length > 0) {
          item.serviceType = objDocTariffs?.[0]?.serviceType;
          item.skuType = objDocTariffs?.[0]?.speciality
            ? objDocTariffs?.[0]?.speciality
            : objDocTariffs?.[0]?.specialityInfo?.specialityName;
        }
      }
    });
    setSpecialityName(
      item?.speciality ? item?.speciality : item?.specialityInfo?.specialityName
    );

    setSelectedDoctorDetails({ ...item });
    setQuery('')
    checkVisitType(item);
    setOpenSelectDoctorPopUp(true)
    setDiscretionaryDiscountApprovers(() => []);
    setDiscountApprover(null);
    setAuthorityApproverForDiscretionary((objAuth: any) => ({ ...objAuth, email: null }));
  };

  const checkVisitType = async (selectedDoc: any) => {
    const visitData = await ordersService.getVisitType(
      ApiData?.customerInfo?.appUserDisplayId,
      ApiData?.clientId,
      selectedDoc?.doctorId,
      selectedDoc?.numberOfReviewDays,
      selectedDoc?.numberOfReviewsAllowed
    );
    setVisitData(visitData?.data?.visitData);
    if (selectedAgreement?.discountPlans?.length === 1) {
      const planInfo = await iamService.getDiscountPlanInfo(
        selectedAgreement?.discountPlans?.[0]?.planId
      );
      let tempDiscountInfo = {
        discountInfo: {
          discountType: DiscountType?.PERCENTAGE,
          discount: 0
        },
        discountStatus: "",
        isApprovalRequired: false,
        isDocumentsRequired: false,
        planId: "",
        planName: "",
        planCategory: "",
        discountRules: []
      };
      tempDiscountInfo.isApprovalRequired =
        planInfo?.data?.discountPlan?.isApprovalRequired;
      tempDiscountInfo.isDocumentsRequired =
        planInfo?.data?.discountPlan?.isDocumentsRequired;
      tempDiscountInfo.planCategory = planInfo?.data?.discountPlan?.planCategory ? planInfo?.data?.discountPlan?.planCategory : planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.planId = planInfo?.data?.discountPlan?.planId;
      tempDiscountInfo.planName = planInfo?.data?.discountPlan?.planName;
      tempDiscountInfo.discountRules = planInfo?.data?.discountPlan?.discountRules;
      if (tempDiscountInfo?.isApprovalRequired === true) {
        tempDiscountInfo.discountStatus = DiscountStatus.pending;
      } else {
        tempDiscountInfo.discountStatus = DiscountStatus.canProceed;
      }

      setApiData((apiData: any) => ({ ...apiData, discountInfo: tempDiscountInfo }));

      setDiscountInfo({ ...planInfo?.data?.discountPlan });
    }
  };


  return (
    <>
      <div className="border-t bg-onPrimary">
        <div className="px-2 py-1 grid grid-cols-4 items-center">
          <h3 className="col-span-1 text-base leading-6 font-semibold text-secondary-900 items-center m-0">
            Search Doctor
          </h3>
          <div className="col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
            <Combobox
              className="w-80"
              as="div"
              value={
                query
              }
              onChange={(item: any) => {
                addDoctorDetails(item, getDocsFromSearch);
              }}
              disabled={discountApprover ? true : false}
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
                <ul>
                  {getDocsFromSearch?.length > 0
                    ? getDocsFromSearch && (
                      <Combobox.Options className=" absolute z-10 mt-1 max-h-60 w-full overflow-auto h-44 rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                        {getDocsFromSearch?.map((items: any, idx) =>
                          items?.doctorTariffs?.filter((obj: any) => obj?.newVisitTariff > 0)?.sort((a: any, b: any) => a?.doctorName?.localeCompare(b?.doctorName))?.map((item: any) => (
                            <Combobox.Option
                              key={idx}
                              value={{ item, doctorRateCardId: items?.doctorRateCardId }}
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
                                    <div className="flex overflow-auto">
                                      <span
                                        className={classNames(
                                          "hyphens-auto",
                                          selected && "font-semibold"
                                        )}
                                      >
                                        <div className="text-sm">
                                          {item?.doctorName} -
                                          <span className="text-xs">{" "}
                                            {item?.speciality
                                              ? item?.speciality
                                              : item?.specialityInfo
                                                ?.specialityName} ({items?.doctorRateCardName})
                                          </span>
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
            setTableItemData={setTableItemData}
            setApiData={setApiData}
            apiData={ApiData}
            tableItemData={tableItemData}
            setDiscountInfo={setDiscountInfo}
            discountInfo={discountInfo}
            selectedAgreement={selectedAgreement}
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
