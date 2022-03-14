import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import axios from "axios";

// const schema = yup.object().shape({
//   serviceType: yup.string().required(),
//   itemDetails: yup.string().required(),
//   itemCode: yup.string().required(),
//   location: yup.string().required(),
//   price: yup.string().required(),
// });



const ItemMaster = ({ status }: any) => {

  const [itemType, setitemType] = useState('');
  const [itemDetails, setItemDetails] = useState('');
  const [itemCode, setItemCode] = useState('');
  const [location, setLocation] = useState('');
  const [pirce, setPrice] = useState('');
  console.log(itemDetails);
  // const [remember , setRemember ] = useState(false);

  // const {
  //   register,
  //   handleSubmit,
  //   formState: { errors, isDirty, isValid },
  // } = useForm({
  //   resolver: yupResolver(schema),
  //   mode: "onChange",
  // });
  const itemSchema = {
    "message": "ok",
    "code": 1,
    "ahllProduct": [
      {
        "_id": "6229a03166a7fb3d987d5d29",
        "itemId": "29671ec7-fbc3-4124-82c3-baf8c90dfd18",
        "serviceType": {
          "serviceTypeId": "1",
          "serviceTypeName": itemType
        },
        "itemDetails": {
          "itemDetailsId": 100,
          "itemDetailsName": itemDetails,
          "itemDetailsSpecification": itemDetails
        },
        "location": {
          "locationId": "12",
          "locationName": location
        },
        "price": pirce,
        "active": true,
        "createdBy": "1c7a83ad-e032-42c2-8231-bd3c611f5fd8",
        "createdDate": 1646895153,
        "metaInfo": null
      }
    ],
    "status": "Success"
  }

  const onFormSubmit = () => {
      axios.post('https://8d9f-183-82-1-143.ngrok.io/Item/ahll/createItem', itemSchema).then((res)=>{
        console.log("Item Master Response ===> ",res);
      })
  };
  return (
    <Fragment>
      <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <img
            className="mx-auto h-12 w-auto"
            src="https://tailwindui.com/img/logos/workflow-mark-indigo-600.svg"
            alt="Workflow"
          />
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            ITEM MASTER
          </h2>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <form className="space-y-6">
              <div>
                <label
                  htmlFor="serviceType"
                  className="block text-sm font-medium text-gray-700"
                >
                  Service Type
                </label>
                <select
                  disabled={status}
                  id="serviceType"
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  // {...register("serviceType")}
                  onChange={(e) => setitemType(e.target.value)}
                >
                  {/* <option value="">Select One</option> */}
                  <option value="ServiceId1">Consultation Booking</option>
                  <option value="ServiceId2">Test Booking</option>
                  <option value="ServiceId3">Package Booking</option>
                </select>
                {/* <p className="text-red-500">
                  {errors.serviceType?.message && "please Select service Type"}
                </p> */}
              </div>
              <div>
                <label
                  htmlFor="serviceType"
                  className="block text-sm font-medium text-gray-700"
                >
                  Item Details
                </label>
                <select
                  disabled={status}
                  id="serviceitemDetailsType"
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  // {...register("itemDetails")}
                  onChange={(e) => { setItemDetails(e.target.value) }}
                >
                  {/* <option value="">Select One</option> */}
                  <option value="Doctor1">Dr.Play Doctor1</option>
                  <option value="Doctor2">Dr.Play Doctor2</option>
                  <option value="Doctor3">Dr.Play Doctor2</option>
                </select>
                {/* <p className="text-red-500">
                  {errors.itemDetails?.message && "please slect Item Details "}
                </p> */}
              </div>
              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700"
                >
                  Item Code
                </label>
                <div className="mt-1">
                  <input
                    disabled={status}
                    type="text"
                    // {...register("itemCode")}
                    onChange={(e) => setItemCode(e.target.value)}
                    id="itemCode"
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                  {/* <p className="text-red-500">
                    {errors.itemDetails?.message && "Enter Item Code "}
                  </p> */}
                </div>
              </div>
              <div>
                <label
                  htmlFor="location"
                  className="block text-sm font-medium text-gray-700"
                >
                  Location
                </label>
                <select
                  disabled={status}
                  id="location"
                  onChange={(e) => setLocation(e.target.value)}
                  // {...register("location")}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  <option value="">Select One</option>
                  <option value="FacilityId1">Facility1</option>
                  <option value="FacilityId2">Facility2</option>
                  <option value="FacilityId3">Facility3</option>
                </select>
                {/* <p className="text-red-500">
                  {errors.location?.message && "Select Location"}
                </p> */}
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700"
                >
                  Price
                </label>
                <div className="mt-1">
                  <input
                    disabled={status}
                    type="number"
                    onChange={(e) => setPrice(e.target.value)}
                    // {...register("price")}
                    id="price"
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                  {/* <p className="text-red-500">
                    {errors.price?.message && "Enter Price"}
                  </p> */}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    disabled={status}
                    id="remember-me"
                    type="checkbox"
                    // {...register('remember-me')}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor="remember-me"
                    className="ml-2 block text-sm text-gray-900"
                  >
                    Active
                  </label>
                </div>
              </div>

              <div>
                <button
                  disabled={status}
                  style={{
                    backgroundColor: status ? "#6B7AA1" : "",
                    pointerEvents: status ? "none" : "initial",
                    color: status ? "lightgray" : "",
                  }}
                  type="submit"
                  onClick={onFormSubmit}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default ItemMaster;
