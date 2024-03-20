import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { Combobox } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import ratecardService from "../../services/ratecards.service";
import { ahllServiceTypes } from "../../models/MedexOrder";
import moment, { updateLocale } from "moment";
import { CardiologyStatus } from "../../models/MedexOrder";
import loggedInUser from "../../redux/slices/loggedInUser";

const TechnicianNotes = ({
  open,
  setOpen,
  closebox,
  setRejectReason,
  apiBody,
  cardiologyData,
  updateCardiologyData,
  notes,
  revertSignOffUpdate,
  amendment,
  addendum,
  setApiBody,
  setTechnicianNotes,
  technicianNotes,
}: any) => {
  const [reason, setReason] = useState("");
  const [logo, setLogo] = useState("");
  const [getDocsFromSearch, setGetDocsFromSearch] = useState([]);
  const [conductingDoctor, setConductingDoctor] = useState<any>();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  console.log(loggedInUser, open, apiBody, "loggedInUser");
  function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
  }

  const getTechnicianNotes = (e: any) => {
    // setTechnicianNotes(e.target.value);
    setReason(e.target.value);
    console.log(e.target.value, "e.target.value");
    apiBody.technicianNotes = e.target.value;
  };
  console.log(apiBody, "e.target.value1");
  const doctorHandler = (items: any) => {
    let conductingDoctorInfo = {
      conductedByName: items?.doctorName,
      conductedById: items?.doctorId,
      conductedAt: moment().unix(),
    };
    setConductingDoctor(conductingDoctorInfo);
    console.log(conductingDoctorInfo, "conductingDoctorInfo");

    apiBody.conductingDoctorInfo = conductingDoctorInfo;
  };
  console.log("cardiologyData1123131133133113131313", cardiologyData)
  const getConsultationRateCards = async (searchText: any) => {
    let passingRateCards: any;
    const scopesFromPreference = userPreferences?.filter(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.CONSULTATION_RATE_CARDS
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
    console.log(passingRateCards, "scopesFromPreference");

    const doctorFromIam = await ratecardService.getDoctorsFromRatecardByText(
      passingRateCards,
      searchText,
      ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION
    );
    console.log(doctorFromIam?.data?.ratecards, "doctors");
    // let doctorList:any = new Set(doctorFromIam?.data?.ratecards)
    // setGetDocsFromSearch(doctorList);
    let doctorList: any = [];
    doctorFromIam?.data?.ratecards.map((doctorCard: any) => {
      doctorCard?.doctorTariffs?.map((doctor: any) => {
        doctorList.push(doctor);
        console.log(doctorList, "doctorsss");

        let uniqueDoctors: any = [];

        uniqueDoctors = Array.from(
          new Set(
            doctorList.map(
              (item: { doctorId: any; serviceType: string }) => item.doctorId
            )
          )
        )
          .map((doctorId) => {
            const doctorWithServiceType = doctorList.find(
              (item: { doctorId: any; serviceType: string }) =>
                item.doctorId === doctorId &&
                item.serviceType === ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION
            );
            return doctorWithServiceType;
          })
          .filter((doctor) => doctor !== undefined);

        console.log(uniqueDoctors);

        setGetDocsFromSearch(uniqueDoctors);
      });
    });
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

  // const updateRadioData = () => {
  //   updateCardiologyData();
  // };

  const cancelButtonHandler = () => {
    if (cardiologyData?.status === CardiologyStatus.CANCELLED) {

      let html = `<!DOCTYPE html>
      <html>
      <head>
          <title>Cardiology Consent Form</title>
          <style>
              @page {
                  size: A4;
                  margin: 0;
              }
              body {
                  margin: 0;
              }
              .page-footer {
                  position: fixed;
                  height:100px;
                  bottom: 0;
                  width: 100%;
              }
              .page-header {
                  position: fixed;
                  height:100px;
                  top: 0mm;
                  width: 100%;
              }
              .center {
                  text-align: center;
              }
              .page {
                  page-break-after: always;
              }
              @media print {
                  thead {
                      display: table-header-group;
                  }
                  tfoot {
                      display: table-footer-group;
                  }
                  button {
                      display: none;
                  }
              }
              .notes {
                  padding-top: 20px;
              }
              .header, .footer {
                  position: fixed;
                  height:100px;
                  top: 0;
              }
              .footer {
                  bottom: 0;
              }
              .content {
                  padding-left: 2rem;
                  padding-right: 2rem;
              }
              .grid-container {
                  display: grid;
                  row-gap: 5px;
                  grid-template-columns: repeat(2, auto);
              }
              .grid-item {
                  padding: 8px;
                  text-align: left;
              }
              .left {
                  text-align: left;
              }
              .urlImg {
                  height: 70px;
                  width: 90px;
                  padding-left: 42rem;
              }
              .right {
                  text-align: right;
                  font-weight: 900;
              }
              #background {
                  position: fixed;
                  z-index: 0;
                  color: #0d745e;
                  font-size: 100px;
                  font-weight: 400px;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  top: 0;
                  left: 0;
                  right: 0;
                  bottom: 0;
                  opacity: 0.2;
              }
              #bg-text {
                  color: lightgrey;
                  font-size: 100px;
                  transform: rotate(300deg);
                  -webkit-transform: rotate(300deg);
              }
              .empty-footer {
                  height:100px;
              }
              .empty-header {
                  height:140px;
              }
          </style>
      </head>
      <body>
      <table>
          <thead>
          <th>
              <td>
                  <div class="empty-header"></div>
              </td>
          </th>
          </thead>
          <tbody>
          <tr>
              <td>
                  <div class="content">
                      <div>
                          <h2>CONSENT FORM</h2>
                          <div class="grid-container ; p1">
                              <div class="grid-item">Patient Name</div>
                              <div class="grid-item">: ...............................................................................</div>
                              <div class="grid-item">Age</div>
                              <div class="grid-item">: ..................................................................</div>
                              <div class="grid-item">UHID Number</div>
                              <div class="grid-item">: .....................................................................</div>
                              <div class="grid-item">Company Name</div>
                              <div class="grid-item">: .....................................................</div>
                              <div class="grid-item">I Mr/Mrs/Ms ....................................................................... Employee of ............................................................(Company) Want to inform you that I am not interested in getting ..............................................................Tests done which is a part of my routine health check package. And I claim the above statement in my full consciousness.</div>
                              <div class="grid-item">Patient Signature</div>
                              <div class="grid-item">: ..............................................................</div>
                              <div class="grid-item">Date</div>
                              <div class="grid-item">: ........................................................</div>
                          </div>
                      </div>
                  </div>
              </td>
          </tr>
          </tbody>
          <tfoot>
          <tr>
              <td>
                  <div class="empty-footer">&nbsp;</div>
              </td>
          </tr>
          </tfoot>
      </table>
      </body>
      </html>
      `;

      console.log(html, "html-pdf");
      let finalTemplate = html;

      document.body.innerHTML = finalTemplate;

      const iframe: any = document.createElement("iframe");
      iframe.style.display = "none";

      document.body.appendChild(iframe);

      const iframeDocument =
        iframe.contentDocument || iframe.contentWindow.document;
      iframeDocument.open();
      iframeDocument.write(finalTemplate);
      iframeDocument.close();

      // Wait for the iframe's content to load
      iframe.addEventListener("load", () => {
        iframe.contentWindow.addEventListener("afterprint", () => {
          location.reload();
        });
        iframe.contentWindow.print();
      });

      iframe.addEventListener("error", () => {
        document.body.removeChild(iframe);
        console.error("Failed to load the print template.");
      });
      updateCardiologyData()
    } else {
      updateCardiologyData()
    }
  }

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={closebox}>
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
              <Dialog.Panel className="relative bg-white rounded-lg  pt-5 pb-4 text-center overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-xl sm:w-full sm:p-6 ">
                {cardiologyData?.status === CardiologyStatus.PATIENT_ARRIVED &&
                  !cardiologyData?.reportNotes?.length ? (
                  <div>Choose Template Before updating the status...</div>
                ) : (
                  <div>
                    <div>Updating the status!</div>

                    {cardiologyData?.status ===
                      CardiologyStatus.REPORT_DRAFTED ? (
                      <div className="pt-4 pb-2 m-4">
                        <div className="flex px-4 mb-4">
                          <p className=" ">
                            Conducting Doctor{" "}
                            <span className="text-red-700">*</span>
                          </p>
                          <div>
                            <div className=" col-span-3 w-full ml-4  items-center flex justify-between sm:grid-cols-3">
                              <Combobox
                                // disabled={cardiologyData?.status === "cancelled" || cardiologyData?.status === "Completed"}
                                className=" w-80 "
                                as="div"
                                defaultValue={
                                  conductingDoctor?.conductedByName
                                    ? conductingDoctor?.conductedByName
                                    : apiBody?.conductingDoctorInfo
                                      ?.conductedByName
                                }
                                value={
                                  conductingDoctor?.conductedByName
                                    ? conductingDoctor?.conductedByName
                                    : apiBody?.conductingDoctorInfo
                                      ?.conductedByName
                                }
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
                                          {getDocsFromSearch?.map(
                                            (item: any, idx: any) => (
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
                                                            selected &&
                                                            "font-semibold"
                                                          )}
                                                        >
                                                          <div className="text-sm">
                                                            {item?.doctorName}{" "}
                                                            -{" "}
                                                            {item?.speciality
                                                              ? item?.speciality
                                                              : item
                                                                ?.specialityInfo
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
                                            )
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
                            onChange={(e) => getTechnicianNotes(e)}
                            className="border w-full rounded-md mt-1  border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                          ></textarea>
                        </div>
                      </div>
                    ) : null}

                    <div className="flex justify-end">
                      <div className="mt-5 sm:mt-6 px-2">
                        {cardiologyData?.status ===
                          CardiologyStatus.REPORT_DRAFTED &&
                          !conductingDoctor?.conductedByName &&
                          !cardiologyData?.conductingDoctorInfo
                            ?.conductedByName ? (
                          <button
                            disabled={true}
                            type="button"
                            className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-gray-600 text-base font-medium text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 sm:text-sm"
                          >
                            OK
                          </button>
                        ) : (
                          <button
                            onClick={() => cancelButtonHandler()}
                            type="button"
                            className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                          >
                            OK
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
export default TechnicianNotes;
