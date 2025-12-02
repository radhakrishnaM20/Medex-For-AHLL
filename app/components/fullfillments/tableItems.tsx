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
  MedexOrderType,
  ahllServiceTypes,
  OrderType,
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
import UpdateFulfillmentModal from "./FulfillmentUpdateModal";
import { RootState } from "../../redux/store";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";

const TableList = ({ orderId, showUpdate, loading, setLoading }: any) => {
  const [manualEntry, setManualEntry] = useState<any>({
    allowUpload: false,
    allowModify: false,
  });
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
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
  const [loadingFulfilments, setLoadingFulfilments] = useState(false);

  const [fulfillment, setFulfillment] = useState("");
  const [selectedValue, setSelectedValue] = useState<any>();
  const [subStatus, setSubStatus] = useState<any>();
  const [show, setShow] = useState(false);
  const showSlider = (e: any) => {
    setShow(true);
  };
  const orderData = async (objOrderId) => {
    if (objOrderId) {
      setLoadingFulfilments(true);
      setFulfillmentData(() => []);
      const data = await fulfillmentService.getFulfillmentByOrderId(objOrderId);
      // console.log(`objOrderId`, objOrderId, data?.data?.fullfillmentData?.length)
      setFulfillmentData([...data?.data?.fullfillmentData]);
      setLoadingFulfilments(false);
    }
  };
  useEffect(() => {
    orderData(orderId);
  }, [orderId]);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      let fulfillInfo: any =
        preferneces.preferenceInfo.fullfillment.fulfillmentPage.config;
      setManualEntry((prev: any) => ({
        ...prev,
        allowUpload: fulfillInfo?.isUploadDocFulfillmentEnable || false,
        allowModify: fulfillInfo?.isModifyFulfillmentEnable || false,
      }));
    }
  };

  const ViewOrder = () => {
    fulfillmentService
      .getFulfillmentDetails(fulfillment?.fulfillmentId)
      .then((response: any) => {
        setFulfillment(response?.data?.fulfillment ?? {});
      })
      .catch((err) => {
        const message = `Error Fetching com fulfillment`;
        // console.log(message, err);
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
        // console.log(message, err);
        toast.error(message);
      });
    setOpen(false);
    // location.reload()
  };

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
      notFulfilled: [],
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
    // debugger;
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
    const order = await ordersService.getOrderByOrderId(
      orderId,
      fulfillmentData?.facilityInfo?.facilityId
    );
    if (
      items?.serviceType === ahllServiceTypes?.AHLL_MER &&
      order?.data?.order?.orderType === OrderType.CORPORATE_AGREEMENT
    ) {
      // Get order to read employerInfo

      // Get employer to attach configuration key to encounter
      const employer = await iamService.getEmployerByEmployerId(
        order?.data?.order?.employerInfo?.employerId
      );
      if (employer?.data?.employer?.merCasesheetInfo) {
        configuration = {
          casesheetOverrideId:
            employer?.data?.employer?.merCasesheetInfo?.casesheetId,
        };
      }
    } else if (careProviderInfo?.specialityInfo?.specialityId) {
      // Get speciality info to attach configuration key to encounter
      const speciality = await iamService.getSpecialityBySpecialityId(
        careProviderInfo?.specialityInfo?.specialityId
      );
      if (speciality?.data?.speciality?.casesheetInfo?.casesheetId) {
        configuration = {
          casesheetOverrideId:
            speciality?.data?.speciality?.casesheetInfo?.casesheetId,
        };
      }
    }

    let objcareProviderInfo = {
      careProviderInfo: careProviderInfo,
      configuration: configuration,
    };

    const isTransferred = consultationData?.itemInfo?.careProviderInfo
      ?.careProviderId
      ? true
      : false;
    try {
      await ordersService.updateCareProvider(
        consultationData?.orderInfo?.orderId,
        consultationData?.lineItemInfo?.lineItemId,
        consultationData?.lineItemInfo?.lineItemType !==
          Sku_Type?.CONSULTATION &&
          consultationData?.lineItemInfo?.lineItemType !== Sku_Type?.PROCEDURE
          ? consultationData?.itemInfo?.itemId
          : null,
        consultationData?.fulfillmentId,
        careProviderInfo,
        configuration,
        isTransferred
      );
      setTitleDatavalue("Updated Successfully");
      setShowDialog(true);
      orderData(orderId);
    } catch (err) {
      const message = `Error Updating Care Provider`;
      // console.log(message, err);
      toast.error(message);
    }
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
      {openConsultation === true ? (
        <ConsultationForm
          open={openConsultation}
          setOpen={setOpenConsultation}
          consultationData={consultationData}
          onItemSelected={onItemSelected}
        />
      ) : null}

      <div className="flex justify-between pl-2 pb-2 border-t">
        <span className="text-base text-gray-700 font-semibold m-2 ml-0 pt-2">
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
      {selectedFulfillment ? (
        <FacilitySelectionPopup
          isFacilityModalOpen={isFacilityModalOpen}
          setIsFacilityModalOpen={setIsFacilityModalOpen}
          selectedFulfillment={selectedFulfillment}
          setSelectedFulfillment={setSelectedFulfillment}
        />
      ) : null}

      <div className="flex flex-col border max-h-auto  overflow-hidden py-2">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="align-middle inline-block min-w-full px-2">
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
                    {showUpdate ? (
                      <th
                        scope="col"
                        className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                      >
                        Update
                      </th>
                    ) : null}

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium  tracking-wider uppercase"
                    >
                      TAT
                    </th>
                  </tr>
                </thead>
                {loading ? (
                  <Loader loading={loading} />
                ) : (
                  <tbody className="bg-white divide-y divide-gray-200">
                    {fulfillmentData
                      ? fulfillmentData?.map((items: any, idx: any) =>
                          items?.itemInfo?.itemType === Sku_Type?.PACKAGE ||
                          items?.itemInfo?.itemType ===
                            Sku_Type?.PROHEALTH_PACKAGE ? (
                            items?.itemInfo?.inclusions?.map(
                              (res: any, idx: any) => (
                                <tr key={idx}>
                                  <td className="p-4  py-3 whitespace-nowrap text-sm text-gray-500">
                                    {idx + 1}
                                  </td>
                                  <td className="px-2 py-4 break-words w-96 text-sm text-gray-500">
                                    {res?.itemName}
                                    {res?.itemType === Sku_Type?.CONSULTATION ||
                                    res?.itemType === Sku_Type?.PROCEDURE ? (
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
                                {(items?.lineItemInfo?.lineItemType ===
                                  Sku_Type.PACKAGE ||
                                  items?.lineItemInfo?.lineItemType ===
                                    Sku_Type.PROHEALTH_PACKAGE) &&
                                  [
                                    ahllServiceTypes.AHLL_LAB_TEST_SAMPLE_COLLECTION,
                                    ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION,
                                    ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION,
                                  ].includes(items?.itemInfo?.serviceType) && (
                                    <div
                                      style={{
                                        display: "flex",
                                        "flex-direction": "column",
                                        width: "50%",
                                      }}
                                    >
                                      <span
                                        style={{
                                          "font-family":
                                            '"Lucida Console", "Courier New", monospace',
                                          "font-wieght": "500",
                                        }}
                                      >
                                        {items?.facilityInfo?.facilityName}
                                      </span>
                                      <button
                                        onClick={(e) => {
                                          setSelectedFulfillment(items);
                                          setIsFacilityModalOpen(true);
                                        }}
                                        className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                                      >
                                        Transfer Facility
                                      </button>
                                    </div>
                                  )}
                                {items?.itemInfo?.itemType ===
                                  Sku_Type.CONSULTATION ||
                                items?.itemInfo?.itemType ===
                                  Sku_Type.PROCEDURE ? (
                                  <div>
                                    {items?.itemInfo?.careProviderInfo
                                      ?.careProviderName ? (
                                      <div
                                        style={{
                                          display: "flex",
                                          "flex-direction": "column",
                                          width: "50%",
                                        }}
                                      >
                                        <span
                                          style={{
                                            "font-family":
                                              '"Lucida Console", "Courier New", monospace',
                                            "font-wieght": "500",
                                          }}
                                        >
                                          {
                                            items?.itemInfo?.careProviderInfo
                                              ?.careProviderName
                                          }
                                        </span>
                                        {showUpdate &&
                                          items?.status ===
                                            MedexFulfillmentStatus.INPROGRESS &&
                                          (items?.lineItemInfo?.lineItemType ===
                                            Sku_Type.PACKAGE ||
                                            items?.lineItemInfo
                                              ?.lineItemType ===
                                              Sku_Type.PROHEALTH_PACKAGE) && (
                                            <button
                                              onClick={(e) => {
                                                setOpenConsultation(true);
                                                setConsultationData(items);
                                              }}
                                              className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                                            >
                                              Transfer Doctor
                                            </button>
                                          )}
                                      </div>
                                    ) : (
                                      showUpdate &&
                                      items?.status ===
                                        MedexFulfillmentStatus.INPROGRESS && (
                                        <button
                                          onClick={(e) => {
                                            setOpenConsultation(true);
                                            setConsultationData(items);
                                          }}
                                          className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                                        >
                                          Select Doctor
                                        </button>
                                      )
                                    )}
                                  </div>
                                ) : items?.itemInfo?.itemType ===
                                    Sku_Type.CONSULTATION ||
                                  items?.itemInfo?.itemType ===
                                    Sku_Type.PROCEDURE ? (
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
                              {showUpdate ? (
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                  <div className="flex">
                                    <button
                                      onClick={(e) => openDailog(items)}
                                      className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-600 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-500 rounded shadow mr-2"
                                    >
                                      Update
                                    </button>
                                  </div>
                                </td>
                              ) : null}

                              <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                                {/* {(items?.statuslog?.[1]?.updatedAt -items?.statuslog?.[0]?.updatedAt)} */}
                              </td>

                              {/* <div ref={itemInfoEndRef} /> */}
                            </tr>
                          )
                        )
                      : null}
                  </tbody>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>
      <UpdateFulfillmentModal
        open={open}
        setOpen={setOpen}
        manualEntry={manualEntry}
        fulfillmentInfo={fulfillment}
        viewOrder={ViewOrder}
        orderData={orderData}
      />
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
