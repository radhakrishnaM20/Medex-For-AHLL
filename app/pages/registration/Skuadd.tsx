import { NextPage } from "next";
import { useRouter } from 'next/router';
import React from "react";
import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { useForm } from 'react-hook-form';
import skuservice from '../../services/sku.service';




const Skuadd: NextPage = () => {
  


    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    let router = useRouter();
    const [status, setStatus] = React.useState(0) // 0: no show, 1: show yes, 2: show no.

    const radioHandler = (status:any) => {
      setStatus(status);
    };
    const [Skulist, SetSkulist] = useState([]);
    const displaySkulist = async () => {
        const Result = await skuservice.getSkudata();
        const result = JSON.parse(JSON.stringify(Result));
      //  console.log(result?.data?.sku)
        SetSkulist(result?.data?.sku);
    };

    useEffect(() => {  
        displaySkulist();
    }, []
    );

  

    const saveAddSKUInfo = async (data: any) => {

        let AddSKUObj = {
            "TestId": data.TestId,
            "TestName": data.TestName,
            "SampleNeeded": data.SampleNeeded,
            "DepartmentName": data.DepartmentName,
            "TypeOfSpecimen": data.TypeOfSpecimen,
            "ConductInReportFormat": data.ConductInReportFormat,
            "ServiceGroupName": data.ServiceGroupName,
            "ServiceSubGroupName": data.ServiceSubGroupName,
            "ConductionApplicable": data.ConductionApplicable,
            "ConductingDoctorMandatory": data.ConductingDoctorMandatory,
            "MandateAdditionalInfo": data.MandateAdditionalInfo,
            "UnitCharge": data.UnitCharge,
            "ResultsEntryApplicable": data.ResultsEntryApplicable,
            "InsuranceCategory": data.InsuranceCategory,
            "PreAuthorizationRequired": data.PreAuthorizationRequired,
            "AllowRateIncrease": data.AllowRateIncrease,
            "AllowRateDecrease": data.AllowRateDecrease,
            "DoNotAutoShareResults": data.DoNotAutoShareResults,
            "TestDuration": data.TestDuration,
            "Prescribable": data.Prescribable,
            "Status": data.Status,
        };

        alert(JSON.stringify(AddSKUObj))
    }

    return (
        <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="py-4 rounded-lg mb-2">

                        <form method='POST' onSubmit={handleSubmit(saveAddSKUInfo)}>
                            <div className='mx-auto'>
                                <div className='max-full mx-auto'>


                                    <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Add SKU</h2>


                                    <div className='bg-white  overflow-hidden sm:rounded-lg mb-2'>
                                        <div className='px-4 py-5 sm:px-6'>

                                            <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Sku Type">
                                                    Sku Type
                                                </label>  <input className='mr-1' id='Skutype' type='radio' defaultValue='item'{...register('Skutype', { required: 'Please Select Sku Type', })} checked={status === 1} onClick={(e) => radioHandler(1)} /> Item
                                                <input className='mr-1 ml-10' id='Skutype' type='radio' defaultValue='package'{...register('Skutype', { required: 'Please Select Sku Type', })} checked={status === 2} onClick={(e) => radioHandler(2)} /> Package
                                                <div className='invalid-feedback text-sm text-red-500'>{errors.Skutype?.message}</div>
                                            </div>
                                        </div>
                                    </div>

                                   

                                    <div className='bg-white  overflow-hidden sm:rounded-lg mb-2'>
                                        <div className='px-4 py-5 sm:px-6'>

                                            <div className='grid grid-cols-12 gap-6 mb-3'>
                                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                    <label className='block text-sm font-medium text-gray-700' htmlFor="Skuname">
                                                        Name</label>
                                                    <input className='mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm' id='Skuname' type='text' placeholder='Sku Name' defaultValue='' maxLength={15}  {...register('Skuname', { required: 'Please Enter Name', })} />
                                                    <div className='invalid-feedback text-sm text-red-500'>{errors.Skuname?.message}</div>
                                                </div>

                                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                    <label className='block text-sm font-medium text-gray-700' htmlFor="Code">
                                                        Code</label>
                                                    <input className='mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm' id='Code' type='text' placeholder='Code' defaultValue='' maxLength={65}  {...register('Code', { required: 'Please Enter Code', })} />
                                                    <div className='invalid-feedback text-sm text-red-500'>{errors.Code?.message}</div>
                                                </div>

                                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                    <label className='block text-sm font-medium text-gray-700' htmlFor="Description">
                                                        Description</label>
                                                    <input className='mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm' id='Description' type='text' placeholder='Description' defaultValue='' maxLength={65}  {...register('Description', { required: 'Please Enter Description', })} />
                                                    <div className='invalid-feedback text-sm text-red-500'>{errors.Description?.message}</div>
                                                </div>

                                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                    <label className='block text-sm font-medium text-gray-700' htmlFor="Test Name">
                                                        Price</label>
                                                    <input className='mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm' id='Price' type='text' placeholder='Price' defaultValue='' maxLength={65}  {...register('Price', { required: 'Please Enter Price', })} />
                                                    <div className='invalid-feedback text-sm text-red-500'>{errors.Price?.message}</div>
                                                </div>

                                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                    <label className='block text-sm font-medium text-gray-700' htmlFor="Group">
                                                        Group</label>
                                                    <select className='mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm' id='Group'  {...register('Group', { required: 'Please Select Group', })}>
                                                        <option value="">Select</option>
                                                        <option value="Yes">Yes</option>
                                                        <option value="No">No</option>
                                                    </select><div className='invalid-feedback text-sm text-red-500'>{errors.Group?.message}</div> </div>

                                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                    <label className='block text-sm font-medium text-gray-700' htmlFor="Subgroup">
                                                        Sub Group</label>
                                                    <select className='mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm' id='Subgroup'  {...register('Subgroup', { required: 'Please Select Sub Group', })}>
                                                        <option value="">Select</option>
                                                        <option value="N/A">N/A</option>
                                                    </select>
                                                    <div className='invalid-feedback text-sm text-red-500'>{errors.Subgroup?.message}</div> </div>

                                            

                                            </div>
                                        </div>
                                    </div>




                                 
                                   {status === 2 && 
                                   
                                   <div className='bg-white  overflow-hidden sm:rounded-lg mb-2'>
                                   <div className='px-4 py-5 sm:px-6'>

                                   <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-2 lg:-mx-2" style={{maxHeight:300}} >
                                       <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-2">
                                           <div className='overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>
                                               <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                                   <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                       <th scope="col" className="px-6 py-3"> <input type="checkbox" /> </th>
                                                       <th scope="col" className="px-6 py-3">Test Id</th>
                                                       <th scope="col" className="px-6 py-3">Test Name</th> 
                                                       <th scope="col" className="px-6 py-3">Service Group Name</th>
                                                       <th scope="col" className="px-6 py-3">Service Sub Group Name</th>
                                                       <th scope="col" className="px-6 py-3">Unit Charge</th>
                                                     
                                                   </thead>
                                                   <tbody>
                                                   {Skulist?.map((skudata: any, idx) => (
                 <tr
                   key={idx}
                   className={idx % 2 === 0 ? undefined : "bg-gray-50"}
                 >
                   <td className="px-6 py-3 text-sm font-medium text-gray-900">
                   <input type="checkbox" />
                   </td>
                                                       <td className="px-6 py-4">{skudata.test_id}</td>
                                                       <td className="px-6 py-4">{skudata.TestName }</td>                                                      
                                                       <td className="px-6 py-4">{skudata.ServiceGroupName }</td>
                                                       <td className="px-6 py-4">{skudata.ServiceSubGroupName }</td>
                                                       <td className="px-6 py-4">{ skudata.UnitCharge}</td>
                                                   
                                                       </tr>
                                                       ))}
                                                   </tbody>
                                               </table>

                                           </div>
                                       </div>
                                   </div>


                                   </div>
                               </div>


                                   }










                                  


                                    <div className='w-100 text-right'>
                                                    <input className='mt-5 cursor-pointer bg-indigo-700 shadow appearance-none border rounded py-2 px-3 text-gray-100 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='submit' name='submit' type='submit' />
                                                </div>


                                </div>
                            </div>
                        </form>


                    </div>
                </div>
            </div>
        </>
    )

}
export default Skuadd