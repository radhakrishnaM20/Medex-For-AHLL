// @ts-nocheck
import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/router";
import discountsService from "../../services/discount.service";
import { DiscountApplyingAs } from "../../models/MedexOrder";
import DailogBox from "../Billing/DailogBox";
import Router from "next/router";
import { DiscountType } from "../../models/MedexOrder";
import AlertMesseages from "../Billing/AlertMesseages";

function Discount() {
  const router = useRouter();
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [discountPlan, setDiscountPlan] = useState([]);
  const [editStatus] = useState(router.query?.editStatus);
  const [isViewMode, setIsViewMode] = useState(false);
  const [effectiveDateFrom, setEffectiveDateFrom] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [isApprovalRequired, setIsApprovalRequiered] = useState(false);
  const [isDocumentsRequiered, setIsDocumentsRequired] = useState(false);
  const [getDiscountType,setGetDiscountType]=useState('')
  const [alertMessage,setAlertMessage]=useState('')
  const [alertMessageStatus,setAlertMessageStatus]=useState(false)

  let planId = router.query?.planId;
  console.log(router.query?.planId, "edit status");
  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;

  const getDate = (unix: any) => {
    const currentDate = new Date(unix);
    let currentDate1 = ("0" + currentDate.getDate()).slice(-2);
    let currentMonth = ("0" + (currentDate.getMonth() + 1)).slice(-2);
    let tempDate = `${currentDate.getFullYear()}-${currentMonth}-${currentDate1}`;
    return tempDate;
  };

  const getDiscountData = async () => {
    setLoading(false);

    if (planId) {
      const getDisocuntPlan = await discountsService.getDiscountPlanByPlanId(
        planId
      );
      console.log(getDisocuntPlan,"discount info")
      setGetDiscountType(getDisocuntPlan?.data?.getDiscountByPlanId?.discountInfo?.discountType)
      setDiscountPlan(getDisocuntPlan?.data?.rateCard);
      setEffectiveDateFrom(
        editStatus === "true"
          ? getDisocuntPlan?.data?.getDiscountByPlanId?.startDate
          : null
      );
      setIsActive(getDisocuntPlan?.data?.getDiscountByPlanId?.isActive);
      setIsApprovalRequiered(
        getDisocuntPlan?.data?.getDiscountByPlanId?.approvalRequiered
      );
      setIsDocumentsRequired(
        getDisocuntPlan?.data?.getDiscountByPlanId?.documentsRequired
      );
      reset({
        planType:
          editStatus === "true" || isViewMode === "true"
            ? getDisocuntPlan?.data?.getDiscountByPlanId?.planCatagory
            : null,
        planName:
          editStatus === "true" || isViewMode === "true"
            ? getDisocuntPlan?.data?.getDiscountByPlanId?.planName
            : null,
        fromDate:
          editStatus === "true" || isViewMode === "true"
            ? getDate(getDisocuntPlan?.data?.getDiscountByPlanId?.startDate)
            : currentDate,
        toDate:
          editStatus === "true" || isViewMode === "true"
            ? getDate(getDisocuntPlan?.data?.getDiscountByPlanId?.endDate)
            : currentDate,
        discValue:
          editStatus === "true" || isViewMode === "true"
            ? getDisocuntPlan?.data?.getDiscountByPlanId?.discountInfo
                ?.discountValue
            : null,
        discType:
          editStatus === "true" || isViewMode === "true"
            ? getDisocuntPlan?.data?.getDiscountByPlanId?.discountInfo
                ?.discountType
            : null,
      });
    } else {
      reset({
        planName: "",
        planType: "",
        fromDate: currentDate,
        toDate: currentDate,
      });
    }
    setLoading(false);
  };

  console.log(isActive, "active status");

  useEffect(() => {
    getDiscountData();
  }, [isViewMode]);
  useEffect(() => {
    if (router.query?.view) {
      setIsViewMode(router.query?.view);
    }
  }, [router.query?.view]);
  console.log(router.query?.view, "")

  //==============================settingEffectiveDateFrom============================
  const settingEffectiveDateFrom = (e) => {
    console.log(e.target.value, "settingEffectiveDateFrom");
    setEffectiveDateFrom(e.target.value);
    reset({
      fromDate: currentDate,
    });
  };

  const onSubmit = (e: any) => {
    var d1 = new Date();
    var d2 = new Date(e.toDate);
    let d3 = new Date(e.fromDate);

    console.log(d3.getFullYear(), d2, "d1 get date");
    var toDateLessThanFromDate =
      d3.getDate() > d2.getDate() ||
      d3.getMonth() > d2.getMonth() ||
      d3.getFullYear() > d2.getFullYear();
    var notSame = d1.getTime() !== d2.getTime();
    let fromDateNoLessThanCurrentDate =
      d3.getDate() < d1.getDate() ||
      d3.getMonth() < d1.getMonth() ||
      d3.getFullYear() < d1.getFullYear();
    // if (fromDateNoLessThanCurrentDate) {
    //   alert("from date cannot be less than today date");
    //   return;
    // }
    // if (toDateLessThanFromDate) {
    //   alert("to date cannot be less than from date");
    //   return;
    // }

    console.log(e, "value from form");

    const passValues = {
      isActive: isActive,
      planCatogory: e.planType,
      planName: e.planName,
      startDate: new Date(e.fromDate).getTime(),
      endDate: new Date(e.toDate).getTime(),
      discountInfo: { discountType: e.discType, discountValue: e.discValue },
      approvalRequiered: isApprovalRequired,
      documentsRequired: isDocumentsRequiered,
    };

    console.log(passValues, "passvalies");
    try {
      if (editStatus === "true") {
        discountsService
          .updateDiscountPlanByPlanId(passValues, router.query?.planId)
          .then((res) => {
            if (res.data.status === "Success" && res.data.message === "OK") {
              setTitleDatavalue("Updated Successfully");
              setOpen(true);
              setTimeout(() => {
                Router.push("getAllDiscountPlans");
              }, 100);
            }
          });

        console.log(passValues, router.query?.planId, "passing values");
      } else {
        discountsService.createDiscountPlan(passValues).then((res) => {
          if (res.data.status === "Success" && res.data.message === "OK") {
            setTitleDatavalue("Created Successfully");
            setOpen(true);
            setTimeout(() => {
              Router.push("getAllDiscountPlans");
            }, 100);
            console.log("created", passValues);
          }
        });
      }
    } catch (err) {
      console.log(err);
    }
  };

  console.log(getDiscountType,"discount type value in state")

  const checkMaxCap=(e)=>{
    if(getDiscountType===DiscountType.percentage && e.target.value>100){
      setAlertMessage('Discount cannot be more than 100%')
      setAlertMessageStatus(true)
      e.target.value=0
    }
  }

  const discountPlanCatagories = [
    { value: "", label: "Select-One", hidden: true },
    { value: DiscountApplyingAs.Promotional, label: "Promotionl Discount" },
    { value: DiscountApplyingAs.Referral, label: "Referal Discount" },
    { value: DiscountApplyingAs.Employee, label: "Employee Discount" },
    {
      value: DiscountApplyingAs.EmployeeDependent,
      label: "Employe Dependant Discount",
    },
  ];

  const discountType = [
    { value: "", lebel: "Select-One", hidden: true },
    { value: "PERCENTAGE", label: "Percentage (%)" },
    { value: "RUPEE", label: "Rupee (₹)" },
  ];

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
                        Discount Plan Type
                      </label>

                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                          >
                            {discountPlanCatagories.map((category: any) => (
                              <option
                                disabled={router?.query?.planId}
                                value={category.value}
                                hidden={category?.hidden}
                                selected={category.value === field.value}
                              >
                                {category.label}
                              </option>
                            ))}
                          </select>
                        )}
                        name="planType"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.planType && errors.planType.type === "required" && (
                        <p role="alert" className="text-red-500">
                          Plan-Type is required
                        </p>
                      )}
                    </div>
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Discount Plan Name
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
                          Plan-Name is required
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Discount Type
                      </label>

                      <Controller
                        render={({ field }) => (
                          <select
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            onChangeCapture={(e)=>setGetDiscountType(e.target.value)}
                          >
                            {discountType.map((types: any) => (
                              <option
                                selected={types.value === field.value}
                                value={types.value}
                                hidden={types?.hidden}
                              >
                                {console.log(
                                  types.value,
                                  field,
                                  "discount inof"
                                )}
                                {types.label}
                              </option>
                            ))}
                            {/* <option value="" hidden></option>
                            <option value="PERCENTAGE">Percentage (%)</option>
                            <option value="RUPEE"> Rupee (₹)</option> */}
                          </select>
                        )}
                        name="discType"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.discType && errors.discType.type === "required" && (
                        <p role="alert" className="text-red-500">
                          Discount-Type is required
                        </p>
                      )}
                    </div>
                    <div className="col-span-6">
                      <label className="block font-medium text-gray-500 font-bold">
                        Discount Value
                      </label>

                      <Controller
                        render={({ field }) => (
                          <input
                            {...field}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            value={field.value}
                            disabled={isViewMode}
                            type="number"
                            onChangeCapture={(e)=>checkMaxCap(e)}
                          />
                        )}
                        name="discValue"
                        control={control}
                        rules={{ required: true }}
                      />

                      {errors.discValue &&
                        errors.discValue.type === "required" && (
                          <p role="alert" className="text-red-500">
                            Discount-Value is required
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-6">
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
                            // value={field.value}
                            // onChange={(e) => settingEffectiveDateFrom(e)}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            disabled={isViewMode}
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

                    <div className="col-span-6">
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

            <div className="flex justify-start  ml-8 sm:pr-4 lg:pr-6 ">
              <div className="flex m-4 items-center px-4 py-2 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                <input
                  id="Active"
                  name="Active"
                  type="checkbox"
                  disabled={isViewMode}
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4  text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="Active"
                  className="ml-2 block text-sm text-gray-900"
                >
                  Active
                </label>
              </div>
              <div className="flex m-4 items-center px-4 py-2 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                <input
                  id="Active"
                  name="Approval"
                  type="checkbox"
                  disabled={isViewMode}
                  checked={isApprovalRequired}
                  onChange={(e) => setIsApprovalRequiered(e.target.checked)}
                  className="h-4 w-4  text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />

                <label
                  htmlFor="Active"
                  className="ml-2 block text-sm text-gray-900"
                >
                  Approval
                </label>
              </div>
              <div className="flex m-4 items-center px-4 py-2 text-indigo-800 text-xs font-medium bg-indigo-100 rounded-full">
                <input
                  id="Active"
                  name="Documents_Required"
                  type="checkbox"
                  disabled={isViewMode}
                  checked={isDocumentsRequiered}
                  onChange={(e) => setIsDocumentsRequired(e.target.checked)}
                  className="h-4 w-4  text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />

                <label
                  htmlFor="Active"
                  className="ml-2 block text-sm text-gray-900"
                >
                  Documents
                </label>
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
      <AlertMesseages 
      open={alertMessageStatus}
      setOpen={setAlertMessageStatus}
      message={alertMessage}
      />
      {/* <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      /> */}
    </>
  );
}

export default Discount;
