import { Fragment, useEffect, useState } from "react";
import  {useForm}  from 'react-hook-form';
// import { useRef } from "react";
// import { yupResolver } from '@hookform/resolvers/yup';
// import * as yup from 'yup';
import axios from "axios";

const EditItems = ({ ApiData }: any) => {



    const [location, setLocation] = useState('');
    const [locationId, setLocationId] = useState('');
    const [pirce, setPrice] = useState('');
    const [serviceId, setServiceId] = useState('');
    const [serviceName, setServiceName] = useState('');
    const [itemDetails, setItemDetails] = useState('');
    const [itemDetailsId, setItemDetailsId] = useState('');
    const [allProduct , setAllProduct] = useState(ApiData);

    const { register, handleSubmit, formState: { errors, isDirty, isValid } } = useForm({
        defaultValues : ApiData
    });

    console.log(serviceName,"Seroce Name") 
    //=============Main Console Data ==============//
    console.log(`Edit Items Form main Data ===` , ApiData);
    //=============Main Console Data ==============//


   
    useEffect(()=>{
        setServiceName(ApiData?.serviceType?.serviceTypeName);
        setItemDetails(ApiData?.itemDetails?.itemDetailsName);
        setItemDetailsId(ApiData?.itemId);
        setLocation(ApiData?.location?.locationName);
        setPrice(ApiData?.price);
    });

    const apiSchema = {
        patientId: "1c7a83ad-e032-42c2-8231-bd3c611f5fd8",
        itemList: [
          {
            itemId: "29671ec7-fbc3-4124-82c3-baf8c90dfd18",
            serviceType: {
              serviceTypeId: serviceId,
              serviceTypeName: serviceName,
            },
            itemDetails: {
              itemDetailsId: itemDetailsId,
              itemDetailsName: itemDetails,
              itemDetailsSpecification: "General Physician",
            },
            location: {
              locationId: locationId,
              locationName: location,
            },
            price: pirce,
            quantity: 1,
            isPaymentRequired: "true",
            isRemoved: "false",
            others: "",
          },
        ],
        orderTotalPrice: ApiData?.orderTotalPrice,
        orderDate: ApiData?.orderDate,
        discountAmount: ApiData?.discountAmount,
        couponDetails: "0",
        patientDetails: [
          {
            patientName: ApiData?.patientDetails?.patientName,
            mobileNo: ApiData?.patientDetails?.mobileNo,
            emailId: ApiData?.patientDetails?.emailId,
            address: ApiData?.patientDetails?.address,
          },
        ],
        status: "",
        orderId: ApiData?.orderId,
        paymentMode: "",
        cancelReason: "",
        reopenReason: "",
        finalizedDate: "",
        paymentstatus: "",
      };
 
  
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
  
    const updateHandler = () => {
        axios.post(`https://payments.play.medeintegra.dev/orders/ahll/orders`, apiSchema)
          .then((res) => {
            console.log(res, "Response from  Edit Items List Component");
          });
        alert("hello")
      };
    
    const onFormSubmit = (formData: any) => {

        console.log(formData);
    }
    return (
        <form>
            <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                   
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Add/Edit ITEM 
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
                                            value={allProduct?.serviceType?.serviceTypeName }
                                            defaultValue={allProduct?.serviceType?.serviceTypeName} {...register('serviceType.serviceTypeName' ,{required : "Please Select Service Type"})}
                                            id="serviceType"
                                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                        >
                                            <option value="" >-- Service Type --</option>
                                            <option value="consultation">consultation</option>
                                            <option value="test">test </option>
                                            <option value="package">package</option>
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
                                            //   disabled={status}
                                            value={allProduct?.itemDetails?.itemDetailsName  }
                                            defaultValue={ allProduct ? allProduct?.itemDetails?.itemDetailsName : ''} {...register('itemDetails.itemDetailsName' ,{required : "Please Select Item Type"})}
                                            id="serviceitemDetailsType"
                                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                            onChange={(e) => onItemDetailsHandler(e)}
                                        >

                                            <option value="OP Registration">OP Registration</option>                                           
                                            <option value="Dr.gopi">Dr.gopi</option>                                           
                                             <option value="Doctor1">Dr.Play Doctor1</option>
                                            <option value="Doctor2">Dr.Play Doctor2</option>
                                            <option value="Doctor3">Dr.Play Doctor2</option>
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

                                                // disabled={status}
                                                type="text"
                                                // value={itemDetailsId}
                                                onChange={(e) => setItemDetailsId(e.target.value)}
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
                                            //   disabled={status}
                                            id="location"
                                            // onChange={(e) => locationHandler(e)}
                                            // {...register("location")}
                                            value={allProduct?.serviceType?.serviceTypeName}
                                            defaultValue={ allProduct ? allProduct?.serviceType?.serviceTypeName : ''} {...register('serviceType' ,{required : "Please Select Service Type"})}
                                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                        >
                                            {/* <option value="FacilityId1">{res?.location?.locationName}</option> */}
                                            <option value="FacilityId1">Facility1</option>
                                            <option value="FacilityId2">Facility2</option>
                                            <option value="FacilityId3">Facility3</option>
                                        </select>

                                    </div>

                                    <div>
                                        <label
                                            htmlFor="price"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Price
                                        </label>
                                        <div className="mt-1">
                                            <input defaultValue={ allProduct?.price} value={ allProduct?.price}
                                                // disabled={status}
                                                type="number"
                                                // value={pirce}
                                                // placeholder={res?.price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                id="price"
                                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="price"
                                            className="block text-sm font-medium text-gray-700"
                                        >
                                            Quantity
                                        </label>
                                        <div className="mt-1">
                                            <input defaultValue={ allProduct?.quantity} value={ allProduct?.quantity}
                                                // disabled={status}
                                                type="number"
                                                // value={pirce}
                                                // placeholder={res?.price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                id="quantity"
                                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                            />
                                        </div>
                                    </div>

                                 <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <input
                                                // disabled={status}
                                                id="remember-me"
                                                type="checkbox"
                                                // onChange={(e) => activehandler(e)}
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
                                            //   disabled={status}
                                            style={{
                                                backgroundColor: status ? "#6B7AA1" : "",
                                                pointerEvents: status ? "none" : "initial",
                                                color: status ? "lightgray" : "",
                                            }}
                                            type="submit"
                                            onClick={updateHandler}

                                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            Update
                                        </button>
                                    </div>
                                 </form>
                            </div>
                        
                </div>
            </div> 
        </form>
    );
}
export default EditItems;