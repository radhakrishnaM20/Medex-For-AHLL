import type { NextPage } from 'next';
import router, { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
const Skumanagement: NextPage = () => {

    let router = useRouter();
    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    const [TestId, SetTestId] = useState('');
    const [TestName, SetTestName] = useState('');
    const [SampleNeeded, SetSampleNeeded] = useState('');
    const [DepartmentName, SetDepartmentName] = useState('');
    const [TypeOfSpecimen, SetTypeOfSpecimen] = useState('');
    const [ConductInReportFormat, SetConductInReportFormat] = useState('');
    const [ServiceGroupName, SetServiceGroupName] = useState('');
    const [ServiceSubGroupName, SetServiceSubGroupName] = useState('');
    const [ConductionApplicable, SetConductionApplicable] = useState('');
    const [ConductingDoctorMandatory, SetConductingDoctorMandatory] = useState('');
    const [MandateAdditionalInfo, SetMandateAdditionalInfo] = useState('');
    const [UnitCharge, SetUnitCharge] = useState('');
    const [ResultsEntryApplicable, SetResultsEntryApplicable] = useState('');
    const [InsuranceCategory, SetInsuranceCategory] = useState('');
    const [PreAuthorizationRequired, SetPreAuthorizationRequired] = useState('');
    const [AllowRateIncrease, SetAllowRateIncrease] = useState('');
    const [AllowRateDecrease, SetAllowRateDecrease] = useState('');
    const [DoNotAutoShareResults, SetDoNotAutoShareResults] = useState('');
    const [TestDuration, SetTestDuration] = useState('');
    const [Prescribable, SetPrescribable] = useState('');
    const [Status, SetStatus] = useState('');
    const [AddSKUInfo, SetAddSKUInfo] = useState('');

    useEffect(() => {
        getAddSKUInfo()
    }, []
    );

    const getAddSKUInfo = async () => {

    }

    const addAddSKUInfo = async () => {
        
        router.push("/registration/Skuadd");
    }

    const editAddSKUInfo = async () => {
        router.push("/registration/Skuedit");
    }

    const viewAddSKUInfo = async () => {
        router.push("/registration/Skuview");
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
                        <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Sku Banagement Information</h2>

                        <div className='text-right mb-3'>
                            <button type="button" className="bg-indigo-500 hover:bg-gray-700 text-white font-normal py-2 px-2 ml-6 rounded focus:outline-none focus:shadow-outline" onClick={addAddSKUInfo}>Add Sku</button>

                        </div>
                        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-2 lg:-mx-2">
                            <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-2">
                                <div className='overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>

                                
                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                        <th scope="col" className="px-6 py-3">Test Id</th>
                                        <th scope="col" className="px-6 py-3">Test Name</th>
                                        <th scope="col" className="px-6 py-3">Sample Needed</th>
                                        <th scope="col" className="px-6 py-3">Department Name</th>
                                        <th scope="col" className="px-6 py-3">Type Of Specimen</th>
                                        <th scope="col" className="px-6 py-3">Conduct In Report Format</th>
                                        <th scope="col" className="px-6 py-3">Service Group Name</th>
                                        <th scope="col" className="px-6 py-3">Service Sub Group Name</th>
                                        <th scope="col" className="px-6 py-3">Conduction Applicable</th>
                                        <th scope="col" className="px-6 py-3">Conducting Doctor Mandatory</th>
                                        <th scope="col" className="px-6 py-3">Mandate Additional Info</th>
                                        <th scope="col" className="px-6 py-3">Unit Charge</th>
                                        <th scope="col" className="px-6 py-3">Results Entry Applicable</th>
                                        <th scope="col" className="px-6 py-3">Insurance Category</th>
                                        <th scope="col" className="px-6 py-3">Pre Authorization Required</th>
                                        <th scope="col" className="px-6 py-3">Allow Rate Increase</th>
                                        <th scope="col" className="px-6 py-3">Allow Rate Decrease</th>
                                        <th scope="col" className="px-6 py-3">Do Not Auto Share Results</th>
                                        <th scope="col" className="px-6 py-3">Test Duration</th>
                                        <th scope="col" className="px-6 py-3">Prescribable</th>
                                        <th scope="col" className="px-6 py-3">Status</th>
                                       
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
                                        <td className="px-6 py-4">{ }</td>
                                        <td className="px-6 py-4">{ }</td>
                                        <td className="px-6 py-4">{ }</td>
                                        <td className="px-6 py-4">{ }</td>
                                        <td className="px-6 py-4">{ }</td>
                                        <td className="px-6 py-4">{ }</td>
                                        <td className="px-6 py-4">
                                        <div className="flex">
                                        <a href="#" onClick={editAddSKUInfo}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
  <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
</svg></a>
                                        <a href="#" onClick={viewAddSKUInfo}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
</svg></a>
</div>
</td>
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
export default Skumanagement;