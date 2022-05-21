import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import skuservice from '../../services/sku.service';
const Skuview: NextPage = () => {
    const router = useRouter();
    console.log(router.query.skuId)
    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    const [AddSKUInfo, SetAddSKUInfo] = useState('');
    useEffect(() => {
        getSKUInfo(router?.query?.skuId);
    }, []
    );

    const getSKUInfo = async (skuId: any) => {
        const Result = await skuservice.viewSkudata(skuId);
        const viewresult = JSON.parse(JSON.stringify(Result));
      // SetAddSKUInfo(viewresult);
        //alert(JSON.stringify(viewresult));
        console.log(viewresult)
    }
  
    return (
        <>

            <div className='mx-auto px-6 pb-14 mt-4'>
                <div className='max-full mx-auto'>
                <div className="bg-white py-4 shadow rounded-lg mb-2">
                        <div className='px-4 py-5 sm:px-6'>
                            
                        <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>SKU View</h2>
                            <div className='grid grid-cols-12 gap-6 mb-3'>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                        Test Id</label>
                                    <strong>{AddSKUInfo}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Name">
                                        Test Name</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Sample Needed">
                                        Sample Needed</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Department Name">
                                        Department Name</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Type Of Specimen">
                                        Type Of Specimen</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conduct In Report Format">
                                        Conduct In Report Format</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Service Group Name">
                                        Service Group Name</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Service Sub Group Name">
                                        Service Sub Group Name</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conduction Applicable">
                                        Conduction Applicable</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conducting Doctor Mandatory">
                                        Conducting Doctor Mandatory</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Mandate Additional Info">
                                        Mandate Additional Info</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Unit Charge">
                                        Unit Charge</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Results Entry Applicable">
                                        Results Entry Applicable</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Insurance Category">
                                        Insurance Category</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Pre Authorization Required">
                                        Pre Authorization Required</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Allow Rate Increase">
                                        Allow Rate Increase</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Allow Rate Decrease">
                                        Allow Rate Decrease</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Do Not Auto Share Results">
                                        Do Not Auto Share Results</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Duration">
                                        Test Duration</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Prescribable">
                                        Prescribable</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Status">
                                        Status</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Submit">
                                        Submit</label>
                                    <strong>{"item?.fieldName"}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>)
}
export default Skuview;