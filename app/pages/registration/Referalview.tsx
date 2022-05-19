import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
const Referalview: NextPage = () => {

    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    const [AddReferralInfo, SetAddReferralInfo] = useState('');
    useEffect(() => {
    }, []
    );

    const getAddReferralInfo = async (data: any) => {

        let AddReferralObj = {
        };

        alert(JSON.stringify(AddReferralObj))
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
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Title">
                                            Title</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Full Name">
                                            Full Name</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Date Of Birth">
                                            Date Of Birth</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Age">
                                            Age</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Qualification(s)">
                                            Qualification(s)</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Medical Reg.No">
                                            Medical Reg.No</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Speciality">
                                            Speciality</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Gender">
                                            Gender</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Mobile No">
                                            Mobile No</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Email id">
                                            Email id</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Is Surgeon">
                                            Is Surgeon</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Is Consultant">
                                            Is Consultant</label>
                                        <strong>{"item?.fieldName"}</strong>
                                    </div>
                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="About Referral">
                                            About Referral</label>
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
                                </>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>)
}
export default Referalview;