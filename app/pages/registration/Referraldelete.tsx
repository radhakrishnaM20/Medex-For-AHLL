import type { NextPage } from 'next';
import { Router, useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
const Referalview: NextPage = () => {

    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    const [ReferralInfo, SetReferralInfo] = useState('');
    let router=useRouter();
    let referralid=router?.query?.refid;
    useEffect(() => {
        getReferralInfo(referralid);
    }, []
    );

    const getReferralInfo = async (refid:any) => {

        //alert("referralid :: "+refid);
        let ReferralObj = "";
        alert(JSON.stringify(ReferralObj))
    }

    return (
        <>

            <div className='mx-auto px-6 pb-14 mt-4'>
                <div className='max-full mx-auto'>
                    <div className='bg-white  overflow-hidden sm:rounded-lg'>
                        <div className='px-4 py-5 sm:px-6'>
                            <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Referral View</h2>
                            <div className='grid grid-cols-12 gap-6 mb-3'>
                                <>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralName">
                                        Referral Name</label>
                                        <strong>{"item?.referralName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralType">
                                        Referral Type</label>
                                        <strong>{"item?.referralType"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Speciality">
                                            Speciality</label>
                                        <strong>{"item?.referralSpeciality"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralLocation">
                                            Location</label>
                                        <strong>{"item?.location"}</strong>
                                    </div>
                                   
                                   
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Mobile No">
                                            Mobile No</label>
                                        <strong>{"item?.phoneNo"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Email id">
                                            Email id</label>
                                        <strong>{"item?.emailId"}</strong>
                                    </div>
                                   
                                   
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Status">
                                            Status</label>
                                        <strong>{"item?.isActive"}</strong>
                                    </div>
                                   
                                </>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>)
}
export default Referalview;