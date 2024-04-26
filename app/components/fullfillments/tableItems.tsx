//@ts-nocheck
import { Fragment, useEffect, useState } from "react";
import TrackingDialogModal from "../dailogModals/trackingDialogModal";
import { Status } from "../../constants/orders.constants";
import FullfillmentSlider from "./fullFillmentsSlider";
import { Sku_Type } from "../../models/MedexSku";
import ConsultationForm from "../Billing/ConsultationForm";
import {
  medexFulfillmentDisplayName,
  MedexFulfillmentStatus,
  MedexOrderType, ahllServiceTypes, OrderType,
} from "../../models/MedexOrder";
import fulfillmentService from "../../services/fulfillment.service";
import ordersService from "../../services/orders.service";
import iamService from "../../services/iam.service";
import DailogBox from "../Billing/DailogBox";
import moment from "moment";
import { Dialog, Transition } from "@headlessui/react";
import { toast } from "react-toastify";
import Loader from "../Billing/Loader";
import FacilitySelectionPopup from "../Utility/FacilitySelectionPopup";

const TableList = ({  orderId, showUpdate,loading, setLoading }: any) => {
  // const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [fulfillmentData, setFulfillmentData] = useState([]);

  const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
  const [statusesArray, setStatusesArray] = useState<any>();
  const [viewPackage, setViewPackage] = useState<any>(false);
  const [openConsultation, setOpenConsultation] = useState(false);
  const [isFacilityModalOpen, setIsFacilityModalOpen] = useState(false);
  const [selectedFulfillment, setSelectedFulfillment] = useState<any>(null);
  const [consultationData, setConsultationData] = useState<any>({});
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [open, setOpen] = useState(false);
  const [loadingFulfilments, setLoadingFulfilments] = useState(false)

  const [fulfillment, setFulfillment] = useState("");
  const [selectedValue, setSelectedValue] = useState<any>();
  const [subStatus, setSubStatus] = useState<any>();
  const [show, setShow] = useState(false);
  const showSlider = (e: any) => {
    setShow(true);
  };
  const orderData = async (objOrderId) => {
    if(objOrderId){
      setLoadingFulfilments(true)
      setFulfillmentData(() => []);
      const data = await fulfillmentService.getFulfillmentByOrderId(objOrderId);
      console.log(`objOrderId`,objOrderId,data?.data?.fullfillmentData?.length)
      setFulfillmentData([...data?.data?.fullfillmentData]);
      setLoadingFulfilments(false)
    }
    
  };
  useEffect(()=>{
    orderData(orderId)
  },[orderId])
  const ViewOrder = () => {
    fulfillmentService
      .getFulfillmentDetails(fulfillment?.fulfillmentId)
      .then((response: any) => {
        setFulfillment(response?.data?.fulfillment ?? {});
      })
      .catch((err) => {
        const message = `Error Fetching com fulfillment`;
        console.log(message, err);
        toast.error(message);
      });
  };
  const UpdateOrder = () => {
    const body = {
      status: selectedValue,
      subStatus,
    };
    setSubStatus("");
    fulfillmentService
      .updateFulfillmentStatus(fulfillment?.fulfillmentId, body)
      .then((response: any) => {
        toast.success(response?.data?.message);
        ViewOrder();
        orderData(orderId);
        // location.reload()
      })
      .catch((err) => {
        const message = `Error Updating fulfillment status`;
        console.log(message, err);
        toast.error(message);
      });
    setOpen(false);
    // location.reload()
  };
  // const openItemDetails = () => {
  //     if (viewPackage == false) {
  //         setViewPackage(true)
  //         // scrollToBottom();
  //     }
  //     else setViewPackage(false)
  // }
  const openDailog = (items: any) => {
    setOpen(true);
    setFulfillment(items);
  };
  const openItemTrackDailog = (item: any) => {
    let statusesObj: any = {
      created: [],
      confirmed: [],
      inProgress: [],
      fulfilled: [],
      cancelled: [],
      notFulfilled: []
    };

    item?.statusLog?.forEach((logObj: any) => {
      if (logObj?.status === Status.CREATED) {
        statusesObj.created.push(logObj);
      } else if (logObj?.status === Status.CONFIRMED) {
        statusesObj.confirmed.push(logObj);
      } else if (logObj?.status === Status.IN_PROGRESS) {
        statusesObj.inProgress.push(logObj);
      } else if (logObj?.status === Status.FULFILLED) {
        statusesObj.fulfilled.push(logObj);
      } else if (logObj?.status === Status.NOT_FULFILLED) {
        statusesObj.notFulfilled.push(logObj);
      } else if (logObj?.status === Status.CANCELLED) {
        statusesObj.cancelled.push(logObj);
      }
    });
    setStatusesArray(statusesObj);
  };
  const onItemSelected = async (items: any) => {
    let careProviderInfo = {
      careProviderName: items?.doctorName,
      careProviderId: items?.doctorId,
      specialityInfo: {
        specialityName: items?.specialityInfo?.specialityName,
        specialityId: items?.specialityInfo?.specialityId,
      },
      visitType: items?.typeOfVisit,
    };
    


    let configuration = null;
    const order = await ordersService.getOrderByOrderId(orderId, fulfillmentData?.facilityInfo?.facilityId);
    if (items?.serviceType === ahllServiceTypes?.AHLL_MER && order?.data?.order?.orderType === OrderType.CORPORATE_AGREEMENT) {
      // Get order to read employerInfo
     
      // Get employer to attach configuration key to encounter
      const employer = await iamService.getEmployerByEmployerId(order?.data?.order?.employerInfo?.employerId);
      if (employer?.data?.employer?.merCasesheetInfo) {
        configuration = {
          casesheetOverrideId: employer?.data?.employer?.merCasesheetInfo?.casesheetId
        }
      }

    } else if (careProviderInfo?.specialityInfo?.specialityId) {
      // Get speciality info to attach configuration key to encounter
      const speciality = await iamService.getSpecialityBySpecialityId(careProviderInfo?.specialityInfo?.specialityId);
      if (speciality?.data?.speciality?.casesheetInfo?.casesheetId) {
        configuration = {
          casesheetOverrideId: speciality?.data?.speciality?.casesheetInfo?.casesheetId
        }
      }
    }
    // const encounterData = await this.fulfillmentService.createEncounterForItem(fulfillment, encounterConfiguration);
    // encounterId = encounterData.encounterId;

    let objcareProviderInfo = { careProviderInfo: careProviderInfo, configuration: configuration };

    const isTransferred = consultationData?.itemInfo?.careProviderInfo?.careProviderId ? true : false;
    try{
      await ordersService.updateCareProvider(
        consultationData?.orderInfo?.orderId,
        consultationData?.lineItemInfo?.lineItemId,
        consultationData?.itemInfo?.itemId,
        consultationData?.fulfillmentId,
        careProviderInfo,
        configuration,
        isTransferred
      )
      setTitleDatavalue("Updated Successfully");
      setShowDialog(true);
      orderData(orderId);
    }catch(err) {
      const message = `Error Updating Care Provider`;
      console.log(message, err);
      toast.error(message);
    }

    /*
    ordersService
      .updateConsultionInfo(
        consultationData?.orderInfo?.orderId,
        consultationData?.lineItemInfo?.lineItemId,
        consultationData?.itemInfo?.itemId,
        objcareProviderInfo
      )
      .then((res) => {
        if (res?.data?.status === "Success") {
          fulfillmentService
            .addDoctorInfoToFulfillment(
              consultationData?.fulfillmentId,
              objcareProviderInfo
            )
            .then((res) => {
              if (res?.data?.status === "Success") {
                setTitleDatavalue("Updated Successfully");
                setShowDialog(true);
                orderData(orderId);
              }
            });
        }
      });*/
  };
  return (
    <>
      <div>
        <DailogBox
          open={showDialog}
          setOpen={setShowDialog}
          titleDataValue={titleDataValue}
        />
      </div>
      <ConsultationForm
        open={openConsultation}
        setOpen={setOpenConsultation}
        consultationData={consultationData}
        onItemSelected={onItemSelected}
      />
      <div className="flex justify-between pl-2 pb-2 border-t">
        <span className="text-ms text-gray-700 font-semibold m-2 pt-2">
          Fulfillment:
        </span>
        <div
          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
          data-tip="Reload"
        >
          <button
            type="submit"
            onClick={(e) => orderData(orderId)}
            className={
              "inline-flex items-center px-4 py-2 mr-6 mt-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            }
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
              />
            </svg>
          </button>
        </div>
      </div>
      {
        selectedFulfillment? <FacilitySelectionPopup isFacilityModalOpen={isFacilityModalOpen} setIsFacilityModalOpen={setIsFacilityModalOpen} selectedFulfillment={selectedFulfillment} setSelectedFulfillment={setSelectedFulfillment}/>:null
      }
     

      <div className="flex flex-col border max-h-auto  overflow-hidden p-4 mb-4">
        <div className="overflow-x-auto scrollbar-hide sm:-mx-6 lg:-mx-8">
          <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-background">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                    >
                      S.NO
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      Item Name
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      Item Code
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      Group
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      Track
                    </th>
                    {showUpdate ? <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      Update
                    </th> : null}
                    
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      TAT
                    </th>
                  </tr>
                </thead>
                {loading ? <Loader loading={loading}/> : 
                <tbody className="bg-white divide-y divide-gray-200">
                {fulfillmentData
                  ? fulfillmentData?.map((items: any, idx: any) =>
                      items?.itemInfo?.itemType === "package" ? (
                        items?.itemInfo?.inclusions?.map(
                          (res: any, idx: any) => (
                            <tr key={idx}>
                              <td className="p-4  py-3 whitespace-nowrap text-sm text-gray-500">
                                {idx + 1}
                              </td>
                              <td className="px-2 py-4 break-words w-96 text-sm text-gray-500">
                                {res?.itemName}
                                {res?.itemType === "consultation" ? (
                                  <div>
                                    <button
                                      onClick={(e) => {
                                        setOpenConsultation(true);
                                        setConsultationData(res);
                                      }}
                                      className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                                    >
                                      Select Doctor
                                    </button>
                                  </div>
                                ) : (
                                  ""
                                )}
                              </td>
                              <td className="px-2 py-4 break-words w-96 text-sm text-gray-500">
                                {res?.itemCode ? res?.itemCode : "--"}
                              </td>

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.group?.groupId}
                              </td>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {res?.status}
                              </td>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div className="flex">
                                  <button
                                    onClick={(e) => {
                                      showSlider(e);
                                      setSelectedTrackingItem(res);
                                      openItemTrackDailog(res);
                                    }}
                                    className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                                  >
                                    Track Fulfillment
                                  </button>
                                </div>
                              </td>
                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {/* {(items?.statuslog?.[1]?.updatedAt -items?.statuslog?.[0]?.updatedAt)} */}
                              </td>

                              {/* <div ref={itemInfoEndRef} /> */}
                            </tr>
                          )
                        )
                      ) : (
                        <tr key={idx}>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="px-2 py-4 break-words w-96  text-sm text-gray-500">
                            {items?.itemInfo?.itemName}
                            {(
                              items?.lineItemInfo?.lineItemType === Sku_Type.PACKAGE &&
                              [
                                ahllServiceTypes.AHLL_LAB_TEST_SAMPLE_COLLECTION,
                                ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION,
                                ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION
                              ].includes(items?.itemInfo?.serviceType)
                            ) && (
                              <div style={{"display":"flex", "flex-direction": "column", "width": "50%"}}>
                                    <span style={{"font-family": '"Lucida Console", "Courier New", monospace', "font-wieght": "500"}}>
                                      {
                                        items?.facilityInfo?.facilityName
                                      }
                                    </span>
                                    <button onClick={(e) => {
                                        setSelectedFulfillment(items)
                                        setIsFacilityModalOpen(true);
                                      }} className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2">
                                      Transfer Facility
                                    </button>
                              </div>
                            ) }
                            {(items?.itemInfo?.itemType ===
                              Sku_Type.CONSULTATION &&
                              items?.orderInfo?.orderType ===
                                MedexOrderType.CORPORATE_AGREEMENT) ||
                            (items?.itemInfo?.itemType ===
                              Sku_Type.CONSULTATION &&
                              items?.orderInfo?.orderType ===
                                MedexOrderType.RETAIL) ? (
                              <div>
                               
                                {items?.itemInfo?.careProviderInfo
                                  ?.careProviderName ? (
                                  <div style={{"display":"flex", "flex-direction": "column", "width": "50%"}}>
                                    
                                    <span style={{"font-family": '"Lucida Console", "Courier New", monospace', "font-wieght": "500"}}>
                                      {
                                        items?.itemInfo?.careProviderInfo
                                          ?.careProviderName
                                      }
                                    </span>
                                    {(showUpdate && items?.status === MedexFulfillmentStatus.INPROGRESS) && 
                                    <button
                                      onClick={(e) => {
                                        setOpenConsultation(true);
                                        setConsultationData(items);
                                      }}
                                      className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                                    >
                                      Transfer Doctor
                                    </button>}
                                  </div>
                                  
                                ) :  ((showUpdate && items?.status === MedexFulfillmentStatus.INPROGRESS) && <button
                                onClick={(e) => {
                                  setOpenConsultation(true);
                                  setConsultationData(items);
                                }}
                                className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                              >
                                Select Doctor
                              </button>)
                              }
                              </div>
                            ) : (items?.itemInfo?.itemType ===
                                Sku_Type.CONSULTATION &&
                                items?.orderInfo?.orderType ===
                                  MedexOrderType.CORPORATE_AGREEMENT) ||
                              (items?.itemInfo?.itemType ===
                                Sku_Type.CONSULTATION &&
                                items?.orderInfo?.orderType ===
                                  MedexOrderType.RETAIL) ? (
                              <div>
                                Doctor{" "}
                                <span>
                                  {
                                    items?.itemInfo?.careProviderInfo
                                      ?.careProviderName
                                  }
                                </span>
                              </div>
                            ) : (
                              ""
                            )}
                          </td>
                          <td className="px-2 py-4 break-words w-96 text-sm text-gray-500">
                            {items?.itemInfo?.itemCode
                              ? items?.itemInfo?.itemCode
                              : "--"}
                          </td>

                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {items?.itemInfo?.group?.groupName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            <span
                              className={
                                items?.status ===
                                MedexFulfillmentStatus.CREATED
                                  ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                  : items?.status ===
                                    MedexFulfillmentStatus.INPROGRESS
                                  ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                  : items?.status ===
                                    MedexFulfillmentStatus.FULFILLED
                                  ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                  : items?.status ===
                                    MedexFulfillmentStatus.CANCELLED
                                  ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                  : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                              }
                            >
                              {medexFulfillmentDisplayName(items?.status)}
                            </span>
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div className="flex">
                              <button
                                onClick={(e) => {
                                  showSlider(e);
                                  setSelectedTrackingItem(items);
                                  openItemTrackDailog(items);
                                }}
                                className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                              >
                                Track
                              </button>
                            </div>
                          </td>
                          {showUpdate?
                        <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex">
                          <button
                            onClick={(e) => openDailog(items)}
                            className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                          >
                            Update
                          </button>
                        </div>
                      </td>  : null
                        }
                          
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {/* {(items?.statuslog?.[1]?.updatedAt -items?.statuslog?.[0]?.updatedAt)} */}
                          </td>

                          {/* <div ref={itemInfoEndRef} /> */}
                        </tr>
                      )
                    )
                  : null}
              </tbody>
                }
                
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="relative top-0 right-0">
        <Transition.Root show={open} as={Fragment}>
          <Dialog
            as="div"
            className="fixed z-30 inset-0 overflow-y-auto"
            onClose={() => {
              setOpen(false);
              setSelectedValue("");
              setSubStatus("");
            }}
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

              {/* This element is to trick the browser into centering the modal contents. */}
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
                <div className="relative inline-block align-bottom bg-white rounded-lg text-left w-[36rem] overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle">
                  <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t bg-surface">
                    <div className="text-xl items-center ml-1 justify-center font-medium leading-normal text-gray-800">
                      Update Fulfillment Status
                    </div>
                    <button
                      type="button"
                      className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                      onClick={() => {
                        setOpen(false);
                        setSelectedValue("");
                        setSubStatus("");
                      }}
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
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 p-6">
                    <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                      Fulfillment Status:
                    </div>
                    <div className="font-normal text-gray-600 -ml-20 capitalize text-md tracking-wide">
                      {" " + fulfillment?.status}
                    </div>
                    {fulfillment ? (
                      <>
                        <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                          Sub Status:
                        </div>
                        <div className="font-normal flex flex-col text-gray-600 -ml-20 capitalize text-md tracking-wide">
                          {fulfillment?.statusLog ? (
                            <>
                              <div>
                                {fulfillment?.statusLog?.length > 0 &&
                                fulfillment?.statusLog[
                                  fulfillment?.statusLog?.length - 1
                                ].subStatus
                                  ? `${
                                      fulfillment?.statusLog[
                                        fulfillment?.statusLog?.length - 1
                                      ].subStatus
                                    }`
                                  : null}
                              </div>
                              <div>
                                {fulfillment?.statusLog?.length > 0 &&
                                fulfillment?.statusLog[
                                  fulfillment?.statusLog?.length - 1
                                ].updatedAt
                                  ? `${moment
                                      .unix(
                                        fulfillment?.statusLog[
                                          fulfillment?.statusLog?.length - 1
                                        ].updatedAt
                                      )
                                      .format("lll")}`
                                  : ""}
                              </div>
                            </>
                          ) : (
                            "-"
                          )}
                        </div>
                      </>
                    ) : null}
                    <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
                      Change Status:
                    </div>
                    <div>
                      <select
                        defaultValue={Status.DEFAULT}
                        onChange={(e: any) => {
                          setSelectedValue(e.target.value);
                          setSubStatus("");
                        }}
                        className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                        aria-label="Default select example"
                      >
                        <option value={Status.DEFAULT}>Choose Status</option>

                        {fulfillment?.status == Status.IN_PROGRESS ||
                        fulfillment?.status == Status.FULFILLED ||
                        fulfillment?.status == Status.CANCELLED ? null : (
                          <option value={Status.CREATED}>Created</option>
                        )}

                        {fulfillment?.status == Status.FULFILLED ||
                        fulfillment?.status == Status.CANCELLED ? null : (
                          <option value={Status.IN_PROGRESS}>
                            In Progress
                          </option>
                        )}

                        {fulfillment?.status == Status.CANCELLED ? null : (
                          <option value={Status.FULFILLED}>Fulfilled</option>
                        )}

                        {fulfillment?.status == Status.FULFILLED ? null : (
                          <>
                            <option value={Status.CANCELLED}>Cancelled</option>
                          </>
                        )}
                      </select>
                    </div>
                    <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
                      Enter Sub Status
                      {fulfillment?.status == selectedValue ? (
                        <span className="text-red-800 text-bold">*</span>
                      ) : null}
                    </div>

                    <div className="text-lg">
                      <input
                        value={subStatus}
                        onChange={(e: any) => {
                          setSubStatus(e.target.value);
                        }}
                        className=" appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                        type="text"
                      />
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      disabled={
                        !selectedValue || selectedValue == Status.DEFAULT
                          ? true
                          : fulfillment?.status == selectedValue
                          ? subStatus && subStatus?.length > 0
                            ? false
                            : true
                          : false
                      }
                      type="submit"
                      className="w-full disabled:opacity-50 inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                      onClick={UpdateOrder}
                    >
                      Update
                    </button>

                    <button
                      type="button"
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                      onClick={() => {
                        setOpen(false);
                        setSelectedValue("");
                        setSubStatus("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </Transition.Child>
            </div>
          </Dialog>
        </Transition.Root>
      </div>

      <FullfillmentSlider
        show={show}
        setShow={setShow}
        selectedTrackingItem={selectedTrackingItem}
        statusesArray={statusesArray}
      />
    </>
  );
};
export default TableList;
