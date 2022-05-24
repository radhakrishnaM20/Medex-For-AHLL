import type { NextPage } from 'next';
import { Router, useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import ReferralService from '../../services/referrals.service'
const Referalview: NextPage = () => {
    let router = useRouter();
    let referralid = router?.query?.refid;
    const [ReferralType, SetReferralType] = useState('');
    const [ReferralName, SetReferralName] = useState('');
    const [Speciality, SetSpeciality] = useState('');
    const [ReferralLocation, SetReferralLocation] = useState('');
    const [ReferralMobileNo, SetReferralMobileNo] = useState('');
    const [ReferralEmailid, SetReferralEmailid] = useState('');
    const [ReferralStatus, SetReferralStatus] = useState<boolean>();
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

    return (
        <>
            <div className='mx-auto px-6 pb-14 mt-4'>
                <div className='max-full mx-auto'>
                    <div className='bg-white  overflow-hidden sm:rounded-lg'>
                        <div className='px-4 py-5 sm:px-6'>
                            <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Referral View</h2>
                            <div className='grid grid-cols-12 gap-6 mb-3'>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralName">
                                        Referral Name</label>
                                    <strong>{ReferralName}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralType">
                                        Referral Type</label>
                                    <strong>{ReferralType}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Speciality">
                                        Speciality</label>
                                    <strong>{Speciality}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="ReferralLocation">
                                        Location</label>
                                    <strong>{ReferralLocation}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Mobile No">
                                        Mobile No</label>
                                    <strong>{ReferralMobileNo}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Email id">
                                        Email id</label>
                                    <strong>{ReferralEmailid}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Status">
                                        Status</label>
                                    <strong>{ReferralStatus}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>)
}
export default Referalview;