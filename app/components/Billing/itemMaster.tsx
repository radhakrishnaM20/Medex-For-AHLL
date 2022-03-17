import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import axios from "axios";
import Router from "next/router";



const ItemMaster = ({ status, itemsArray, ItemId}: any) => {
  
  const [ mapItem, setMapItem] = useState();
  
  console.log(status, 'status')

  console.log(itemsArray, "array in itemmaste   r");
  const onFormSubmit = (content: any) => {
    content.preventDefault();
  };

const ItemMaster = ({ status }: any) => {

  const [itemCode, setItemCode] = useState('');
  const [location, setLocation] = useState('');
  const [locationId, setLocationId] = useState('');
  const [pirce, setPrice] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [itemDetails, setItemDetails] = useState('');
  const [itemDetailsId, setItemDetailsId] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [itemStatus , setItemStatus] = useState(false);

  const itemSchema = {
    "serviceType": {
      "serviceTypeId": serviceId,
      "serviceTypeName": serviceName
    },
    "itemDetails": {
      "itemDetailsId": itemDetailsId,
      "itemDetailsName": itemDetails,
      "itemDetailsSpecification": "Test"
    },
    "location": {
      "locationId": locationId,
      "locationName": location
    },
    "price": pirce,
    "active": isActive
  }

  const OnServiceType = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let serviceTypeVal = e.target.value;
    setServiceId(serviceTypeVal);
    setServiceName(val);
  }
  const onItemDetailsHandler = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let itemTypeVal = e.target.value;
    setItemDetails(val);
    setItemDetailsId(itemTypeVal);
  }
  const locationHandler = async (e: any) => {
    let val = e.target.options[e.target.options.selectedIndex].text;
    let itemTypeVal = e.target.value;
    setLocation(val);
    setLocationId(itemTypeVal);
  }

  const onFormSubmit = async(e: any) => {
    e.preventDefault();
    try {
      await axios.post('https://8d9f-183-82-1-143.ngrok.io/Item/ahll/createItem', itemSchema).then((res) => {
        console.log("Item Master Response ===> ", res);
        if(res.data.status === "Success" && res.data.message === "ok"){
          setItemStatus(true);
          setTimeout(()=>{
            Router.push('../itemListMaster');
          },1000)
        }
      })
    } catch (err) {
      console.log(err);
    }
  };

  const activehandler = (e: any) => {
    let isChecked = e.target.checked;
    setIsActive(isChecked);
  }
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
        {itemStatus && <p className="text-green-500 p-3"> Item Added Success !</p>}
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <form className="space-y-6">
              <div>
                <label
                  htmlFor="serviceType"
                  className="block text-sm font-medium text-gray-700 flex"
                >
                  Service Type
                </label>
                <select onChange={(e) => OnServiceType(e)}
                  disabled={status}
                  id="serviceType"
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  
                <option>{itemsArray?.serviceType?.serviceTypeName}</option> <option>Select One</option>
                  
                  

                  <option value="100">Consultation Booking</option>
                  <option value="101">Test Booking</option>
                  <option value="102">Package Booking</option>
                </select>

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
                  className="mt-1 flex block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  onChange={(e) => onItemDetailsHandler(e)}
                >
                  
                  <option>{itemsArray?.itemDetails?.itemDetailsName}</option><option>Select One</option>
                  
                  <option>United States</option>
                  <option>Canada</option>
                  <option>Mexico</option>
                  
                </select>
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
                    onChange={(e) => setItemCode(e.target.value)}
                    id="itemCode"
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />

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
                  onChange={(e) => locationHandler(e)}
                  // {...register("location")}
                  className="mt-1 flex block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  
                  <option>{itemsArray?.location?.locationName}</option> <option>Select One</option>
                  
                 
                  <option value="FacilityId1">Facility1</option>
                  <option value="FacilityId2">Facility2</option>
                  <option value="FacilityId3">Facility3</option>
                </select>

              </div>

              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700 flex"
                >
                  Price
                </label>
                <div className="mt-1">
                  <input
                    disabled={status}
                    type="number"
                    onChange={(e) => setPrice(e.target.value)}
                    id="price"
                    placeholder={itemsArray?.price}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    disabled={status}
                    id="remember-me"
                    type="checkbox"
                    checked={itemsArray?.active}
                    onChange={(e) => activehandler(e)}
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
}
export default ItemMaster;
