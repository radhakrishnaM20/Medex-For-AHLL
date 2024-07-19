import { useEffect, useState } from "react";
import { CheckCircleIcon } from "@heroicons/react/solid";
import { visitTypes, consultations } from '../../schemaFiles/consultation';
import Loader from "./Loader";
const VisitDetails = ({
  open,
  setOpen,
  onItemSelected,
  visitData,
  consultationData,
  selectedDoctorDetails,
  setSelectedDoctorDetails,
  bookAppointmentData,
  consultationDoctorData,
  setConsultationDoctorData,
  doctorSourcefrom,
  setVisitAction,
  setLoading,
  loading
}: any) => {
  const [activeDoctorTariffPlan, setActiveDoctorTariffPlan] = useState([]);
  const [getVisitType, setGetVisitType] = useState("");
  const [rateCardIds, setRateCardIds] = useState();
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [allDocsFromConsultation, setAllDocsFromConsultation] = useState([]);
  const [disableButton, setDisableButton] = useState(false);
  const VisitType = { NEW_VISIT: "newVisit", REVIEW_VISIT: 'reviewVisit' }
  const [reviewCount, setReviewCount] = useState(0);

  const selectReview = () => {
    setDisableButton(() => true);
    setOpen(false);
    if (doctorSourcefrom === "newBookAppointment") {
      let tempItem: any = { ...consultationDoctorData };
      tempItem[0].typeOfVisit = visitTypes?.REVIEW; //"reviewVisit";
      tempItem[0].visitCharge = tempItem?.[0]?.reviewVisitTariff;
      tempItem[0].skuType = consultations?.CONSULTATION; //'consultation'
      tempItem[0].serviceType = tempItem?.[0]?.serviceType ? tempItem?.[0]?.serviceType : tempItem?.sku?.serviceType;

      tempItem[0].departmentInfo = {
        departmentId: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityId,
        departmentName: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName
      }

      setConsultationDoctorData({ ...tempItem });
    }
    else {
      let tempItem: any = { ...selectedDoctorDetails };
      tempItem.typeOfVisit = visitTypes?.REVIEW; //"reviewVisit";
      tempItem.visitCharge = tempItem?.reviewVisitTariff;
      tempItem.skuType = consultations?.CONSULTATION;//'consultation'
      tempItem.serviceType = tempItem?.serviceType ? tempItem.serviceType : tempItem?.sku?.serviceType;
      tempItem.sampleTypeInfo = {
        sampleTypeId: consultationData?.sku?.sampleTypeInfo?.sampleTypeId,
        sampleTypeName: consultationData?.sku?.sampleTypeInfo?.sampleTypeName
      }
      tempItem.departmentInfo = {
        departmentId: consultationData?.sku?.departmentInfo?.departmentId,
        departmentName: consultationData?.sku?.departmentInfo?.departmentName
      }

      setSelectedDoctorDetails(tempItem);
      onItemSelected(tempItem);
    }
    if (setVisitAction) {
      setVisitAction(() => true);
    }
    // setDisableButton(() => false);

  };

  const selectNew = () => {
    setOpen(false);
    if (doctorSourcefrom === "newBookAppointment") {
      let tempItem: any = { ...consultationDoctorData };
      tempItem[0].typeOfVisit = visitTypes?.NEW; //visitTypes?.NEW_VISIT; //"newVisit";
      tempItem[0].visitCharge = tempItem?.[0]?.newVisitTariff;
      tempItem[0].skuType = consultations?.CONSULTATION;//'consultation'
      tempItem[0].serviceType = tempItem?.[0]?.serviceType ? tempItem?.[0]?.serviceType : tempItem?.sku?.serviceType;

      tempItem[0].departmentInfo = {
        departmentId: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityId,
        departmentName: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName
      }
      console.log(tempItem, "tempItemtempItemtempItem");
      setConsultationDoctorData({ ...tempItem });
      // setSelectedDoctorDetails(tempItem);
      // onItemSelected(tempItem);
      setOpen(false);
    } else {
      let tempItem: any = { ...selectedDoctorDetails };
      tempItem.typeOfVisit = visitTypes?.NEW; //"newVisit";
      tempItem.visitCharge = tempItem?.newVisitTariff;
      tempItem.skuType = consultations?.CONSULTATION;// 'consultation'
      tempItem.serviceType = tempItem?.serviceType ? tempItem.serviceType : tempItem?.sku?.serviceType;
      tempItem.sampleTypeInfo = {
        sampleTypeId: consultationData?.sku?.sampleTypeInfo?.sampleTypeId,
        sampleTypeName: consultationData?.sku?.sampleTypeInfo?.sampleTypeName
      }
      tempItem.departmentInfo = {
        departmentId: consultationData?.sku?.departmentInfo?.departmentId,
        departmentName: consultationData?.sku?.departmentInfo?.departmentName
      }
      setSelectedDoctorDetails(tempItem);
      onItemSelected(tempItem);
    }
    if (setVisitAction) {
      setVisitAction(() => true);
    }
    // setDisableButton(() => false);
  };

  useEffect(() => {
    setTimeout(() => {
      setLoading(() => false);
    }, 1500);
    
  }, [])
  console.log(consultationData, selectedDoctorDetails, visitData, reviewCount, "consultationData,selectedDoctorDetails,visitData")

  return (
    <>
      {loading ? (
        <Loader loading={loading} />)
        : (
          <div>
            {visitData?.visitDetails?.length ? (
              <div>
                <div>
                  {/* <div>Reviews Used</div> */}
                  {visitData?.visitDetails?.map((visits: any, count: number) => {
                    {
                      count++;
                    }
                    return (
                      <div className="flex mt-4 ">
                        <CheckCircleIcon className="h-6 fill-lime-600" />

                        <div className="ml-3">
                          Visited on{" "}
                          <span className="font-bold">{visits?.displayDate} </span>
                          <span className="text-sm font-semibold inline-block py-1 px-2  rounded text-zinc-900 bg-zinc-100 uppercase last:mr-0 mr-1">
                            {count == 1 ? "Consultation Visit" : "Review Visit"}
                          </span>
                          {/* <span className="text-gray-800 ml-4"></span> */}
                        </div>
                      </div>
                    );
                  },
                  )}
                </div>

                <div className="overflow-hidden mt-4 bg-gray-50">
                  <table className="min-w-full">
                    <thead className="border-b">
                      <tr>
                        <th
                          scope="col"
                          className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                        >
                          Review Used
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                        >
                          {" "}
                          Reviews Left
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                        >
                          Days Left
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                        >
                          Review Tariff
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {
                        doctorSourcefrom === "newBookAppointment" ?
                          <tr className="border-b">
                            <td className="px-6 py-4  whitespace-nowrap text-sm font-medium text-gray-900">
                              {visitData.reviewUsed}
                            </td>
                            <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                              {visitData.reviewsLeft}
                            </td>
                            <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                              {visitData?.reviewDaysLeft}
                            </td>
                            <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                              ₹{consultationDoctorData[0]?.reviewVisitTariff}
                            </td>
                          </tr> :
                          <tr className="border-b">
                            <td className="px-6 py-4  whitespace-nowrap text-sm font-medium text-gray-900">
                              {visitData?.reviewUsed}
                            </td>
                            <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                              {visitData?.reviewsLeft}
                            </td>
                            <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                              {visitData?.reviewDaysLeft}
                            </td>
                            <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                              ₹{selectedDoctorDetails?.reviewVisitTariff}
                            </td>
                          </tr>
                      }

                    </tbody>
                  </table>
                </div>
                {(visitData?.visitType === VisitType.REVIEW_VISIT || visitData?.visitType === visitTypes?.REVIEW) ? <div className="mt-3 flex justify-end">
                  {disableButton === true ? null :
                    <button
                      onClick={(event) => {
                        if (!disableButton) {
                          setDisableButton(true)
                          selectReview()
                        }
                      }
                      }
                      className="bg-blue-500 w-40 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
                    >
                      Review visit
                    </button>}
                </div> : null}

              </div>
            ) : null
            }

            <div>
              {visitData?.visitDetails?.length ? <div>New Visit</div> : null}

              <div className="flex flex-col">
                <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                  <div className="py-2 inline-block min-w-full sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-gray-50">
                      <table className="min-w-full">
                        <thead className="border-b">
                          <tr>
                            <th
                              scope="col"
                              className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                            >
                              Review Days
                            </th>
                            <th
                              scope="col"
                              className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                            >
                              {" "}
                              Reviews Allowed
                            </th>
                            <th
                              scope="col"
                              className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                            >
                              Review Tariff
                            </th>
                            <th
                              scope="col"
                              className="text-sm font-medium text-gray-900 px-6 py-4 text-left"
                            >
                              New Tariff
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {doctorSourcefrom === "newBookAppointment" ?
                            <tr className="border-b">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {consultationDoctorData?.[0]?.numberOfReviewDays}
                              </td>
                              <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                {consultationDoctorData?.[0]?.numberOfReviewsAllowed}
                              </td>
                              <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                ₹{consultationDoctorData?.[0]?.reviewVisitTariff}
                              </td>
                              <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                ₹{consultationDoctorData?.[0]?.newVisitTariff}
                              </td>
                            </tr> :
                            <tr className="border-b">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {selectedDoctorDetails?.numberOfReviewDays}
                              </td>
                              <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                {selectedDoctorDetails?.numberOfReviewsAllowed}
                              </td>
                              <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                ₹{selectedDoctorDetails?.reviewVisitTariff}
                              </td>
                              <td className="text-sm  text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                                ₹{selectedDoctorDetails?.newVisitTariff}
                              </td>
                            </tr>
                          }

                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3 flex justify-end ">
              {
                disableButton === true ? null : <button
                  onClick={(event) => {
                    if (!disableButton) {
                      setDisableButton(true)
                      selectNew()
                    }
                  }
                  }
                  className="bg-blue-500    w-40 hover:bg-blue-400 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
                >
                  New Visit
                </button>
              }
            </div>

          </div>

        )
      }
    </>

  );
};
export default VisitDetails;
