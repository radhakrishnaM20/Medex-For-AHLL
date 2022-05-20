import { NextPage } from "next";
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
const Referaledit: NextPage = () => {

    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    const [Title, SetTitle] = useState('');
    const [FullName, SetFullName] = useState('');
    const [DateOfBirth, SetDateOfBirth] = useState('');
    const [Age, SetAge] = useState('');
    const [Qualifications, SetQualifications] = useState('');
    const [MedicalRegNo, SetMedicalRegNo] = useState('');
    const [Speciality, SetSpeciality] = useState('');
    const [Gender, SetGender] = useState('');
    const [MobileNo, SetMobileNo] = useState('');
    const [Emailid, SetEmailid] = useState('');
    const [IsSurgeon, SetIsSurgeon] = useState('');
    const [IsConsultant, SetIsConsultant] = useState('');
    const [AboutReferral, SetAboutReferral] = useState('');
    const [Status, SetStatus] = useState('');

    useEffect(() => {
    }, []
    );

    const saveAddReferralInfo = async (data: any) => {

        let AddReferralObj = {
            "Title": data.Title,
            "FullName": data.FullName,
            "DateOfBirth": data.DateOfBirth,
            "Age": data.Age,
            "Qualification(s)": data.Qualifications,
            "MedicalReg.No": data.MedicalRegNo,
            "Speciality": data.Speciality,
            "Gender": data.Gender,
            "MobileNo": data.MobileNo,
            "Emailid": data.Emailid,
            "IsSurgeon": data.IsSurgeon,
            "IsConsultant": data.IsConsultant,
            "AboutReferral": data.AboutReferral,
            "Status": data.Status,
        };

        alert(JSON.stringify(AddReferralObj))
    }

    return (
        <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">


                        <form method='POST' onSubmit={handleSubmit(saveAddReferralInfo)}>
                            <div className='mx-auto pb-14'>
                                <div className='max-full mx-auto'>
                                    <div className='bg-white  overflow-hidden sm:rounded-lg'>
                                        <div className='py-1'>
                                            <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Edit Referral</h2>
                                            <div className='grid grid-cols-12 gap-6 mb-3'>
                                                <>
                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Title">
                                                            Title</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Title'  {...register('Title', { required: 'Please select title', })}>
                                                            <option value="">Select</option>
                                                            <option value="Dr.">Dr.</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.Title?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Full Name">
                                                            Full Name</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='FullName' type='text' placeholder='Full name' defaultValue='na' maxLength={65}  {...register('FullName')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.FullName?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Date Of Birth">
                                                            Date Of Birth</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='DateOfBirth' type='date' placeholder='Date Of Birth' defaultValue='2022-05-19' maxLength={15}  {...register('DateOfBirth')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.DateOfBirth?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Age">
                                                            Age</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Age' type='number' placeholder='Age' defaultValue='0' maxLength={3}  {...register('Age')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.Age?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Qualification(s)">
                                                            Qualification(s)</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Qualification(s)' type='text' placeholder='Qualification' defaultValue='na' maxLength={65}  {...register('Qualification(s)')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.Qualifications?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Medical Reg.No">
                                                            Medical Reg.No</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='MedicalReg.No' type='text' placeholder='Medical Reg.No' defaultValue='na' maxLength={15}  {...register('MedicalReg.No')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.MedicalRegNo?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Speciality">
                                                            Speciality</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Speciality' type='text' placeholder='Speciality' defaultValue='na' maxLength={65}  {...register('Speciality')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.Speciality?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Gender">
                                                            Gender</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Gender'  {...register('Gender', { required: 'Please select gender', })}>
                                                            <option value="">Select</option>
                                                            <option value="Male">Male</option>
                                                            <option value="Female">Female</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.Gender?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Mobile No">
                                                            Mobile No</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='MobileNo' type='text' placeholder='Mobile No' defaultValue='na' maxLength={10}  {...register('MobileNo', { required: 'Please enter mobile no', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.MobileNo?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Email id">
                                                            Email id</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Emailid' type='email' placeholder='Email id' defaultValue='na@na.com' maxLength={65}  {...register('Emailid', { required: 'Please enter valid email id', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.Emailid?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Is Surgeon">
                                                            Is Surgeon
                                                        </label>  <input className='mx-2' id='Is Surgeon' type='radio' defaultValue='Yes'{...register('IsSurgeon', { required: 'Please select is surgeon', })} />Yes
                                                        <input className='mx-2' id='Is Surgeon' type='radio' defaultValue='No'{...register('IsSurgeon', { required: 'Please select is surgeon', })} />No
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.IsSurgeon?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Is Consultant">
                                                            Is Consultant
                                                        </label>  <input className='mx-2' id='Is Consultant' type='radio' defaultValue='Yes'{...register('IsConsultant', { required: 'Please select is consultant', })} />Yes
                                                        <input className='mx-2' id='Is Consultant' type='radio' defaultValue='No'{...register('IsConsultant', { required: 'Please select is consultant', })} />No
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.IsConsultant?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="About Referral">
                                                            About Referral  </label>
                                                        <textarea className='shadow appearance-none border-gray-500 border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='About Referral' placeholder='About Referral' defaultValue='na' maxLength={500} {...register('AboutReferral', { required: 'Please enter about referral', })} ></textarea>
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.AboutReferral?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Status">
                                                            Status</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Status'  {...register('Status', { required: 'Please select status', })}>
                                                            <option value="">Select</option>
                                                            <option value="Active">Active</option>
                                                            <option value="Inactive">Inactive</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.Status?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <button className='mt-7 bg-indigo-500 hover:bg-gray-700 text-white font-normal py-2 px-2 ml-6 rounded focus:outline-none focus:shadow-outline w-full'>Submit</button>
                                                    </div>
                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                    <button className='mt-7 bg-indigo-500 hover:bg-gray-700 text-white font-normal py-2 px-2 ml-6 rounded focus:outline-none focus:shadow-outline w-full'>Cancel</button>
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
export default Referaledit