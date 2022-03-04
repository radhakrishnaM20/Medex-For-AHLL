import { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

const schema = yup.object().shape({
  priscribingDoctorInput: yup.string().required(),
  orderDateInput: yup.date().required(),
  serviceGroup: yup.string().required(),
  serviceSubGroup: yup.string().required(),
  itemInput: yup.string().required(),
  conductingDoctorInput: yup.string().required(),
  startDateInput: yup.date().required(),
  endDateInput: yup.date().required(),
  chargeTypeInput: yup.string().required(),
  quantityInput: yup.number().min(1).max(3).required(),
  remarksInput: yup.string().required(),
  urgentInput: yup.boolean().required(),
  priorAuthNumberInput: yup.number().required(),
  PriorAuthMode: yup.string().required(),
});

const AddItems = () => {
  const [recivedFormData, setRecivedFormData] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const onFormSubmit = (formData: any) => {
    console.log(formData);
  };
  return (
    <Fragment>
      <section className="popUp ">
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="flex px-4 font-bold">
            <h2>Add Item</h2>
          </div>
          <div className="grid grid-cols-12 gap-6 p-4">
            <div className="col-span-6 gap-6 text-left">
              <label
                htmlFor="priscribingDoctorInput"
                className="text-gray-600 "
              >
                Priscribing Doctor
              </label>
              <input
                type="text"
                {...register("priscribingDoctorInput")}
                id="priscribingDoctorInput"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 sm:text-sm border-gray-300 rounded-md"
                placeholder="Ex:Mishra"
              />
              <p className="text-red-500">
                {errors.priscribingDoctorInput?.message &&
                  "please Describe The Doctor Name"}
              </p>
            </div>
            <div className="col-span-6 gap-2 text-left">
              <label htmlFor="orderDateInput" className="text-gray-600">
                Order Date
              </label>
              <div className="flex items-center">
                <input
                  type="date"
                  {...register("orderDateInput")}
                  id="orderDateInput"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block mr-3 sm:text-sm border-gray-300 rounded-md"
                  placeholder="you@example.com"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 mr-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <input
                  type="number"
                  name="orderTime"
                  id="orderTime"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-20 sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              <div className="text-red-500">
                {errors.orderDateInput?.message && "please Select Date"}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-12 gap-6 p-4 ">
            <div className="col-span-6 gap-6 text-left">
              <label htmlFor="serviceGroup" className="text-gray-600">
                Service Group
              </label>
              <select
                id="serviceGroup"
                {...register("serviceGroup")}
                autoComplete="country-name"
                className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
              >
                <option value="">Select Country</option>
                <option>United States</option>
                <option>Canada</option>
                <option>Mexico</option>
              </select>
              <p className="text-red-500">
                {errors.serviceGroup?.message && "please Select Service"}
              </p>
            </div>
            <div className="col-span-6 text-left">
              <label htmlFor="serviceSubGroup" className="text-gray-600">
                Service Sub Group
              </label>
              <select
                id="serviceSubGroup"
                {...register("serviceSubGroup")}
                autoComplete="country-name"
                className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
              >
                <option value="">Select Country</option>
                <option>United States</option>
                <option>Canada</option>
                <option>Mexico</option>
              </select>
              <p className="text-red-500">
                {errors.serviceSubGroup?.message && "please Select SubService"}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-12 gap-6 p-4 ">
            <div className="col-span-6 gap-6 text-left">
              <label htmlFor="Item" className="text-gray-600">
                Item
              </label>
              <div className="flex items-center">
                <input
                  type="text"
                  {...register("itemInput")}
                  id="itemInput"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block mr-3 w-3/4 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Ex:Banded"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="text-red-500">
                {errors.itemInput?.message && "please Enter Items"}
              </p>
            </div>
            <div className="col-span-6 gap-6 text-left">
              <div className="col-span-6 gap-6 text-left">
                <label
                  htmlFor="conductingDoctorInput"
                  className="text-gray-600"
                >
                  Conducting Dotor
                </label>
                <input
                  type="text"
                  {...register("conductingDoctorInput")}
                  id="conductingDoctorInput"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 sm:text-sm border-gray-300 rounded-md"
                />
                <p className="text-red-500">
                  {errors.conductingDoctorInput?.message &&
                    "please enter Doctor Name"}
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-12 gap-6 p-4">
            <div className="col-span-6 text-left">
              <label htmlFor="startDateInput" className="text-gray-600">
                Start
              </label>
              <div className="flex items-center">
                <input
                  type="date"
                  {...register("startDateInput")}
                  id="startDateInput"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 mx-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <input
                  type="number"
                  name="startDateTime"
                  id="email"
                  className="shadow-sm focus:ring-indigo-500  focus:border-indigo-500 block w-20 sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              <p className="text-red-500">
                {errors.startDateInput?.message && "please select Date"}
              </p>
            </div>
            <div className="col-span-6 text-left">
              <label htmlFor="endDateInput" className="text-gray-600">
                End
              </label>
              <div className="flex items-center">
                <input
                  type="date"
                  {...register("endDateInput")}
                  id="endDateInput"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 mx-3"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <input
                  type="number"
                  name="endDateTime"
                  id="endDateTime"
                  className="shadow-sm focus:ring-indigo-500  focus:border-indigo-500 block w-20 sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              <p className="text-red-500">
                {errors.startDateInput?.message && "please select Date"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 p-4">
            <div className="col-span-6 text-left">
              <label htmlFor="chargeTypeInput" className="text-gray-600">
                Charge Type{" "}
              </label>
              <select
                {...register("chargeTypeInput")}
                name="chargeTypeInput"
                autoComplete="country-name"
                className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
              >
                <option value="">Select Country</option>
                <option>United States</option>
                <option>Canada</option>
                <option>Mexico</option>
              </select>
              <p className="text-red-500">
                {errors.chargeTypeInput?.message && "please select Charge Type"}
              </p>
            </div>
            <div className="col-span-6 text-left">
              <div className="col-span-6 gap-6 text-left">
                <label htmlFor="quantityInput" className="text-gray-600">
                  Quantity
                </label>
                <input
                  type="text"
                  {...register("quantityInput")}
                  id="quantityInput"
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 sm:text-sm border-gray-300 rounded-md"
                />
                <p className="text-red-500">
                  {errors.quantityInput?.message && "please Enter Quantity"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 p-4">
            <div className="col-span-6 gap-6 text-left">
              <label htmlFor="remarksInput" className="text-gray-600">
                Remarks
              </label>
              <input
                type="remarksInput"
                {...register("remarksInput")}
                id="remarksInput"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 py-2 sm:text-sm border border-gray-300 rounded-md"
              />
              <p className="text-red-500">
                {errors.remarksInput?.message && "please Enter Remarks"}
              </p>
            </div>
            <div className="col-span-6 text-left flex items-center">
              <div className="flex items-center">
                <label htmlFor="urgentInput" className="text-gray-600">
                  Urgent
                </label>
                <input
                  id="urgentInput"
                  {...register("urgentInput")}
                  type="checkbox"
                  className="focus:ring-indigo-500 mx-2 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
              </div>
            </div>
            <div className="col-span-6 text-left">
              <label htmlFor="PriorAuthMode" className="text-gray-600">
                Prior Auth Mode
              </label>
              <select
                id="PriorAuthMode"
                {...register("PriorAuthMode")}
                autoComplete="country-name"
                className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
              >
                <option value="">Select Country</option>
                <option>United States</option>
                <option>Canada</option>
                <option>Mexico</option>
              </select>
              <p className="text-red-500">
                {errors.PriorAuthMode?.message && "please Enter Mode"}
              </p>
            </div>
          </div>

        console.log(formData);
    }
    return (
        
        <Fragment>
            <section className="popUp ">
                <form onSubmit={handleSubmit(onFormSubmit)}>
                    <div className="flex px-4 font-bold">
                        <h2>Add Item</h2>
                    </div>
                    <div className="grid grid-cols-12 gap-6 p-4">
                        <div className="col-span-6 gap-6 text-left">
                            <label htmlFor="priscribingDoctorInput" className="text-gray-600 ">Priscribing Doctor</label>
                            <input type="text"  {...register('priscribingDoctorInput')} id="priscribingDoctorInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 sm:text-sm border-gray-300 rounded-md" placeholder="Ex:Mishra" />
                            <p className="text-red-500">{errors.priscribingDoctorInput?.message && "please Describe The Doctor Name"}</p>
                        </div>
                        <div className="col-span-6 gap-2 text-left">
                            <label htmlFor="orderDateInput" className="text-gray-600">Order Date</label>
                            <div className="flex items-center">
                                <input type="date" {...register('orderDateInput')} id="orderDateInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block mr-3 sm:text-sm border-gray-300 rounded-md" placeholder="you@example.com" />
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <input type="number" name="orderTime" id="orderTime" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-20 sm:text-sm border-gray-300 rounded-md" />
                            </div>
                            <div className="text-red-500">{errors.orderDateInput?.message && "please Select Date"}</div>
                        </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 p-4 ">
                        <div className="col-span-6 gap-6 text-left">
                            <label htmlFor="serviceGroup" className="text-gray-600">Service Group</label>
                            <select id="serviceGroup"  {...register('serviceGroup')} autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">
                                <option value="">Select Country</option>
                                <option>United States</option>
                                <option>Canada</option>
                                <option>Mexico</option>
                            </select>
                            <p className="text-red-500">{errors.serviceGroup?.message && "please Select Service"}</p>

                        </div>
                        <div className="col-span-6 text-left">
                            <label htmlFor="serviceSubGroup" className="text-gray-600">Service Sub Group</label>
                            <select id="serviceSubGroup" {...register('serviceSubGroup')} autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">
                                <option value="">Select Country</option>
                                <option>United States</option>
                                <option>Canada</option>
                                <option>Mexico</option>
                            </select>
                            <p className="text-red-500">{errors.serviceSubGroup?.message && "please Select SubService"}</p>

                        </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 p-4 ">
                        <div className="col-span-6 gap-6 text-left">
                            <label htmlFor="Item" className="text-gray-600">Item</label>
                            <div className="flex items-center">
                                <input type="text"{...register('itemInput')} id="itemInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block mr-3 w-3/4 sm:text-sm border-gray-300 rounded-md" placeholder="Ex:Banded" />
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <p className="text-red-500">{errors.itemInput?.message && "please Enter Items"}</p>

                        </div>
                        <div className="col-span-6 gap-6 text-left">
                            <div className="col-span-6 gap-6 text-left">
                                <label htmlFor="conductingDoctorInput" className="text-gray-600">Conducting Dotor</label>
                                <input type="text" {...register('conductingDoctorInput')} id="conductingDoctorInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 sm:text-sm border-gray-300 rounded-md" />
                                <p className="text-red-500">{errors.conductingDoctorInput?.message && "please enter Doctor Name"}</p>

                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-12 gap-6 p-4">
                        <div className="col-span-6 text-left">
                            <label htmlFor="startDateInput" className="text-gray-600">Start</label>
                            <div className="flex items-center">
                                <input type="date" {...register('startDateInput')} id="startDateInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md" />
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mx-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <input type="number" name="startDateTime" id="email" className="shadow-sm focus:ring-indigo-500  focus:border-indigo-500 block w-20 sm:text-sm border-gray-300 rounded-md" />
                            </div>
                            <p className="text-red-500">{errors.startDateInput?.message && "please select Date"}</p>
                        </div>
                        <div className="col-span-6 text-left">
                            <label htmlFor="endDateInput" className="text-gray-600">End</label>
                            <div className="flex items-center">
                                <input type="date" {...register('endDateInput')} id="endDateInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md" />
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mx-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <input type="number" name="endDateTime" id="endDateTime" className="shadow-sm focus:ring-indigo-500  focus:border-indigo-500 block w-20 sm:text-sm border-gray-300 rounded-md" />
                            </div>
                            <p className="text-red-500">{errors.startDateInput?.message && "please select Date"}</p>
                        </div>
                    </div>


                    <div className="grid grid-cols-12 gap-6 p-4">
                        <div className="col-span-6 text-left">
                            <label htmlFor="chargeTypeInput" className="text-gray-600">Charge Type </label>
                            <select {...register('chargeTypeInput')} name="chargeTypeInput" autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">
                                <option value="">Select Country</option>
                                <option>United States</option>
                                <option>Canada</option>
                                <option>Mexico</option>
                            </select>
                            <p className="text-red-500">{errors.chargeTypeInput?.message && "please select Charge Type"}</p>

                        </div>
                        <div className="col-span-6 text-left">
                            <div className="col-span-6 gap-6 text-left">
                                <label htmlFor="quantityInput" className="text-gray-600">Quantity</label>
                                <input type="text" {...register('quantityInput')} id="quantityInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 sm:text-sm border-gray-300 rounded-md" />
                                <p className="text-red-500">{errors.quantityInput?.message && "please Enter Quantity"}</p>

                            </div>
                        </div>
                    </div>


                    <div className="grid grid-cols-12 gap-6 p-4">
                        <div className="col-span-6 gap-6 text-left">
                            <label htmlFor="remarksInput" className="text-gray-600">Remarks</label>
                            <input type="remarksInput" {...register('remarksInput')} id="remarksInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 py-2 sm:text-sm border border-gray-300 rounded-md" />
                            <p className="text-red-500">{errors.remarksInput?.message && "please Enter Remarks"}</p>
                        </div>
                        <div className="col-span-6 text-left flex items-center">
                            <div className="flex items-center">
                                <label htmlFor="urgentInput" className="text-gray-600">Urgent</label>
                                <input id="urgentInput"  {...register('urgentInput')} type="checkbox" className="focus:ring-indigo-500 mx-2 h-4 w-4 text-indigo-600 border-gray-300 rounded" />
                            </div>

                        </div>
                        <div className="col-span-6 text-left">
                            <label htmlFor="PriorAuthMode" className="text-gray-600">Prior Auth Mode</label>
                            <select id="PriorAuthMode"  {...register('PriorAuthMode')} autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">

                                <option value="">Select Country</option>
                                <option>United States</option>
                                <option>Canada</option>
                                <option>Mexico</option>
                            </select>
                            <p className="text-red-500">{errors.PriorAuthMode?.message && "please Enter Mode"}</p>

                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-6 p-4">
                        <div className="col-span-6 gap-6 text-left">
                            <label htmlFor="priorAuthNumberInput" className="text-gray-600">Prior Auth No</label>
                            <input type="number"{...register('priorAuthNumberInput')} id="priorAuthNumberInput" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-80 sm:text-sm border-gray-300 rounded-md" />
                            <p className="text-red-500">{errors.priorAuthNumberInput?.message && "please Enter Auth Number"}</p>

                        </div>
                        <div className="col-span-6 text-left">
                            <label htmlFor="PriorAuthMode" className="text-gray-600">Prior Auth Mode</label>
                            <select id="PriorAuthMode"  {...register('PriorAuthMode')} autoComplete="country-name" className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-80 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300">

                                <option value="">Select Country</option>
                                <option>United States</option>
                                <option>Canada</option>
                                <option>Mexico</option>
                            </select>
                            <p className="text-red-500">{errors.PriorAuthMode?.message && "please Enter Mode"}</p>

                        </div>
                    </div>
                    <div className="flex items-center ">

                        <button type="submit" disabled={!isDirty || !isValid} className=" inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Add</button>
                       
                        <button type="submit" className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Reset</button>
                    </div>
                </form>
            </section>
        </Fragment>
    )
}
export default AddItems;
