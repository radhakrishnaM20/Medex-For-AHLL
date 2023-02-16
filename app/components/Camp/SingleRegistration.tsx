/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";

import { Dialog, Transition } from "@headlessui/react";

export default function AlertMesseages({ open, setOpen,setSingleRegistrationData,tableData,setTableData }: any) {
  const cancelButtonRef = useRef(null);
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = (e: any) => {
    console.log(e, "on submit");
    let tempTableData=[...tableData]
    tempTableData.push(e)
    setTableData(tempTableData)
    setSingleRegistrationData(e)
    setOpen(false)
  };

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
                                id="agreementName"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              >
                                <option hidden>Select</option>
                                <option>New Mexico</option>
                                <option>Missouri</option>
                                <option>Texas</option>
                              </select>
                            )}
                            name="agreementName"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.agreementName &&
                            errors.agreementName.type === "required" && (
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
                                id="packageName"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              >
                                <option hidden>Select</option>
                                <option>New Mexico</option>
                                <option>Missouri</option>
                                <option>Texas</option>
                              </select>
                            )}
                            name="packageName"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.packageName &&
                            errors.packageName.type === "required" && (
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
                                id="centerName"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              >
                                <option hidden>Select</option>
                                <option>New Mexico</option>
                                <option>Missouri</option>
                                <option>Texas</option>
                              </select>
                            )}
                            name="centerName"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.centerName &&
                            errors.centerName.type === "required" && (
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
                                id="salutation"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              >
                                <option hidden>Select</option>
                                <option>Mr.</option>
                                <option>Miss</option>
                                <option>Others</option>
                              </select>
                            )}
                            name="salutation"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.salutation &&
                            errors.salutation.type === "required" && (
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
                                name="firstName"
                                pattern="^[a-zA-Z]+$"
                                id="firstName"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="First Name"
                              />
                            )}
                            name="firstName"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.firstName &&
                            errors.firstName.type === "required" && (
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
                                name="middleName"
                                pattern="^[a-zA-Z]+$"
                                id="middleName"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="Middle Name"
                              />
                            )}
                            name="middleName"
                            control={control}
                            rules={{ required: false }}
                          />
                          {errors.middleName &&
                            errors.middleName.type === "required" && (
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
                                name="lastName"
                                pattern="^[a-zA-Z]+$"
                                id="lastName"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="Last Name"
                              />
                            )}
                            name="lastName"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.lastName &&
                            errors.lastName.type === "required" && (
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
                                name="dobInEpoch"
                                id="dateEnd"
                                max={new Date().toISOString().split("T")[0]}
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              />
                            )}
                            name="datOfBirth"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.datOfBirth &&
                            errors.datOfBirth.type === "required" && (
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
                                id="gender"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              >
                                <option>Select</option>
                                <option>Male</option>
                                <option>Female</option>
                                <option>Others</option>
                              </select>
                            )}
                            name="gender"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.gender &&
                            errors.gender.type === "required" && (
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
                                name="phoneno"
                                maxLength={10}
                                id="phoneno"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="Phone Number"
                              />
                            )}
                            name="phoneno"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.phoneno &&
                            errors.phoneno.type === "required" && (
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
                                name="address"
                                maxLength={10}
                                id="address"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="Address"
                              />
                            )}
                            name="address"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.address &&
                            errors.address.type === "required" && (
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
                                name="area"
                                maxLength={10}
                                id="area"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="Area"
                              />
                            )}
                            name="area"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.area && errors.area.type === "required" && (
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
                                id="city"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              >
                                <option>Select</option>
                                <option>Hyderabad</option>
                                <option>Bangalore</option>
                                <option>Pune</option>
                              </select>
                            )}
                            name="city"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.city && errors.city.type === "required" && (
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
                                id="state"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                              >
                                <option>Select</option>
                                <option>Telangana</option>
                                <option>Karnataka</option>
                                <option>Maharastra</option>
                              </select>
                            )}
                            name="state"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.state && errors.state.type === "required" && (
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
                                type="email"
                                name="email"
                                id="email"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="example@gmail.com"
                              />
                            )}
                            name="email"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.email && errors.email.type === "required" && (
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
                                name="empcode"
                                maxLength={10}
                                id="empcode"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="empcode"
                              />
                            )}
                            name="empcode"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.empcode &&
                            errors.empcode.type === "required" && (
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
                                name="dept"
                                maxLength={10}
                                id="dept"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="dept"
                              />
                            )}
                            name="dept"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.dept && errors.dept.type === "required" && (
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
                                name="height"
                                maxLength={10}
                                id="height"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="height"
                              />
                            )}
                            name="height"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.height &&
                            errors.height.type === "required" && (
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
                                name="weight"
                                maxLength={10}
                                id="weight"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="weight"
                              />
                            )}
                            name="weight"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.weight &&
                            errors.weight.type === "required" && (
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
                                name="BP"
                                maxLength={10}
                                id="BP"
                                className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                placeholder="Blood Presure"
                              />
                            )}
                            name="BP"
                            control={control}
                            rules={{ required: true }}
                          />
                          {errors.BP && errors.BP.type === "required" && (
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
