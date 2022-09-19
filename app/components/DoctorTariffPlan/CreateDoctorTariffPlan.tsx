// @ts-nocheck
import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import content from "../../services/content.service";
import doctorTariffPlanServices from "../../services/doctorTariffPlan.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";
import doctorTariffServices from "../../services/doctorTariff.service";
import AlertMesseages from "../Billing/AlertMesseages";
import Fuse from "fuse.js";

function CreateDoctorTariffPlan() {
  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getDate = (unix: any) => {
    const currentDate = new Date(unix);
    let currentDate1 = ("0" + currentDate.getDate()).slice(-2);
    let currentMonth = ("0" + (currentDate.getMonth() + 1)).slice(-2);
    let tempDate = `${currentDate.getFullYear()}-${currentMonth}-${currentDate1}`;
    return tempDate;
  };

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [allDoctorTariff, setAllDoctorTariff] = useState([]);
  const [editStatus] = useState(router.query?.editStatus);
  const [searchDoctorTariff, setSearchDoctorTariff] = useState([]);
  const [isViewMode, setIsViewMode] = useState(false);
  const [effectiveDateFrom, setEffectiveDateFrom] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [open, setOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [getAllDoctors, setGetAllDoctors] = useState([]);
  const [storeDoctorTariff, setStoreDoctorTariff] = useState([]);

  let doctorRateCardId = router.query?.doctorRateCardId;

  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;

  const getDoctorTariffPlan = async () => {
    setLoading(false);

    if (doctorRateCardId) {
      const getDoctorTariffById =
        await doctorTariffPlanServices.getDoctorTariffPlanById(
          doctorRateCardId
        );
      setAllDoctorTariff(getDoctorTariffById?.data?.getData?.doctorTariffs);
      setIsActive(getDoctorTariffById?.data?.getData?.isActive);

      setEffectiveDateFrom(
        editStatus === "true"
          ? getDoctorTariffById?.data?.getData?.effectiveDateFrom
          : null
      );
      reset({
        planName:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.getData?.doctorRateCardName
            : null,

        fromDate:
          editStatus === "true" || isViewMode === "true"
            ? getDate(getDoctorTariffById?.data?.getData?.effectiveDateFrom)
            : currentDate,
        toDate:
          editStatus === "true" || isViewMode === "true"
            ? getDate(getDoctorTariffById?.data?.getData?.effectiveDateTo)
            : currentDate,
      });
    } else {
      reset({
        rateCardName: "",

        fromDate: currentDate,
        toDate: currentDate,
      });
    }
    setLoading(false);
  };

  const getDoctors = async () => {
    const doctorList = await doctorTariffServices.getAllDoctorTariff();
    const getDocsFromApi = doctorList?.data?.getAllDoctorTariff;
    const passDocsToTariff = getDocsFromApi?.map((doc: any) => {
      let doctorSchema = {
        doctorId: doc?.doctorInfo?.doctorId,
        doctorName: doc?.doctorInfo?.doctorName,
        specialityInfo: doc?.specialityInfo,
        newVisitTariff: doc?.newVisitTariff,
        reviewVisitTariff: doc?.reviewVisitTariff,
        corporateNewVisitTariff: doc?.corporateNewVisitTariff,
        corporateReviewVisitTariff: doc?.corporateReviewVisitTariff,
        numberOfReviewDays: doc?.numberOfReviewDays,
        numberOfReviewsAllowed: doc?.numberOfReviewsAllowed,
      };
      return doctorSchema;
    });
    setGetAllDoctors(passDocsToTariff);
    setStoreDoctorTariff(passDocsToTariff);
  };

  useEffect(() => {
    getDoctorTariffPlan();
  }, [isViewMode]);
  useEffect(() => {
    if (router.query?.view) {
      setIsViewMode(router.query?.view);
    }
  }, [router.query?.view]);
  useEffect(() => {
    getDoctors();
  }, []);

  //==============================settingEffectiveDateFrom============================
  const settingEffectiveDateFrom = (e) => {
    setEffectiveDateFrom(e.target.value);
    reset({
      fromDate: currentDate,
    });
  };

  const onSubmit = (e: any) => {
    var d1 = new Date();
    var d2 = new Date(e.toDate);
    let d3 = new Date(e.fromDate);

    var toDateLessThanFromDate =
      d3.getDate() > d2.getDate() ||
      d3.getMonth() > d2.getMonth() ||
      d3.getFullYear() > d2.getFullYear();

    if (toDateLessThanFromDate) {
      setOpen(true);
      setAlertMessage("To date cannot be less than From date");
      return;
    }
    if (!allDoctorTariff.length) {
      setOpen(true);
      setAlertMessage("Add doctors against plan");
      return;
    }

    const passingSceham = {
      doctorRateCardName: e.planName,
      clientId: loggedInUser?.appId,
      // facilityInfo: {
      //   facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      //   facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      // },
      effectiveDateFrom: new Date(e.fromDate).getTime(),
      effectiveDateTo: new Date(e.toDate).getTime(),
      isActive: isActive,
      doctorTariffs: allDoctorTariff,
    };

    try {
      if (editStatus === "true") {
        doctorTariffPlanServices
          .updateDoctorTariffPlanById(passingSceham, doctorRateCardId)

          .then((res) => {
            if (res.data.status === "Success" && res.data.message === "OK") {
              setTimeout(() => {
                Router.push("../DoctorTariffPlan/getAllDoctorTariffPlan");
              });
            }
          });
      } else {
        doctorTariffPlanServices
          .createDoctorTariffPlan(passingSceham)
          .then((res) => {
            if (res.data.status === "Success" && res.data.message === "OK") {
              setTimeout(() => {
                Router.push("../DoctorTariffPlan/getAllDoctorTariffPlan");
              });
            }
          });
      }
    } catch (err) {
      console.log(err);
    }
  };

  //==============================getting doctorTariff data by search ==============================
  const searchItem = (e) => {
    const getDoctorTariffDataByText = async () => {
      if (e.target.value) {
        const doctorTariffData =
          await doctorTariffServices.getDoctorTariffBySearchText(
            e.target.value
          );
        setSearchDoctorTariff(doctorTariffData?.data?.doctorTariffList);
        const usingFuse = new Fuse(storeDoctorTariff, {
          keys: ["doctorName"],
          includeScore: false,
        });
        let result = usingFuse
          .search(e.target.value)
          .map((search) => search.item);
        setSearchDoctorTariff(result.length ? result : storeDoctorTariff);
      } else {
        setSearchDoctorTariff([]);
      }
    };
    getDoctorTariffDataByText();
  };

  //===========================adding doctorTariff to table function =================================

  const addDoctorTariffBySearch = (doctorTariff) => {
    let delconfirm;
    let tempAllSku = [...allDoctorTariff];
    tempAllSku
      ? tempAllSku.map((tableData) => {
          if (tableData?.doctorId === doctorTariff?.doctorId) {
            delconfirm = "same sku id";
            setOpen(true);
            setAlertMessage("You cant add same items");
          }
        })
      : null;
    delconfirm ? null : tempAllSku.push(doctorTariff);
    setAllDoctorTariff(tempAllSku);
  };

  //=================================deleting item from sku ========================================

  const deletIetem = (skus, e) => {
    e.preventDefault();

    let tempAllDoctorTariff = allDoctorTariff.filter(
      (list) => list?.doctorId !== skus?.doctorId
    );

    setAllDoctorTariff(tempAllDoctorTariff);
  };

  return (
    <>
      <div>
        {loading ? (
          loading && (
            <svg
              role="status"
              className="  flex justify-center m-auto  items-center w-8 h-screen text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
              viewBox="0 0 100 101"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                fill="currentColor"
              />
              <path
                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                fill="currentFill"
              />
            </svg>
          )
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
              <div className="mx-auto h-full">
                <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Doctor Rate Card Name
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                          />
                        )}
                        name="planName"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.planName && errors.planName.type === "required" && (
                        <p role="alert" className="text-red-500">
                          This is required
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-3">
                      <label className="block font-medium text-gray-500 font-bold">
                        Effective Date From
                      </label>
                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            // defaultValue={currentDate}
                            type="date"
                            min={
                              new Date().getFullYear() +
                              "-" +
                              ("0" + (new Date().getMonth() + 1)).slice(-2) +
                              "-" +
                              ("0" + new Date().getDate()).slice(-2)
                            }
                            // onChange={(e) => settingEffectiveDateFrom(e)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            disabled={isViewMode || editStatus === "true"}
                          />
                        )}
                        name="fromDate"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.fromDate && errors.fromDate.type === "required" && (
                        <p role="alert" className="text-red-500">
                          This is required
                        </p>
                      )}
                    </div>

                    <div className="col-span-3">
                      <label className="block font-medium text-gray-500 font-bold">
                        Effective Date To
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            // defaultValue={currentDate}
                            type="date"
                            min={
                              new Date(
                                effectiveDateFrom ? effectiveDateFrom : null
                              ).getFullYear() +
                              "-" +
                              (
                                "0" +
                                (new Date(
                                  effectiveDateFrom ? effectiveDateFrom : null
                                ).getMonth() +
                                  1)
                              ).slice(-2) +
                              "-" +
                              (
                                "0" +
                                new Date(
                                  effectiveDateFrom ? effectiveDateFrom : null
                                ).getDate()
                              ).slice(-2)
                            }
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            disabled={isViewMode}
                          />
                        )}
                        name="toDate"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.toDate && errors.toDate.type === "required" && (
                        <p role="alert" className="text-red-500">
                          This is required
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end sm:pr-4 lg:pr-6 ">
              <div className="flex m-4 items-center px-4 py-2 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                <input
                  id="Active"
                  name="Active"
                  type="checkbox"
                  disabled={isViewMode}
                  //   defaultChecked={true}
                  checked={isActive}
                  onClick={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4  text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />

                <label
                  htmlFor="Active"
                  className="ml-2 block text-sm text-gray-900"
                >
                  Active
                </label>
              </div>
            </div>

            <div className="mx-auto pt-3 sm:px-6 lg:px-8 ">
              <div className="mx-auto">
                <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                  <input
                    type="search"
                    className="form-control  shadow-lg  relative flex-auto mb-2 min-w-0 block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                    placeholder="Search Doctor"
                    aria-label="Search"
                    aria-describedby="button-addon2"
                    disabled={isViewMode}
                    onChange={(e) => searchItem(e)}
                  />

                  <ul role="list">
                    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                      <table className="min-w-full divide-y divide-gray-300">
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {searchDoctorTariff
                            ? searchDoctorTariff.map((doctorTariff: any) => {
                                console.log(doctorTariff, " data passsing");
                                return (
                                  <li
                                    key={doctorTariff?.doctorTariffId}
                                    onClick={() => {
                                      addDoctorTariffBySearch(doctorTariff);
                                    }}
                                    className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200 hover:bg-slate-300 active:bg-slate-300 focus:outline-none focus:ring focus:ring-slate-700"
                                  >
                                    <tr className="">
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <p>
                                          {doctorTariff?.doctorName} --
                                          {
                                            doctorTariff?.specialityInfo
                                              ?.specialityName
                                          }
                                        </p>
                                      </td>
                                    </tr>
                                  </li>
                                );
                              })
                            : null}
                        </tbody>
                      </table>
                    </div>
                  </ul>

                  <div
                    className="shadow m-auto  border-b  overflow-y-auto   border-gray-200 sm:rounded-lg w-full"
                    style={{ height: "500px" }}
                  >
                    {" "}
                    {allDoctorTariff?.length ? (
                      <table className="w-full divide-y  divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Doctor Name
                            </th>
                            <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Speciality Name
                            </th>
                            <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Review Days
                            </th>

                            <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Reviews Allowed
                            </th>
                            {/* <th
                              scope="col"
                              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              Tariff Details
                            </th> */}
                            {isViewMode ? null : (
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Delete
                              </th>
                            )}
                          </tr>
                        </thead>

                        <tbody className="bg-white divide-y  divide-gray-200">
                          {allDoctorTariff.map((context: any, idx: any) => {
                            return (
                              <tr key={context.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {context?.doctorName}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {context?.specialityInfo?.specialityName}
                                </td>
                                <td className="px-6 py-4  text-sm text-gray-500 break-all">
                                  {context?.numberOfReviewDays}
                                </td>

                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {context?.numberOfReviewsAllowed}
                                </td>
                                {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  <input
                                    type="number"
                                    disabled={isViewMode}
                                    value={context?.itemInfo?.itemQuantity || 1}
                                    className="w-20 py-1 px-2 rounded-lg"
                                    onChange={(e: any) =>
                                      setQuantity(e, context)
                                    }
                                  />
                                </td> */}
                                {isViewMode ? null : (
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <button
                                      disabled={isViewMode}
                                      onClick={(e) => deletIetem(context, e)}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end mb-5 pr-4">
              {isViewMode ? (
                <button
                  onClick={() => {
                    Router.push({
                      pathname: "/billing/rateCardList",
                    });
                  }}
                  className=" flex m-4  py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Go Back
                </button>
              ) : (
                <button
                  type="submit"
                  className=" flex m-4  py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Submit
                </button>
              )}
            </div>
          </form>
        )}
      </div>
      <div>
        <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
      </div>
    </>
  );
}

export default CreateDoctorTariffPlan;
