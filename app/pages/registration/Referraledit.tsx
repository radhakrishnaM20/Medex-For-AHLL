import { NextPage } from "next";
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import ReferralService from '../../services/referrals.service'

const ReferralEdit: NextPage = () => {
    let router = useRouter();
    let referralid = router?.query?.refid;
    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    const [ReferralType, SetReferralType] = useState('');
    const [ReferralName, SetReferralName] = useState('');
    const [ReferralSpeciality, SetSpeciality] = useState('');
    const [ReferralLocation, SetReferralLocation] = useState('');
    const [ReferralMobileNo, SetReferralMobileNo] = useState('');
    const [ReferralEmailid, SetReferralEmailid] = useState('');
    const [ReferralStatus, SetReferralStatus] = useState('');

    useEffect(() => {
        getReferralInfo(referralid);
    }, []
    );

    const getReferralInfo = async (referralid: any) => {
        let ReferralObj = await ReferralService.viewReferral(referralid);
        const result = JSON.parse(JSON.stringify(ReferralObj?.data?.referral));
        SetReferralName(result?.['referralName']);
        SetReferralType(result?.['referralType']);
        SetSpeciality(result?.['referralSpeciality']);
        SetReferralLocation(result?.['location']);
        SetReferralStatus(result?.['isActive']);
        SetReferralMobileNo(result?.['contactInfo']?.['phoneNo']);
        SetReferralEmailid(result?.['contactInfo']?.['emailId']);
    }
    const updateEditReferralInfo = async (data: any) => {

        // alert(ReferralSpeciality);
        // alert(ReferralStatus);
        let EditReferralObj = {
            "referralName": data.ReferralName,
            "referralType": data.ReferralType,
            "referralSpeciality": data.ReferralSpeciality,
            "location": data.ReferralLocation,
            "contactInfo": {
                "phoneNo": data.ReferralMobileNo,
                "emailId": data.ReferralEmailid,
            },
            "isActive": data.ReferralStatus,
        };
     //   alert(JSON.stringify(EditReferralObj))
        const result = await ReferralService.updateReferral(referralid, EditReferralObj);
        if(result.data.message=='ok')
        {
            alert("Referral Details Updated Succesfully");
        }
        //alert(JSON.stringify(result))
        router.push("/registration/Referalmanagement")
        
    }

    return (
        <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                        <form method='POST' onSubmit={handleSubmit(updateEditReferralInfo)}>
                            <div className='mx-auto pb-14'>
                                <div className='max-full mx-auto'>
                                    <div className='bg-white  overflow-hidden sm:rounded-lg'>
                                        <div className='py-1'>
                                            <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Edit Referral</h2>
                                            <div className='grid grid-cols-12 gap-6 mb-3'>
                                                <>
                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralName">
                                                            Referral Name</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ReferralName' type='text' placeholder='Referral Name' defaultValue={ReferralName} maxLength={65}  {...register('ReferralName', { required: 'Please enter referral name', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.ReferralName?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralType">
                                                            Referral Type</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ReferralType' type='text' placeholder='Referral Type' defaultValue={ReferralType} maxLength={25}  {...register('ReferralType', { required: 'Please enter referral type', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.ReferralType?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralSpeciality">
                                                            Speciality</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ReferralSpeciality' type='text' placeholder='Speciality' defaultValue={ReferralSpeciality} maxLength={65}  {...register('ReferralSpeciality', { required: 'Please enter speciality', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.ReferralSpeciality?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralLocation">
                                                            Location</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ReferralLocation' type='text' placeholder='Referral Location' defaultValue={ReferralLocation} maxLength={65}  {...register('ReferralLocation', { required: 'Please enter location', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.ReferralLocation?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralMobileNo">
                                                            Mobile No</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ReferralMobileNo' type='text' placeholder='Mobile No' defaultValue={ReferralMobileNo} maxLength={10}  {...register('ReferralMobileNo', { required: 'Please enter mobile no', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.ReferralMobileNo?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralEmailid">
                                                            Email id</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ReferralEmailid' type='email' placeholder='Email id' defaultValue={ReferralEmailid} maxLength={65}  {...register('ReferralEmailid', { required: 'Please enter valid email id', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.ReferralEmailid?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralStatus">
                                                            Is Active</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ReferralStatus' defaultValue={ReferralStatus} {...register('ReferralStatus', { required: 'Please select status' })}>
                                                            <option value="">Select</option>
                                                            <option value="True">True</option>
                                                            <option value="False">False</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.ReferralStatus?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <button className='mt-7 bg-indigo-500 hover:bg-gray-700 text-white font-normal py-2 px-2 ml-6 rounded focus:outline-none focus:shadow-outline w-full'>Submit</button>
                                                    </div>
                                                </>
                                            </div>
                                        </div>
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
export default ReferralEdit