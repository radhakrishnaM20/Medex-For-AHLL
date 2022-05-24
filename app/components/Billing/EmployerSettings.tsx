import { Fragment, useEffect, useState } from 'react';
import itemMaster from "../../services/content.service";
import { optionHandler } from './ReUsableFunctions';

const EmployerSettings = () => {

    //=============Variable section Starts=====================//
    const mainHeading = 'Employer Settings';
    //=============Variable section Ends=====================//


    //=============State Setting Starts=====================//
    const [alterFlag, setAlterFlag] = useState(false);
    const [rateCardData, setRateCardData] = useState([]);
    const [rateCardValue, setRateCardValue] = useState();
    const [rateCardtext, setRateCardText] = useState();
    const [employerId, setEmployerId] = useState();
    const [employerName, setEmployerName] = useState();
    const [corporateAddress, setCorporateAddress] = useState();
    const [isActive, setIsActive] = useState(false);
    const [effectiveFrom, setEffectiveFrom] = useState();
    const [effectiveTo, setEffectiveTo] = useState();
    const [contactInfo, setContactInfo] = useState();
    const [appId, setAppId] = useState();
    const [contactPhoneNumber, setContactPhoneNumber] = useState();
    const [contactEmail, setContactEmail] = useState();
    const [contactName, setContactName] = useState();
    const [agrementId, setAgrimentId] = useState();
    const [agrementName, setAgrimentName] = useState();
    const [sponserPercentage, setSponserPErcentage] = useState();
    //=============State Setting Ends=====================//

    //=============API Schema Starts=====================//
    const employerSchema = {
        employerId: employerId,
        employerName: employerName,
        contactInfo: [{
            phoneNo: contactPhoneNumber,
            email: contactEmail,
            Name: contactName
        }],
        aggrementDetails: {
            aggrementId: agrementId,
            aggrementName: agrementName,
            rateCardInfo: {
                rateCardId: rateCardValue,
                rateCardName: rateCardtext,
            },
            sponsorShipPercent:"string"
            // Uploadeddocuments:Uploadeddocuments[];
        },
        corporateAddress: corporateAddress,
        isActive: isActive,
        effectiveFrom: Date,
        effectiveTo: Date,
        appId: appId,
    }


    // export class Employer{
    //     employerId:string;
    //     employerName:string;
    //     contactInfo:ContactInfo[];
    //     corporateAddress:string;
    //     aggrementDetails:Aggrementdetails;
    //     metaInfo:MedeAuthMetaInfo;
    //     isActive:boolean;
    //     effectiveFrom:Date;
    //     effectiveTo:Date;  
    //     appId:string;  
    // }

    // export class Aggrementdetails{
    //     aggrementId:string;
    //     aggrementName:string;
    //     rateCardInfo: {
    //         rateCardId: string;
    //         rateCardName: string;
    //       };
    //     sponsorShipPercent:string;
    //     Uploadeddocuments:Uploadeddocuments[];
    // }
    // export class Uploadeddocuments{
    //     urls:string;
    // }


    //=============API Schema Ends=====================//



    //=============Alternate Card  Starts=====================//
    const showAlterCardHandler = (event: any) => {
        event.preventDefault();
        setAlterFlag(!alterFlag);
    }
    //=============Alternate Card  Ends=====================//


    //=============RateCard Api Data  Starts=====================//
    const getRateCardData = async () => {
        const apiData = await itemMaster.getRateCard();
        setRateCardData(apiData?.data?.rateCard);
        console.log(apiData?.data?.rateCard, "RateCard Data Un Rate Card Emplo ")
    };
    //=============RateCard Api Data  Ends=====================//


    //=============Employer Options Data {getting reusable Function from ReusableFunctions Component } Starts=====================//
    const employerNameHandler = (event: any) => {
        const employerOptions = optionHandler(event);
        setEmployerId(employerOptions[1])
        setEmployerName(employerOptions[0]);
        console.log(employerId , employerName)
    }
    //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Ends=====================//


        //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Starts=====================//
        const rateCardDataHandler = (event: any) => {
            const rateCardOptions = optionHandler(event);
            setRateCardValue(rateCardOptions[1]);
            setRateCardText(rateCardOptions[0]);
        }
        //=============Corporate Options Data {getting reusable Function from ReusableFunctions Component } Ends=====================//
    
    useEffect(() => {
        getRateCardData();
    }, [])



    return (
        <Fragment>
            <form>
                <div className='grid grid-cols-1  '>
                    <div className='flex flex-col rounded-lg overflow-hidden mx-5  bg-white  p-10'>
                        <h3 className="text-2xl leading-6 font-medium text-gray-600 underline py-4">{mainHeading}</h3>
                        <div className="grid grid-cols-2 py-5 ">

                            <div className="flex justify-start align-middle">
                                <div className="flex justify-start align-middle mx-3">
                                    <label htmlFor="empName" className="block self-center text-sm font-medium text-gray-700">
                                        Corporate Name :
                                    </label>
                                </div>
                                <div>

                                    <select
                                        id="location"
                                        onChange={(e:any)=>employerNameHandler(e)}
                                        name="location"
                                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                    // defaultValue="Canada"
                                    >
                                        <option value=" ">Select One </option>
                                        <option value="101">APOLLO </option>
                                        <option value="102">HNG </option>


                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-start align-middle ">
                                <div className="flex justify-start align-middle mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        EmployerId :
                                    </label>
                                </div>
                                <div className="flex align-middle mt-1">
                                    <p className="text-gray-600 self-center">000000000XXX921GB</p>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 py-5 ">
                            <div className="flex justify-start align-middle">
                                <div className="flex justify-start mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        Employeer Name :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        name="empname"
                                        id="empname"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                        placeholder="Employee Name"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-start align-middle">
                                <div className="flex justify-start mx-3">
                                    <label htmlFor="empName" className="block text-sm font-medium self-center text-gray-700">
                                        Corporate Address :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        name="phone_number"
                                        id="phoneNumber"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                        placeholder="address"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 py-5 ">
                            <div className="flex justify-start align-middle">
                                <div className="flex justify-start mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        Effective From :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="date"
                                        name="effectiveDateFrom"
                                        id="effectiveDateFrom"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-start align-middle ">
                                <div className="flex justify-start mx-3">
                                    <label htmlFor="empName" className="block text-sm font-medium self-center text-gray-700">
                                        Effective From :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="date"
                                        name="effectiveDateTo"
                                        id="effectiveDateTo"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 py-5 ">
                            <div className="flex justify-start align-middle">
                                <div className="flex justify-start mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        Agrement Name :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        name="empname"
                                        id="empname"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                        placeholder="Agrement Name"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-start align-middle px-10">
                                <div className="flex justify-start mx-2">
                                    <label htmlFor="empName" className="block text-sm font-medium self-center text-gray-700">
                                        isActive :
                                    </label>
                                </div>
                                <div className="mt-1 flex">
                                    <input
                                        type="checkbox"
                                        name="effectiveDateTo"
                                        id="effectiveDateTo"

                                        className="p-2 self-center  block sm:text-sm  rounded-md"
                                    />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/*==============Rate Cards Starts=============== */}

                <div className='grid grid-cols-1 '>
                    <div className='flex rounded-lg  overflow-hidden m-5 my-0 bg-white  p-10'>

                        <div className='flex jsutify-start pr-20'>
                            <label htmlFor="rateCardName" className='self-center'>
                                RateCard Name :
                            </label>
                            <div>
                                <select
                                    id="location"
                                    name="location"
                                    onChange={(event: any) => rateCardDataHandler(event)}
                                    className="block ml-3 w-full pl-5  text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                >
                                    <option value="">Select One</option>
                                    {rateCardData && rateCardData.map((contest: any, idx: any) => (
                                        <option key={idx} value={contest?.rateCardId}>{contest?.rateCardName}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className='flex'>
                            <label htmlFor="SponserPercentage" className='self-center'>SponserPercentage :</label>
                            <div className="">
                                <input
                                    type="text"
                                    name="empname"
                                    id="empname"
                                    className="shadow-sm mx-3 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    placeholder="Percentage"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/*==============Rate Cards Starts=============== */}




                {/*==============Contact Cards Starts=============== */}

                <div className='grid grid-cols-2 '>
                    <div className='flex flex-col rounded-lg  overflow-hidden m-5 bg-white  p-10'>
                        <h3 className='mb-5 text-2xl text-gray-600 '>Contact One</h3>
                        <div className="flex justify-start align-middle my-5 ">
                            <div className="flex justify-start mx-3 mt-1">
                                <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                    Phone Number :
                                </label>
                            </div>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="empname"
                                    id="empname"
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    placeholder="Phone Number"
                                />
                            </div>
                        </div>
                        <div className="flex justify-start align-middle my-5">
                            <div className="flex justify-start mx-3 mt-1">
                                <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                    Contact Name :
                                </label>
                            </div>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="name"
                                    id="name"
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    placeholder="Name"
                                />
                            </div>
                        </div>
                        <div className="flex justify-start align-middle my-5">
                            <div className="flex justify-start mx-3 mt-1">
                                <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                    Email Address :
                                </label>
                            </div>
                            <div className="mt-1">
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    placeholder="Email "
                                />
                            </div>
                        </div>
                        <div className='flex justify-end'>
                            <button className='h-8 px-4 m-2 text-sm text-white transition-colors duration-150 bg-indigo-700 rounded-lg focus:shadow-outline hover:bg-indigo-800' onClick={showAlterCardHandler}>{!alterFlag ? "Alternate Contact" : "Hide "}</button>
                        </div>
                    </div>
                    {alterFlag ? (
                        <div className='flex flex-col rounded-lg  overflow-hidden m-5 bg-white  p-10'>
                            <h3 className='mb-5 text-2xl text-gray-600 '>Contact Two</h3>
                            <div className="flex justify-start align-middle my-5">
                                <div className="flex justify-start mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        Phone Number :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        name="empname"
                                        id="empname"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                        placeholder="Phone Number"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-start align-middle my-5">
                                <div className="flex justify-start mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        Contact Name :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        name="name"
                                        id="name"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                        placeholder="Name"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-start align-middle my-5">
                                <div className="flex justify-start mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        Email Address :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="email"
                                        name="email"
                                        id="email"
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                        placeholder="Email "
                                    />
                                </div>
                            </div>
                        </div>
                    ) : ""}
                </div>
                {/*==============Contact Cards Ends=============== */}




                <div className='flex justify-end px-5'>
                    <button type="button" className="text-white w-40 bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 mr-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800">Submit</button>
                </div>

            </form>
        </Fragment>
    )
}
export default EmployerSettings;
