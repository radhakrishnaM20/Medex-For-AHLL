import { NextPage } from "next";
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
const Skuadd: NextPage = () => {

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

    useEffect(() => {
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
                    <div className="bg-white py-4 shadow rounded-lg mb-2">

                        <form method='POST' onSubmit={handleSubmit(saveAddSKUInfo)}>
                            <div className='mx-auto'>
                                <div className='max-full mx-auto'>
                                    <div className='bg-white  overflow-hidden sm:rounded-lg'>
                                        <div className='px-4 py-5 sm:px-6'>
                                            <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Add SKU</h2>
                                            <div className='grid grid-cols-12 gap-6 mb-3'>
                                                <>
                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                                            Test Id</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='TestId' type='text' placeholder='Test Id' defaultValue='' maxLength={15}  {...register('TestId', { required: 'Please Enter TestId', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.TestId?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Name">
                                                            Test Name</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='TestName' type='text' placeholder='Test Name' defaultValue='' maxLength={65}  {...register('TestName' , { required: 'Please Enter TestName', })} /> <div className='invalid-feedback text-sm text-red-500'>{errors.TestName?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Sample Needed">
                                                            Sample Needed</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='SampleNeeded'  {...register('SampleNeeded', { required: 'Please Select Sample Needed', })}>
                                                            <option value="">Select</option>
                                                            <option value="Yes">Yes</option>
                                                            <option value="No">No</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.SampleNeeded?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Department Name">
                                                            Department Name</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='DepartmentName'  {...register('DepartmentName', { required: 'Please Select Department Name', })}>
                                                            <option value="">Select</option>
                                                            <option value="N/A">N/A</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.DepartmentName?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Type Of Specimen">
                                                            Type Of Specimen</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='TypeOfSpecimen' type='text' placeholder='Type Of Specimen' defaultValue='N/A' maxLength={50}  {...register('TypeOfSpecimen')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.TypeOfSpecimen?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conduct In Report Format">
                                                            Conduct In Report Format</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ConductInReportFormat' type='text' placeholder='Conduct In Report Format' defaultValue='N/A' maxLength={10}  {...register('ConductInReportFormat')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.ConductInReportFormat?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Service Group Name">
                                                            Service Group Name</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ServiceGroupName'  {...register('ServiceGroupName', { required: 'Please Select Service Group Name', })}>
                                                            <option value="">Select</option>
                                                            <option value="N/A">N/A</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.ServiceGroupName?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Service Sub Group Name">
                                                            Service Sub Group Name</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='ServiceSubGroupName'  {...register('ServiceSubGroupName', { required: 'Please Select Service Sub Group Name', })}>
                                                            <option value="">Select</option>
                                                            <option value="N/A">N/A</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.ServiceSubGroupName?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conduction Applicable">
                                                            Conduction Applicable
                                                        </label>  <input className='' id='Conduction Applicable' type='radio' defaultValue='Yes'{...register('ConductionApplicable', { required: 'Please Select Conduction Applicable', })} />Yes
                                                        <input className='' id='Conduction Applicable' type='radio' defaultValue='No'{...register('ConductionApplicable', { required: 'Please Select Conduction Applicable', })} />No
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.ConductionApplicable?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conducting Doctor Mandatory">
                                                            Conducting Doctor Mandatory
                                                        </label>  <input className='' id='Conducting Doctor Mandatory' type='radio' defaultValue='Yes'{...register('ConductingDoctorMandatory', { required: 'Please Select Conducting Doctor Mandatory', })} />Yes
                                                        <input className='' id='Conducting Doctor Mandatory' type='radio' defaultValue='No'{...register('ConductingDoctorMandatory', { required: 'Please Select Conducting Doctor Mandatory', })} />No
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.ConductingDoctorMandatory?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Mandate Additional Info">
                                                            Mandate Additional Info
                                                        </label>  <input className='' id='Mandate Additional Info' type='radio' defaultValue='Yes'{...register('MandateAdditionalInfo', { required: 'Please Select Mandate Additional Info', })} />Yes
                                                        <input className='' id='Mandate Additional Info' type='radio' defaultValue='No'{...register('MandateAdditionalInfo', { required: 'Please Select Mandate Additional Info', })} />No
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.MandateAdditionalInfo?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Unit Charge">
                                                            Unit Charge</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='UnitCharge' type='text' placeholder='Unit Charge' defaultValue='0' maxLength={10}  {...register('UnitCharge')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.UnitCharge?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Results Entry Applicable">
                                                            Results Entry Applicable
                                                        </label>  <input className='' id='Results Entry Applicable' type='radio' defaultValue='TRUE'{...register('ResultsEntryApplicable', { required: 'Please Select Results Entry Applicable', })} />TRUE
                                                        <input className='' id='Results Entry Applicable' type='radio' defaultValue='FALSE'{...register('ResultsEntryApplicable', { required: 'Please Select Results Entry Applicable', })} />FALSE
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.ResultsEntryApplicable?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Insurance Category">
                                                            Insurance Category</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='InsuranceCategory' type='text' placeholder='Insurance Category' defaultValue='N/A' maxLength={65}  {...register('InsuranceCategory')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.InsuranceCategory?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Pre Authorization Required">
                                                            Pre Authorization Required
                                                        </label>  <input className='' id='Pre Authorization Required' type='radio' defaultValue='Yes'{...register('PreAuthorizationRequired', { required: 'Please Select Pre Authorization Required', })} />Yes
                                                        <input className='' id='Pre Authorization Required' type='radio' defaultValue='No'{...register('PreAuthorizationRequired', { required: 'Please Select Pre Authorization Required', })} />No
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.PreAuthorizationRequired?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Allow Rate Increase">
                                                            Allow Rate Increase
                                                        </label>  <input className='' id='Allow Rate Increase' type='radio' defaultValue='TRUE'{...register('AllowRateIncrease', { required: 'Please Select Allow Rate Increase', })} />TRUE
                                                        <input className='' id='Allow Rate Increase' type='radio' defaultValue='FALSE'{...register('AllowRateIncrease', { required: 'Please Select Allow Rate Increase', })} />FALSE
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.AllowRateIncrease?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Allow Rate Decrease">
                                                            Allow Rate Decrease
                                                        </label>  <input className='' id='Allow Rate Decrease' type='radio' defaultValue='TRUE'{...register('AllowRateDecrease', { required: 'Please Select Allow Rate Decrease', })} />TRUE
                                                        <input className='' id='Allow Rate Decrease' type='radio' defaultValue='FALSE'{...register('AllowRateDecrease', { required: 'Please Select Allow Rate Decrease', })} />FALSE
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.AllowRateDecrease?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Do Not Auto Share Results">
                                                            Do Not Auto Share Results
                                                        </label>  <input className='' id='Do Not Auto Share Results' type='radio' defaultValue='TRUE'{...register('DoNotAutoShareResults', { required: 'Please Select Do Not Auto Share Results', })} />TRUE
                                                        <input className='' id='Do Not Auto Share Results' type='radio' defaultValue='FALSE'{...register('DoNotAutoShareResults', { required: 'Please Select Do Not Auto Share Results', })} />FALSE
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.DoNotAutoShareResults?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Duration">
                                                            Test Duration</label>
                                                        <input className='shadow appearance-none border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='TestDuration' type='text' placeholder='Test Duration' defaultValue='0' maxLength={3}  {...register('TestDuration')} /> <div className='invalid-feedback text-sm text-red-500'>{errors.TestDuration?.message}</div></div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Prescribable">
                                                            Prescribable
                                                        </label>  <input className='' id='Prescribable' type='radio' defaultValue='TRUE'{...register('Prescribable', { required: 'Please Select Prescribable', })} />TRUE
                                                        <input className='' id='Prescribable' type='radio' defaultValue='FALSE'{...register('Prescribable', { required: 'Please Select Prescribable', })} />FALSE
                                                        <div className='invalid-feedback text-sm text-red-500'>{errors.Prescribable?.message}</div> </div>

                                                    <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                                        <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Status">
                                                            Status</label>
                                                        <select className='shadow  border border-gray-500 rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='Status'  {...register('Status', { required: 'Please Select Status', })}>
                                                            <option value="">Select</option>
                                                            <option value="Active">Active</option>
                                                            <option value="Inactive">Inactive</option>
                                                        </select><div className='invalid-feedback text-sm text-red-500'>{errors.Status?.message}</div> </div>

                                                    <div className='col-span-12 text-right'>
                                                        <input className='mt-5 cursor-pointer bg-indigo-700 shadow appearance-none border rounded py-2 px-3 text-gray-100 mb-3 leading-tight focus:outline-none focus:shadow-outline' id='submit' name='submit' type='submit' />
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
export default Skuadd