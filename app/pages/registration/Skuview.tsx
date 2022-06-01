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
    const [SKUInfo, SetSKUInfo] = useState([]);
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
    //let SKUInfo=Array();
    let ratedecrease = '';
    useEffect(() => {
        getSKUInfo(router?.query?.skuId);
    }, []
    );

    const getSKUInfo = async (skuId: any) => {
        const Result = await skuservice.viewSkudata(skuId);
        const result = JSON.parse(JSON.stringify(Result));
        SetTestId(result?.data?.sku[0].test_id);
        SetTestName(result?.data?.sku[0].TestName);
        SetSampleNeeded(result?.data?.sku[0]['Sample Needed']);
        SetDepartmentName(result?.data?.sku[0]['Dept Name']);
        SetTypeOfSpecimen(result?.data?.sku[0]['Type Of Specimen']);
        SetConductInReportFormat(result?.data?.sku[0]['Conduct In Report Format']);
        SetServiceGroupName(result?.data?.sku[0].ServiceGroupName);
        SetServiceSubGroupName(result?.data?.sku[0].ServiceSubGroupName);
        SetConductionApplicable(result?.data?.sku[0]['Conduction Applicable']);
        SetConductingDoctorMandatory(result?.data?.sku[0]['Conducting Doctor Mandatory']);
        SetMandateAdditionalInfo(result?.data?.sku[0]['mandate additional info']);
        SetUnitCharge(result?.data?.sku[0].UnitCharge);
        SetResultsEntryApplicable(result?.data?.sku[0]['Results Entry Applicable']);
        SetInsuranceCategory(result?.data?.sku[0]['Insurance Category']);
        SetPreAuthorizationRequired(result?.data?.sku[0]['Pre Auth Required']);
        SetAllowRateIncrease(result?.data?.sku[0]['Allow Rate Increase']);
        SetAllowRateDecrease(result?.data?.sku[0]['Allow Rate Decrease']);
        SetDoNotAutoShareResults(result?.data?.sku[0]['Do not auto-share results']);
        SetTestDuration(result?.data?.sku[0].test_duration);
        SetPrescribable(result?.data?.sku[0].Prescribable);
        SetStatus(result?.data?.sku[0].Status);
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
                                    <strong>{TestId}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Name">
                                        Test Name</label>
                                    <strong>{TestName}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Sample Needed">
                                        Sample Needed</label>
                                    <strong>{SampleNeeded}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Department Name">
                                        Department Name</label>
                                    <strong>{DepartmentName}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Type Of Specimen">
                                        Type Of Specimen</label>
                                    <strong>{TypeOfSpecimen}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conduct In Report Format">
                                        Conduct In Report Format</label>
                                    <strong>{ConductInReportFormat}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Service Group Name">
                                        Service Group Name</label>
                                    <strong>{ServiceGroupName}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Service Sub Group Name">
                                        Service Sub Group Name</label>
                                    <strong>{ServiceSubGroupName}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conduction Applicable">
                                        Conduction Applicable</label>
                                    <strong>{ConductionApplicable}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Conducting Doctor Mandatory">
                                        Conducting Doctor Mandatory</label>
                                    <strong>{ConductingDoctorMandatory}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Mandate Additional Info">
                                        Mandate Additional Info</label>
                                    <strong>{MandateAdditionalInfo}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Unit Charge">
                                        Unit Charge</label>
                                    <strong>{UnitCharge}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Results Entry Applicable">
                                        Results Entry Applicable</label>
                                    <strong>{ResultsEntryApplicable}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Insurance Category">
                                        Insurance Category</label>
                                    <strong>{InsuranceCategory}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Pre Authorization Required">
                                        Pre Authorization Required</label>
                                    <strong>{PreAuthorizationRequired}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Allow Rate Increase">
                                        Allow Rate Increase</label>
                                    <strong>{AllowRateIncrease}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Allow Rate Decrease">
                                        Allow Rate Decrease</label>
                                    <strong>{AllowRateDecrease}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Do Not Auto Share Results">
                                        Do Not Auto Share Results</label>
                                    <strong>{DoNotAutoShareResults}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Duration">
                                        Test Duration</label>
                                    <strong>{TestDuration}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Prescribable">
                                        Prescribable</label>
                                    <strong>{Prescribable}</strong>
                                </div>
                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Status">
                                        Status</label>
                                    <strong>{Status}</strong>
                                </div>                               
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>)
}
export default Skuview;