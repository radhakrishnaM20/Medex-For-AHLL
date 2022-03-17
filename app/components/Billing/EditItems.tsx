import { Fragment, useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import { useRef } from "react";
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from "axios";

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
    PriorAuthMode: yup.string().required()
});

const EditItems = ({ ApiData }: any) => {

    const [data, setData] = useState([]);

    const[serviceType , setServiceType ] = useState('');
    const[itemDetails , setItemDetails ] = useState('');
    const[itemCode , setItemCode ] = useState('');
    const[location , setLocation ] = useState('');
    const[itemPrice , setItemPrice ] = useState('');

    const { register, handleSubmit, formState: { errors, isDirty, isValid } } = useForm({
        resolver: yupResolver(schema),
        mode: "onChange"
    });
    console.log(ApiData, "Apidata in Edit Items ===");

    // for(let i = 0 ; i < ApiData.length-1 ; i++){
    //     // console.log(ApiData[i] ,"Loop API");
    //     const loop = ApiData[i];
    //     setData(loop);
    // }

    useEffect(()=>{
        setServiceType(ApiData[0]?.serviceType?.serviceTypeName);
        setItemDetails(ApiData[0]?.itemDetails?.itemDetailsName);
        setItemCode(ApiData[0]?.itemId);
        setLocation(ApiData[0]?.location?.locationName);
        setItemPrice(ApiData[0]?.price);
        console.log(ApiData[0]?.itemDetails?.itemDetailsName);
        console.log(ApiData[0]?.itemId);
        console.log(ApiData[0]?.serviceType?.serviceTypeName);
        console.log(ApiData[0]?.location?.locationName);
        console.log(ApiData[0]?.itemPrice);
    });

    let updateSchema = {
        serviceType,
        itemDetails,
        itemCode,
        location,
        itemPrice
    }


    const onFormSubmit = (formData: any) => {

        console.log(formData);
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
                    {ApiData.map((res: any) => {
                        return (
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
                                            onChange={(e) => setServiceType(e.target.value)}
                                            //   disabled={status}
                                            id="serviceType"
                                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                        >
                                            <option value="100">{serviceType}</option>
                                            {/* <option value="100">Consultation</option> */}
                                            <option value="101">Test </option>
                                            <option value="102">Package</option>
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
                                            id="serviceitemDetailsType"
                                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                          onChange={(e) => setItemDetails(e.target.value)}
                                        >

                                             <option value="Doctor1">{itemDetails}</option>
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
                                                value={itemCode}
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
                                            //   disabled={status}
                                            id="location"
                                              onChange={(e) => setLocation(e.target.value)}
                                            // {...register("location")}
                                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                        >
                                            <option value="FacilityId1">{location}</option>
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
                                            <input
                                                // disabled={status}
                                                type="number"
                                                value={itemPrice}
                                                onChange={(e) => setItemPrice(e.target.value)}
                                                id="price"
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
                                            onClick={onFormSubmit}

                                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            Update
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )
                    })}

                </div>
            </div>
        </Fragment>
    );
}
export default EditItems;