// @ts-nocheck
import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/router";
import doctorTariffServices from "../../services/doctorTariff.service";
import { useAppSelector } from "../../redux/hooks";
import DailogBox from "../Billing/DailogBox";
import Router from "next/router";

function CreateDoctorTariff() {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    reset,
    register,
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [editStatus] = useState(router.query?.editStatus);
  const [isViewMode, setIsViewMode] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let doctorTariffId = router.query?.doctorTariffId;
  console.log(router.query?.doctorTariffId, "edit status");

  const getDoctorTariffData = async () => {
    setLoading(false);

    if (doctorTariffId) {
      const getDoctorTariffById =
        await doctorTariffServices.getDoctorTariffByDoctorTariffId(
          doctorTariffId
        );

      reset({
        doctorName:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff?.doctorInfo?.doctorName
            : null,
        specialityName:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff?.specialityInfo
                ?.specialityName
            : null,

        newVisit:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff?.newVisitTariff
            : null,
        reviewVisit:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff?.reviewVisitTariff
            : null,
        corporateNewVisit:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff?.corporateNewVisitTariff
            : null,
        corporateReviewVisit:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff
                ?.corporateReviewVisitTariff
            : null,
        reviewDays:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff?.numberOfReviewDays
            : null,

        reviewsAllowed:
          editStatus === "true" || isViewMode === "true"
            ? getDoctorTariffById?.data?.doctorTariff?.numberOfReviewsAllowed
            : null,
      });
    } else {
      reset({
        doctorName: "",
        specialityName: "",
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    getDoctorTariffData();
  }, [isViewMode]);
  useEffect(() => {
    if (router.query?.view) {
      setIsViewMode(router.query?.view);
    }
  }, [router.query?.view]);

  const onSubmit = async (e: any) => {
    console.log(e, "value from form");

    const passValues = {
      clientId: loggedInUser?.appId,
      doctorInfo: {
        doctorId: null,
        doctorName: e.doctorName,
      },
      specialityInfo: {
        specialityId: null,
        specialityName: e.specialityName,
      },
      newVisitTariff: e.newVisit,
      reviewVisitTariff: e.reviewVisit,
      corporateNewVisitTariff: e.corporateNewVisit,
      corporateReviewVisitTariff: e.corporateReviewVisit,
      numberOfReviewDays: e.reviewDays,
      numberOfReviewsAllowed: e.reviewsAllowed,
      facilityInfo: {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      },
    };

    try {
      if (editStatus === "true") {
        await doctorTariffServices
          .updateDoctorTariffByDoctorTariffId(
            passValues,
            router.query?.doctorTariffId
          )
          .then((res) => {
            if (res.data.status === "Success" && res.data.message === "OK") {
              setTimeout(() => {
                setTitleDatavalue("Updated Successfully");
                setOpen(true);
                Router.push("../DoctorTariff/getAllDoctorTariff");
              });
            }
          });
      } else {
        await doctorTariffServices
          .createDoctorTariff(passValues)
          .then((res) => {
            if (res.data.status === "Success" && res.data.message === "OK") {
              setTitleDatavalue("Created Successfully");
              setOpen(true);
              Router.push("../DoctorTariff/getAllDoctorTariff");
            }
          });
      }
    } catch (err) {
      console.log(err);
    }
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
                        Doctor Tariff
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
                        name="doctorName"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.doctorName &&
                        errors.doctorName.type === "required" && (
                          <p role="alert" className="text-red-500">
                            Doctor Name is required
                          </p>
                        )}
                    </div>
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        speciality Name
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
                        name="specialityName"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.specialityName &&
                        errors.specialityName.type === "required" && (
                          <p role="alert" className="text-red-500">
                            Speciality-Name is required
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        New Visit Tariff
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            type="number"
                            {...register("newVisit", {
                              min: 0,
                              required: true,
                            })}
                          />
                        )}
                        name="newVisit"
                        control={control}
                        rules={{ required: true }}
                        type="number"
                      />

                      {errors.newVisit && (
                        <p role="alert" className="text-red-500">
                          Enter valid new visit tarrif
                        </p>
                      )}
                    </div>
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Review Visit Tariff
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            type="number"
                            {...register("reviewVisit", {
                              min: 0,
                              required: true,
                            })}
                          />
                        )}
                        name="reviewVisit"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.reviewVisit && (
                        <p role="alert" className="text-red-500">
                          Enter valid review visit tariff
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Corporate New Visit Tariff
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            type="number"
                            {...register("corporateNewVisit", {
                              min: 0,
                              required: true,
                            })}
                          />
                        )}
                        name="corporateNewVisit"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.corporateNewVisit && (
                        <p role="alert" className="text-red-500">
                          Enter valid corporate new visit
                        </p>
                      )}
                    </div>
                    <div className="col-span-6">
                      <label className="block text-gray-500 font-bold">
                        Corporate Review Visit Tariff
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            type="number"
                            {...register("corporateReviewVisit", {
                              min: 0,
                              required: true,
                            })}
                          />
                        )}
                        name="corporateReviewVisit"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.corporateReviewVisit && (
                        <p role="alert" className="text-red-500">
                          Enter valid corporate review visit
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Review Days
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            type="number"
                            {...register("reviewDays", {
                              min: 0,
                              required: true,
                            })}
                          />
                        )}
                        name="reviewDays"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.reviewDays && (
                        <p role="alert" className="text-red-500">
                          Enter valid review days
                        </p>
                      )}
                    </div>
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Reviews Allowed
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            type="number"
                            {...register("reviewsAllowed", {
                              min: 0,
                              required: true,
                            })}
                          />
                        )}
                        name="reviewsAllowed"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.reviewsAllowed && (
                        <p role="alert" className="text-red-500">
                          Enter valid reviews allowed
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end mb-5 pr-4">
              <button
                type="submit"
                disabled={isViewMode}
                className=" flex m-4  py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Submit
              </button>
            </div>
          </form>
        )}
      </div>
      <div>
        {/* <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        /> */}
      </div>
    </>
  );
}

export default CreateDoctorTariff;
