import { Fragment, useEffect, useRef, useState } from "react";
import Router, { useRouter } from "next/router";
import { Dialog, Transition } from "@headlessui/react";
import PatientInfo from "./patientInfo";
import { dateNewr, dateNew, dateNewc } from "../Billing/ReUsableFunctions";
import SelectedDoctotVisitDetailPopUp from "../Billing/SelectedDoctorVisitDetailPopUp";
import iamService from "../../services/iam.service";
import { Sku_Type } from '../../models/MedexSku';
import { useAppSelector } from "../../redux/hooks";
import scmService from "../../services/scm.service";
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import GoBackPopUp from "../GoBackUp";
import {
  MedexOrderStatus,
  MedexOrderType,
  DiscountType,
  DiscountStatus,
  LineItemStatus,
  ApprovalType,
  ApprovalStatus,
  DiscountApplyingAs,
  TransactionSource,
  DISCOUNT_TYPES
} from "../../models/MedexOrder";
import moment from 'moment';
import ordersService from "../../services/orders.service";
import appointmentScheduler from '../../services/appointmentScaduler.service';
import Loader from "../Billing/Loader";
import AlertMesseages from "../Billing/AlertMesseages";
import ratecardService from "../../services/ratecards.service";
import CustomerInfo from "../Billing/CustomerInfo";
import SearchCommandPalette from "../../components/Home/SearchCommandPalette";

