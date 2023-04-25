/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { PREFERENCE_TYPES } from "../../constants";
import iamService from "../../services/iam.service";
import { useAppSelector } from "../../redux/hooks";
import { Dialog, Transition } from "@headlessui/react";


export default function AlertMesseages({ open, setOpen, setSingleRegistrationData, tableData, setTableData }: any) {
  const cancelButtonRef = useRef(null);
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const [salutionsTitles, setSalutionsTitles] = useState([]);

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );


  useEffect(() => {
    getSalutationsFromPreference();
  }, [ getScopes?.length])

  const getSalutationsFromPreference = async () => {

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.SALUTATIONS);

      console.log(scopesFromPreference, "app scopes from preference");
      setSalutionsTitles(scopesFromPreference?.[0]?.preferenceInfo.salutations);
    };
  }


    const onSubmit = (e: any) => {
      console.log(e, "on submit");
      tableData.push(e)
      setTableData(tableData)

      setSingleRegistrationData(e)
      setOpen(false)
      resetForm();
      // resetFormFields()
    };

    // useEffect(()=>{
    //   getAgreements()
    // },[])

    // const getAgreements=async()=>{
    //   const agreements=await campService.getAgreementsByCampId('z0nbHgv3ClthclYGnecyE')
    //   console.log(agreements?.data?.agreements,'agreements')
    // }
    const resetForm = () => {
      reset({
        AgreementName: "",
        PackageName: "",
        CenterName: "",
        Salutation: "",
        FirstName: "",
        MiddleName: "",
        LastName: "",
        DateOfBirth: "",
        Gender: "",
        PhoneNo: "",
        City: "",
        State: "",
        Area: "",
        Address: "",
        Email: "",
        EmpCode: "",
        Department: "",
        Height: "",
        Weight: "",
        BloodPressure: ""
      })
    }

    console.log(open, "oopen value");

    return (
      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={setOpen}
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
            <div className="fixed inset-0 bg-secondary-500 bg-opacity-75 transition-opacity" />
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
                <Dialog.Panel className="relative bg-onPrimary rounded-lg text-left m-4 p-4 overflow-hidden shadow-xl transform transition-all ">
                  <div>
                    <form
                      className="w-full space-y-6 pb-8 container mt-4 overflow-y-auto overflow-x-hidden mb-4"
                      onSubmit={handleSubmit(onSubmit)}
                    >
                      <div className="bg-shadow-sm ">
                        <h1 className="bg-shadow-md bg-green-900 text-white p-2  text-center font-bold mb-5">
                          Employee Registration with Vital Details{" "}
                        </h1>

                        <div className="flex flex-wrap -mx-3 mb-6">
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Agreement Name
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="AgreementName"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                >
                                  <option hidden>Select</option>
                                  <option>New Mexico</option>
                                  <option>Missouri</option>
                                  <option>Texas</option>
                                </select>
                              )}
                              name="AgreementName"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.AgreementName &&
                              errors.AgreementName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Agreement Name is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Package Name
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="PackageName"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                >
                                  <option hidden>Select</option>
                                  <option>New Mexico</option>
                                  <option>Missouri</option>
                                  <option>Texas</option>
                                </select>
                              )}
                              name="PackageName"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.PackageName &&
                              errors.PackageName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Package Name is required
                                </p>
                              )}
                            {/* <DatePicker className="col-span-6 sm:col-span-6" onChange={(date) => console.log(date)} /> */}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Center Name
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="CenterName"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                >
                                  <option hidden>Select</option>
                                  <option>New Mexico</option>
                                  <option>Missouri</option>
                                  <option>Texas</option>
                                </select>
                              )}
                              name="CenterName"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.CenterName &&
                              errors.CenterName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Center Name is required
                                </p>
                              )}
                            {/* <Space direction="vertical" className="col-span-6 sm:col-span-6">
                                <DatePicker onChange={(date) => console.log(date)} />
                            </Space> */}
                          </div>
                        </div>

                        <div className="flex flex-wrap -mx-3 mb-6">
                          <div className="w-full md:w-1/3 px-3 mb-6 md:mb-0">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Salutation
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="Salutation"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                >
                                  <option>Select</option>
                                  {salutionsTitles?.map((title: any, idx: any) => (

                                    <option key={idx} value={title}>
                                      {title}
                                    </option>
                                  ))}
                                </select>
                              )}
                              name="Salutation"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Salutation &&
                              errors.Salutation.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Salutation is required
                                </p>
                              )}
                          </div>

                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              FirstName
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="FirstName"
                                  pattern="^[a-zA-Z]+$"
                                  id="FirstName"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="First Name"
                                />
                              )}
                              name="FirstName"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.FirstName &&
                              errors.FirstName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  First Name is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              MiddleName
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="MiddleName"
                                  pattern="^[a-zA-Z]+$"
                                  id="MiddleName"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Middle Name"
                                />
                              )}
                              name="MiddleName"
                              control={control}
                              rules={{ required: false }}
                            />
                            {errors.MiddleName &&
                              errors.MiddleName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Middle Name is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3 py-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              LastName
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="LastName"
                                  pattern="^[a-zA-Z]+$"
                                  id="LastName"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Last Name"
                                />
                              )}
                              name="LastName"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.LastName &&
                              errors.LastName.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Last Name is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3 py-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Date Of Birth
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="date"
                                  name="DateOfBirth"
                                  id="DateOfBirth"
                                  max={new Date().toISOString().split("T")[0]}
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                />
                              )}
                              name="DateOfBirth"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.DateOfBirth &&
                              errors.DateOfBirth.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Date of Birth is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3 py-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Gender
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="Gender"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                >
                                  <option>Select</option>
                                  <option>Male</option>
                                  <option>Female</option>
                                  <option>Others</option>
                                </select>
                              )}
                              name="Gender"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Gender &&
                              errors.Gender.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Gender is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              PhoneNo
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="number"
                                  name="PhoneNo"
                                  maxLength={10}
                                  id="PhoneNo"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Phone Number"
                                />
                              )}
                              name="PhoneNo"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.PhoneNo &&
                              errors.PhoneNo.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Phone No is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Address
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="Address"
                                  maxLength={10}
                                  id="Address"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Address"
                                />
                              )}
                              name="Address"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Address &&
                              errors.Address.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Address is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Area
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="Area"

                                  id="Area"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Area"
                                />
                              )}
                              name="Area"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Area && errors.Area.type === "required" && (
                              <p
                                role="alert"
                                className="text-red-500 text-sm pt-3"
                              >
                                Area is required
                              </p>
                            )}
                          </div>
                          <div className="w-full md:w-1/3 px-3 py-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              City
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="City"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                >
                                  <option>Select</option>
                                  <option>Hyderabad</option>
                                  <option>Bangalore</option>
                                  <option>Pune</option>
                                </select>
                              )}
                              name="City"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.City && errors.City.type === "required" && (
                              <p
                                role="alert"
                                className="text-red-500 text-sm pt-3"
                              >
                                City is required
                              </p>
                            )}
                          </div>
                          <div className="w-full md:w-1/3 px-3 py-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              State
                            </label>
                            <Controller
                              render={({ field }) => (
                                <select
                                  {...field}
                                  id="State"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                >
                                  <option>Select</option>
                                  <option>Telangana</option>
                                  <option>Karnataka</option>
                                  <option>Maharastra</option>
                                </select>
                              )}
                              name="State"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.State && errors.State.type === "required" && (
                              <p
                                role="alert"
                                className="text-red-500 text-sm pt-3"
                              >
                                State is required
                              </p>
                            )}
                          </div>
                          <div className="w-full md:w-1/3 px-3 py-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Email
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="Email"
                                  name="Email"
                                  id="Email"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="example@gmail.com"
                                />
                              )}
                              name="Email"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Email && errors.Email.type === "required" && (
                              <p
                                role="alert"
                                className="text-red-500 text-sm pt-3"
                              >
                                Email is required
                              </p>
                            )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              EmpCode
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="EmpCode"
                                  maxLength={10}
                                  id="EmpCode"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="EmpCode"
                                />
                              )}
                              name="EmpCode"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.EmpCode &&
                              errors.EmpCode.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Employee Code is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Department
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="text"
                                  name="Department"
                                  maxLength={10}
                                  id="Department"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Department"
                                />
                              )}
                              name="Department"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Department && errors.Department.type === "required" && (
                              <p
                                role="alert"
                                className="text-red-500 text-sm pt-3"
                              >
                                Department is required
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="bg-shadow-md bg-green-900 text-white p-2  text-center font-bold mb-5">
                          Vital Details
                        </div>
                        <div className="flex flex-wrap -mx-3 mb-6">
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Height
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="number"
                                  name="Height"
                                  maxLength={10}
                                  id="Height"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Height"
                                />
                              )}
                              name="Height"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Height &&
                              errors.Height.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Height Name is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              Weight
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="number"
                                  name="Weight"
                                  maxLength={10}
                                  id="Weight"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Weight"
                                />
                              )}
                              name="Weight"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.Weight &&
                              errors.Weight.type === "required" && (
                                <p
                                  role="alert"
                                  className="text-red-500 text-sm pt-3"
                                >
                                  Weight is required
                                </p>
                              )}
                          </div>
                          <div className="w-full md:w-1/3 px-3">
                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                              BLood Pressure
                            </label>
                            <Controller
                              render={({ field }) => (
                                <input
                                  {...field}
                                  type="number"
                                  name="BloodPressure"
                                  maxLength={10}
                                  id="BloodPressure"
                                  className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                  placeholder="Blood Presure"
                                />
                              )}
                              name="BloodPressure"
                              control={control}
                              rules={{ required: true }}
                            />
                            {errors.BloodPressure && errors.BloodPressure.type === "required" && (
                              <p
                                role="alert"
                                className="text-red-500 text-sm pt-3"
                              >
                                Blood Pressure Name is required
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-between mb-4">
                          <button
                            type="button"
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-900 text-base font-medium text-white hover:bg-green-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-900 sm:ml-3 sm:w-auto sm:text-sm"
                            onClick={() => setOpen(false)}
                          >
                            Close
                          </button>
                          <button className="bg-green-900 hover:bg-green-900 text-white font-bold py-2 px-4 border-b-4 border-green-900 hover:border-green-900 rounded">
                            Save and Generate UHID
                          </button>
                        </div>
                      </div>
                    </form>

                    <div className=" px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">

                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    );
  }
