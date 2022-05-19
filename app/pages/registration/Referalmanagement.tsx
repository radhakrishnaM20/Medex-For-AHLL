import { NextPage } from "next";
import Router, { useRouter } from "next/router";
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
const Referalmanagement: NextPage = () => {


    let router = useRouter();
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
    const [AddReferralInfo, SetAddReferralInfo] = useState('');

    useEffect(() => {
        getAddReferralInfo()
    }, []
    );

    const getAddReferralInfo = async () => {

    }

    const addAddReferralInfo = async (e: any) => {       
        Router.push("/registration/Referaladd");
    }



    const editAddReferralInfo = async () => {
        Router.push("/registration/Referalview")
    }

    const viewAddReferralInfo = async () => {
        router.push("/registration/Referalview")
    }

    return (
        <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">

                   
                            <div className='mx-auto'>
                                <div className='max-full mx-auto'>
                                    <div className='bg-white  overflow-hidden sm:rounded-lg'>
                                        <div className='px-2 py-5 sm:px-2'>
                                            <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Add Referral</h2>

                                            <div className='text-right mb-3'>
                                                 <button  type="button" className="bg-gray-500 hover:bg-gray-700 text-white font-normal py-2 px-2 ml-6 rounded focus:outline-none focus:shadow-outline" onClick={addAddReferralInfo}>Add Record</button>
                                                 
                                                 </div>
                                                <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-2 lg:-mx-2">
                                               <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-2">
                                            <div className='overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>
                                               
                                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                        <th scope="col" className="px-6 py-3">Title</th>
                                                        <th scope="col" className="px-6 py-3">Full Name</th>
                                                        <th scope="col" className="px-6 py-3">Date Of Birth</th>
                                                        <th scope="col" className="px-6 py-3">Age</th>
                                                        <th scope="col" className="px-6 py-3">Qualification(s)</th>
                                                        <th scope="col" className="px-6 py-3">Medical Reg.No</th>
                                                        <th scope="col" className="px-6 py-3">Speciality</th>
                                                        <th scope="col" className="px-6 py-3">Gender</th>
                                                        <th scope="col" className="px-6 py-3">Mobile No</th>
                                                        <th scope="col" className="px-6 py-3">Email id</th>
                                                        <th scope="col" className="px-6 py-3">Is Surgeon</th>
                                                        <th scope="col" className="px-6 py-3">Is Consultant</th>
                                                        <th scope="col" className="px-6 py-3">About Referral</th>
                                                        <th scope="col" className="px-6 py-3">Status</th>
                                                        <th scope="col" className="px-6 py-3">Submit</th>
                                                        <th scope="col" className="px-6 py-3">Actions</th>
                                                    </thead>
                                                    <tbody>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4">{ }</td>
                                                        <td className="px-6 py-4"><a href="#" onClick={(e) => editAddReferralInfo()}>Edit</a>
                                                        <a href="#" onClick={viewAddReferralInfo}>View</a></td>
                                                    </tbody>
                                                </table>
                                                </div>
                                            </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
   

                    </div>
                </div>
            </div>
        </>
    )

}
export default Referalmanagement