export default function BookAppointmentPopup({
  viewPopupState,
  setViewPopupState,
  bookAppointmentData,
  viewIndex,
  convertToOrder, list,
  setConsultationDoctorData,
  consultationDoctorData
}: any) {
  const router = useRouter();
  // let orderId: any = router.query.orderId;
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [isBrowser, setIsBrowser] = useState(false);
  const [openSelectDoctorPopUp, setOpenSelectDoctorPopUp] = useState(false)
  const [visitData, setVisitData] = useState({});
  const [parameters, setParameters] = useState([]);
  const [attachmentInfo, setAttachementInfo] = useState([]);
  const [tableItemData, setTableItemData] = useState([]);
  // const [consultationData, setConsultationData] = useState({});
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState([]);
  const [appointmentAccessToken, setAppointmentAccessToken] = useState();
  const [showModel, setShowModel] = useState(false);
  const [appointmentDateSelected, setAppointmentDateSelected] = useState('');
  const [availableSlot, setAvailableSlot] = useState<any>();
  const [availableDocSlots, setAvailableDocSlots] = useState([]);
  const [resourcedetails, setResourceDetails] = useState<any>();
  const [appointmentToken, setAppointmentToken] = useState();
  const [apiTokenForConsultation, setApiTokenForConsultation] = useState();
  const [selectedSlots, setSelectedSlots] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [searchField, setSearchField] = useState(false);
  const [show, setShow] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState();
  const [userUhid, setUserUhid] = useState();
  const [registrationType, setRegistrationType] = useState("");
  const [noUserFound, setNoUserFound] = useState(false);
  const [primaryUser, setPrimaryUser] = useState<any>({
    medexUID: null,
    uhId: null,
    fullName: null,
  });
  let [apiSchemaData, setApiSchemaData] = useState<any>();


  apiSchemaData = {
    bookAppointmentId: '',
    bookAppointmentdisplayId: "",
    facilityInfo: '',
    customerInfo: {
      appUserDisplayId: '',
      title: '',
      firstName: '',
      middleName: '',
      lastName: '',
      age: 0,
      dobInEpoch: 0,
      phone: 0,
      email: '',
      uhid: ''
    },
    doctorInfo: {
      doctorId: '',
      doctorName: '',
      specialityInfo: ''
    },
    rateCardInfo: {
      rateCardId: '',
      rateCardName: ''
    },
    appointmentDate: new Date(),
    appointmentSlot: '',
    slotId: 0,
    appointmentStatus: ''
  }
  console.log("bookAppointmentDatabookAppointmentData", bookAppointmentData);

  const checkVisitType = async () => {

    const getConsultationDetails = await ratecardService.getConsultationDetailsByDoctorId(bookAppointmentData?.rateCardInfo?.rateCardId, loggedInUser?.clientId, bookAppointmentData?.doctorInfo?.resourceId);
    console.log(getConsultationDetails, "getConsultationDetails");
    if (
      getConsultationDetails?.data?.ratecard?.length
    ) {
      const visitData = await ordersService.getVisitType(
        bookAppointmentData?.customerInfo?.appUserDisplayId,
        loggedInUser?.clientId,
        bookAppointmentData?.selectedDoctorDetails?.resourceId,
        getConsultationDetails?.data?.ratecard?.[0]?.numberOfReviewDays,
        getConsultationDetails?.data?.ratecard?.[0]?.numberOfReviewsAllowed
      );
      setVisitData({ ...visitData?.data?.visitData });
      setConsultationDoctorData(() => getConsultationDetails?.data?.ratecard);
      // bookAppointmentData.selectedDoctorDetails.numberOfReviewDays = getConsultationDetails?.data?.ratecard?.[0]?.numberOfReviewDays;
      // bookAppointmentData.selectedDoctorDetails.numberOfReviewsAllowed = getConsultationDetails?.data?.ratecard?.[0]?.numberOfReviewsAllowed;
      // bookAppointmentData.selectedDoctorDetails.reviewVisitTariff = getConsultationDetails?.data?.ratecard?.[0]?.reviewVisitTariff;
      // bookAppointmentData.selectedDoctorDetails.newVisitTariff = getConsultationDetails?.data?.ratecard?.[0]?.newVisitTariff;
      // bookAppointmentData.selectedDoctorDetails.serviceType = getConsultationDetails?.data?.ratecard?.[0]?.serviceType;
    }
  };

  console.log("visitData: ", consultationDoctorData, visitData);

  useEffect(() => {
    setSelectedDoctorDetails(bookAppointmentData?.selectedDoctorDetails)
    const fetchData = async () => {
      try {
        const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
          bookAppointmentData?.rateCardInfo?.rateCardId,
          bookAppointmentData?.doctorInfo?.doctorId
        );
        console.log("getSkuData", getSkuData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    // checkVisitType();
  }, [bookAppointmentData?.rateCardInfo?.rateCardId, bookAppointmentData?.doctorInfo?.doctorId]);
  console.log("selectedDoctorDetailsselectedDoctorDetails", selectedDoctorDetails)
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  console.log("loggedInUserloggedInUser", loggedInUser)

  const visitPopupHandler = () => {
    checkVisitType();
    setOpenSelectDoctorPopUp(true);
  }

  const handleDateChange = async (date: any) => {
    setLoading(() => true);
    getAvailableSlotsByDate(date);
  };

  const getAvailableSlotsByDate = async (date: any) => {
    setAppointmentDateSelected(() => date);
    let objSchemaForToken = {
      username: "onehub",
      password: "onehub@098",
      grantType: "client_credentials",
      fcmId: "",
      imeiNo: "",
      source: "",
      mobile: "",
      deviceInfo: ""
    }
    let getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
    console.log(getTokenForAppointment, "getAvailableDoctorSlotsForDoctor");

    let objSchema = {
      hospitalId: 3,
      doctorId: bookAppointmentData?.doctorInfo?.doctorId,
      specialityId: 12, //getSelectedDoctorName?.specialityInfo?.specialityId,
      appointmentDate: moment(date)?.format('DD-MM-YYYY'),
      isAllSessions: true,
      authToken: getTokenForAppointment?.data?.token?.access_token
    }

    let getAvailableDoctorSlotsForDoctor = await appointmentScheduler.getAvailableDoctorSlots(objSchema)
    setAvailableDocSlots(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse)
    console.log(getAvailableDoctorSlotsForDoctor?.data?.slots?.doctorSlotsResponse, getTokenForAppointment, "getAvailableDoctorSlotsForDoctor")
    setAppointmentToken(() => getAvailableDoctorSlotsForDoctor?.data?.slots?.appointmentToken);
    setApiTokenForConsultation(() => getTokenForAppointment?.data?.token?.access_token);
    setLoading(() => false);
  }


  const handleAvailableSlotChange = async (bookingSlot: any) => {
    setAvailableSlot(() => bookingSlot);
    setSelectedSlots(() => bookingSlot);
    console.log(bookingSlot, "bookingSlotbookingSlot")
  };

  const appointmentCancel = async () => {
    let txtComments: any = document.getElementById('txtRemarks');
    if (txtComments?.value?.length === 0) {
      setAlertMessageStatus(() => true);
      setAlertMessage('Please Enter Remarks');
      return;
    }
    let appointment_AccessToken = "";
    if (!appointmentAccessToken) {
      let objSchemaForToken = {
        username: "onehub",
        password: "onehub@098",
        grantType: "client_credentials",
        fcmId: "",
        imeiNo: "",
        source: "",
        mobile: "",
        deviceInfo: ""
      }
      let getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
      // console.log(getTokenForAppointment?.data?.token?.access_token, "getAvailableDoctorSlotsForDoctor");
      setAppointmentAccessToken(() => getTokenForAppointment?.data?.token?.access_token);
      appointment_AccessToken = getTokenForAppointment?.data?.token?.access_token;
    }
    let getappointmentStatus: any = await appointmentScheduler.CancelAnAppointment(bookAppointmentData?.bookAppointmentId, { "appointmentId": bookAppointmentData?.refBookAppointmentId, "comments": txtComments?.value, authToken: appointmentAccessToken ? appointmentAccessToken : appointment_AccessToken });
    // console.log(getappointmentStatus?.data?.token?.access_token, appointmentAccessToken, "getAvailableDoctorSlotsForDoctor");
    if (getappointmentStatus?.data?.warningMessage) {
      setAlertMessage(getappointmentStatus?.data?.warningMessage);
      setAlertMessageStatus(() => true);
    } else {
      setAlertMessage('Appointment cancelled successfully....!');
      setAlertMessageStatus(() => true);
      setViewPopupState(()=>false);
      list("firstPage");
    }
  }

  const appointmentReshedule = async () => {
    setShowModel(() => true);
    setLoading(() => true);
    getAvailableSlotsByDate(moment(new Date()));
  }

  const bookAnotherAppointmentHandler = async () => {
    if (bookAppointmentData?.customerInfo?.appUserDisplayId) {
      router.push({
        pathname: "/Registrations/bookAppointments",
        query: {
          uhid: bookAppointmentData?.customerInfo?.appUserDisplayId,
          registrationType: "newBookAppointment"
        },
      });
    }
    else {
      router.push({
        pathname: "/Registrations/bookAppointments",
        query: {
          bookAppId: bookAppointmentData?.bookAppointmentDisplayId,
          registrationType: "anotherBookAppointment"
        },
      });
    }
  }

  const confirmAlertHandler=()=>{
    setOpenAlert(true);
  }
  const handleSubmit = async () => {
    setLoading(()=>true);
    if (!availableSlot?.slotId) {
      setAlertMessageStatus(() => true);
      setAlertMessage('Please select slot before proceeding....!');
      // setShowModel(() => false);
      setLoading(()=>false);
      return;
    }
    let appointment_AccessToken = "";
    if (!appointmentAccessToken) {
      let objSchemaForToken = {
        username: "onehub",
        password: "onehub@098",
        grantType: "client_credentials",
        fcmId: "",
        imeiNo: "",
        source: "",
        mobile: "",
        deviceInfo: ""
      }
      let getTokenForAppointment = await appointmentScheduler.createAppointmentToken(objSchemaForToken);
      // console.log(getTokenForAppointment?.data?.token?.access_token, "getAvailableDoctorSlotsForDoctor");
      setAppointmentAccessToken(() => getTokenForAppointment?.data?.token?.access_token);
      appointment_AccessToken = getTokenForAppointment?.data?.token?.access_token;
    }

    let getTokenForAppointment = await appointmentScheduler.ResheculeAnAppointment(bookAppointmentData?.bookAppointmentId, { "appointmentId": bookAppointmentData?.refBookAppointmentId, appointmentDate: moment(appointmentDateSelected)?.format('DD-MM-YYYY'), slotId: availableSlot?.slotId, slotTime: availableSlot?.time, authToken: appointmentAccessToken ? appointmentAccessToken : appointment_AccessToken });
    console.log(getTokenForAppointment?.data?.token?.access_token, appointmentAccessToken, "getAvailableDoctorSlotsForDoctor");
    setLoading(()=>false);
    if (getTokenForAppointment?.data?.status === "Success") {
      setAlertMessageStatus(() => true);
      setAlertMessage('Booking rescheduled successfully');
      setViewPopupState(()=>false);
      setShowModel(() => false);
      list("firstPage");
      return;
    }else{
      setAlertMessageStatus(() => true);
      setAlertMessage(getTokenForAppointment?.data?.appointmentDetails?getTokenForAppointment?.data?.appointmentDetails:getTokenForAppointment?.data?.message);
    }

  }
  const close = () => {
    setViewPopupState(false);
  };
  function newRegistrationwithAppIdHandler() {
    localStorage.setItem("userPhoneNumber", bookAppointmentData?.customerInfo?.phone);
        setShow(true);
        setPhoneNumber(bookAppointmentData?.customerInfo?.phone);
        setUserUhid(bookAppointmentData?.customerInfo?.phone);
        setRegistrationType("newBookAppointment");
  }
  const displayuserDetails = async () => {
  }
  const cancelButtonRef = useRef(null);
  console.log(`bookAppointmentData`, bookAppointmentData)
  return (
    <>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
     {phoneNumber || userUhid ? (
        <div>
          <SearchCommandPalette
            show={show}
            setShow={setShow}
            capPhoneNumber={phoneNumber}
            userUhid={userUhid}
            registrationType={registrationType}
            bookAppointmentData={bookAppointmentData}
            convertToOrder={convertToOrder}
            noUserFound={noUserFound}
            setNoUserFound={setNoUserFound}
            bookAppointmentId={bookAppointmentData?.bookAppointmentId}
          />
        </div>
      ) : null}
      <Transition.Root show={viewPopupState} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={() => setViewPopupState} //setViewPopupState
        >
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

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center md:items-center md:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
                enterTo="opacity-100 translate-y-0 md:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 md:scale-100"
                leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-9 pt-5 pb-4 text-left shadow-xl transition-all w-8/12 h-3/4">
                  <div className="flex h-full flex-col w-full overflow-y-scroll bg-white py-4">
                    <div className="bg-white py-4 px-4 sm:px-6">
                      <button
                        type="button"
                        className="btn-close box-content w-4 h-4 pl-4 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                        onClick={() => close()}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-6 w-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button></div>
                    <div className="p-4 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                      Patient Details
                    </div>
                    <div>
                      <PatientInfo patientDetails={bookAppointmentData} />
                    </div>
                    <div className="">
                      <div className="py-6">
                        <div className="p-4 mb-5 bg-surface  text-lg font-bold text-gray-700 border rounded-lg">
                          Doctor Appointment Details
                        </div>
                        <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
                          <div className="text-start text-sm font-medium text-gray-500">Doctor Name:</div>
                          <div className="text-start text-sm text-gray-900">
                            {bookAppointmentData?.doctorInfo?.doctorName ? bookAppointmentData?.doctorInfo?.doctorName : "--"}
                          </div>
                          <div className="text-start text-sm font-medium text-gray-500">Speciality Name: </div>
                          <div className="text-start text-sm text-gray-900  inline-flex">
                            {bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName ? bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName : "--"}
                          </div>
                          {/* </div> */}
                          {/* <div className="grid grid-cols-4 gap-1 bg-white border rounded-lg px-4 py-4"> */}
                          <div className="text-start text-sm font-medium text-gray-500">
                            Appointment Date:
                          </div>
                          <div className="text-start text-sm text-gray-900">
                            {bookAppointmentData?.appointmentDate ? moment(bookAppointmentData?.appointmentDate * 1000).format('DD-MM-YYYY') : "--"}
                          </div>
                          <div className="text-start text-sm font-medium text-gray-500">
                            Appointnment  Slot:
                          </div>
                          <div className="text-start text-sm text-gray-900  inline-flex">
                            {
                              bookAppointmentData?.appointmentSlot?.time ? bookAppointmentData?.appointmentSlot?.time : bookAppointmentData?.appointmentSlot ? bookAppointmentData?.appointmentSlot : "--"
                            }
                          </div>
                          <div className="text-start text-sm font-medium text-gray-500">
                            Appointment Ref.Id:
                          </div>
                          <div className="text-start text-sm text-gray-900">
                            {bookAppointmentData?.refBookAppointmentId ? bookAppointmentData?.refBookAppointmentId : "--"}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="">
                      <div className="py-6">
                        <div className="grid grid-cols-4 gap-4 bg-white border rounded-lg px-4 py-4">
                          <input type="text" id="txtRemarks" className="w-96" placeholder="Enter Remarks While Cancel" />
                        </div>
                        {bookAppointmentData?.appointmentStatus === "Booked" || bookAppointmentData?.appointmentStatus === "rescheduled" ?
                          <>
                            {
                              bookAppointmentData?.customerInfo?.appUserDisplayId ? (
                                <>
                                  <button
                                    onClick={() => convertToOrder(bookAppointmentData, bookAppointmentData?.customerInfo, bookAppointmentData?.bookAppointmentId)}
                                    className="cursor:alias bg-trasnparent mx-4 px-4 py-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-sarif py-2 px-4 border border-primary-400 rounded w-18"
                                  >
                                    Create Order
                                  </button>
                                  <button
                                    onClick={visitPopupHandler}
                                    className="cursor-pointer bg-transparent mx-4 px-4 py-2 hover:bg-primary-300 text-primary-500 hover:text-white font-normal font-serif py-2 px-4 border border-primary-400 rounded w-18"
                                  >
                                    Visit Type
                                  </button>
                                </>
                              ) : <>
                                <button
                                  type="button"
                                  onClick={newRegistrationwithAppIdHandler}
                                  className="mt-6 inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                >
                                  <svg
                                    className="-ml-1 mr-2 h-5 w-5"
                                    x-description="Heroicon name: solid/plus"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                    aria-hidden="true"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                      clipRule="evenodd"
                                    ></path>
                                  </svg>
                                  Register New Customer
                                </button>
                              </>
                            }


                            <button onClick={appointmentCancel} className="inline-flex items-center mx-4 px-4 py-2  border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            >
                              Cancel
                            </button>
                            <button onClick={appointmentReshedule} className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button" onClick={bookAnotherAppointmentHandler}
                              className="ml-5 inline-flex items-center mx-4 px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            >
                              <svg
                                className="-ml-1 mr-2 h-5 w-5"
                                x-description="Heroicon name: solid/plus"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                  clipRule="evenodd"
                                ></path>
                              </svg>
                              Book Another Appointment
                            </button>
                          </>

                          : null}
                        {console.log(bookAppointmentData?.capAppointmentId, "bookAppointmentData")}

                      </div>
                      {showModel && (
                        <>
                          <Transition.Root show={showModel} as={Fragment}>
                            <Dialog
                              as="div"
                              className="fixed z-10 inset-0 overflow-y-auto"
                              onClose={setIsBrowser}
                            >
                              <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                                <Transition.Child
                                  as={Fragment}
                                  enter="ease-out duration-300"
                                  enterFrom="opacity-0"
                                  enterTo="opacity-100"
                                  leave="ease-in duration-200"
                                  leaveFrom="opacity-100"
                                  leaveTo="opacity-0"
                                >
                                  <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                                </Transition.Child>

                                <span
                                  className="hidden sm:inline-block sm:align-middle sm:h-screen"
                                  aria-hidden="true"
                                >
                                  &#8203;
                                </span>
                                <Transition.Child
                                  as={Fragment}
                                  enter="ease-out duration-300"
                                  enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                  enterTo="opacity-100 translate-y-0 sm:scale-100"
                                  leave="ease-in duration-200"
                                  leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                  leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                >
                                  <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:w-full sm:p-6">
                                    <div>
                                      <div className="mb-4">
                                        <p className='m-5 text-2xl text-center mb-16'>{bookAppointmentData?.doctorInfo?.doctorName}{" "}({bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName})</p>
                                      </div>
                                      {bookAppointmentData?.doctorInfo?.doctorName && (
                                        <div className="flex flex-row">
                                          <div className="w-1/2 ml-16 w-80	h-80">
                                            <Calendar
                                              onChange={handleDateChange}
                                              calendarType="US"
                                              className="rounded-lg shadow-lg border-none"
                                              tileClassName={({ date, view }) =>
                                                view === 'month' && date.getDay() === 0 ? 'text-red-500' : ''
                                              }
                                              minDate={new Date()} // Disable past dates
                                            />
                                          </div>

                                          <div className="w-2/3 ml-8">
                                            <p>
                                              <strong>Current Appointment Date & slot Time </strong>
                                              {moment(bookAppointmentData?.appointmentDate * 1000).format('DD-MM-YYYY')} & {bookAppointmentData?.appointmentSlot?.time}
                                            </p>
                                            <br />
                                            {loading ? (
                                              <Loader loading={loading} />
                                            ) :
                                              <>

                                                <strong>{moment(appointmentDateSelected)?.format("DD/MM/YYYY")}</strong><br />
                                                {availableDocSlots?.length ?
                                                  availableDocSlots?.map((slot: any, index: any) => (
                                                    <button
                                                      key={slot?.slotId}
                                                      className={`mt-2 py-2 px-4 mr-2 border border-primary-400 rounded w-18 ${selectedSlots?.slotId === slot?.slotId ? 'bg-primary-300 text-white' : 'bg-transparent text-primary-500'}`}
                                                      onClick={() => handleAvailableSlotChange(slot)}
                                                    >
                                                      {slot?.time}
                                                    </button>
                                                  )) : "No Slots Found For Selected Date"}</>}
                                          </div>


                                        </div>
                                      )}
                                    </div>

                                    <div className="flex flex-row justify-end">
                                      <div className="p-2 m-2 mt-5 sm:mt-6">
                                        <button
                                          type="button"
                                          className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                          onClick={() => {
                                            setShowModel(false);
                                          }}
                                        >
                                          Close
                                        </button>
                                      </div>
                                      <div className="p-2 m-2 mt-5 sm:mt-6">
                                        <button
                                          type="button"
                                          className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                                          onClick={confirmAlertHandler}
                                        >
                                          Submit
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </Transition.Child>
                              </div>

                            </Dialog>
                          </Transition.Root>
                        </>

                      )}
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
            {bookAppointmentData?.doctorInfo?.doctorId ? (
              <SelectedDoctotVisitDetailPopUp
                openState={openSelectDoctorPopUp}
                setOpenSelectDoctorPopUp={setOpenSelectDoctorPopUp}
                visitData={visitData}
                bookAppointmentData={bookAppointmentData}
                // selectedDoctorDetails={bookAppointmentData?.selectedDoctorDetails}
                // setSelectedDoctorDetails={setSelectedDoctorDetails}
                consultationDoctorData={consultationDoctorData}
                setConsultationDoctorData={setConsultationDoctorData}
              // consultationData={consultationData}
              // onItemSelected={onItemSelected}
              />
            ) : null}
              <GoBackPopUp open={openAlert} setOpen={setOpenAlert} handleSubmit={handleSubmit} />
          </div>
        </Dialog>
      </Transition.Root>
    </>

  );
}
