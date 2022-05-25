import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useState } from "react";
import iamService from "../../services/iam.service";
import { toast } from 'react-toastify';
import { useAppSelector } from "../../redux/hooks";

const ContactInfo = () => {
    const loggedInUser: any = useAppSelector(state => state?.loggedInUserInfo)

    const [open, setOpen] = useState(false);
    const [facilityDetails, setFacilityDetails] = useState<any>()
    const [updatedFacilityDetails, setUpdatedFacilityDetails] = useState<any>({
        facilityName: "",
        phone: "",
        address: "",
        district: "",
        state: "",
        country: "",
        zipcode: "",
        spoc: "",
        spocEmail: "",
        spocPhone: ""
    })
    const [isLoading, setIsLoading] = useState<any>(false)


    useEffect(() => {
        (async () => {
            try {
                setIsLoading(true);
                if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId)
                    return
                const res = await iamService.getFacilityDetails(loggedInUser?.decodedTokenInfo?.facility?.facilityId)
                setFacilityDetails(res?.data?.facility ?? {})
                console.log("Facility Details:", res?.data)
                setIsLoading(false)
            } catch (e) {
                const message = `Error Fetching details`;
                console.error(e);
                toast.error(message);
            }
        })();
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

    const updateFacility = async () => {
        const newDetails = {
            facilityId: facilityDetails?.facilityId,
            facilityName: updatedFacilityDetails?.facilityName,
            contactInfo: {
                phone: updatedFacilityDetails?.phone,
                address: updatedFacilityDetails?.address,
                district: updatedFacilityDetails?.district,
                state: updatedFacilityDetails?.state,
                country: updatedFacilityDetails?.country,
                zipcode: updatedFacilityDetails?.zipcode,
                spoc: updatedFacilityDetails?.spoc,
                spocEmail: updatedFacilityDetails?.spocEmail,
                spocPhone: updatedFacilityDetails?.spocPhone
            }
        }
        console.log("Updating contact Info:", newDetails)

        try {
            const res = await iamService.addOrUpdateFacility(newDetails);
            setOpen(false);
            toast.success("Contact Information Updated...!");
        } catch (e) {
            console.error(e);
            toast.error("Error while updating Contact Info");
        }
    }

    function setAutoPopulateValuesForFacilityUpdate() {
        const facility = {
            facilityName: facilityDetails?.facilityName,
            phone: facilityDetails?.contactInfo?.phone,
            address: facilityDetails?.contactInfo?.address,
            district: facilityDetails?.contactInfo?.district,
            state: facilityDetails?.contactInfo?.state,
            country: facilityDetails?.contactInfo?.country,
            zipcode: facilityDetails?.contactInfo?.zipcode,
            spoc: facilityDetails?.contactInfo?.spoc,
            spocEmail: facilityDetails?.contactInfo?.spocEmail,
            spocPhone: facilityDetails?.contactInfo?.spocPhone
        }
        setUpdatedFacilityDetails(facility);
        setOpen(true)
    }

    function isValidDetails(): boolean {
        return updatedFacilityDetails?.facilityName?.length > 0 &&
            updatedFacilityDetails?.phone?.toString()?.length == 10 &&
            updatedFacilityDetails?.state?.length > 0 &&
            updatedFacilityDetails?.address?.length > 0 &&
            updatedFacilityDetails?.district?.length > 0 &&
            updatedFacilityDetails?.country?.length > 0 &&
            updatedFacilityDetails?.zipcode?.toString()?.length == 6 &&
            updatedFacilityDetails?.spoc?.length > 0 &&
            !validateEmail(updatedFacilityDetails?.spocEmail) &&
            updatedFacilityDetails?.spocPhone?.toString()?.length == 10;
    }

    function isEventsChanged() {
        return updatedFacilityDetails?.facilityName == facilityDetails?.facilityName &&
            updatedFacilityDetails?.phone == facilityDetails?.contactInfo?.phone &&
            updatedFacilityDetails?.address == facilityDetails?.contactInfo?.address &&
            updatedFacilityDetails?.district == facilityDetails?.contactInfo?.district &&
            updatedFacilityDetails?.state == facilityDetails?.contactInfo?.state &&
            updatedFacilityDetails?.country == facilityDetails?.contactInfo?.country &&
            updatedFacilityDetails?.zipcode == facilityDetails?.contactInfo?.zipcode &&
            updatedFacilityDetails?.spoc == facilityDetails?.contactInfo?.spoc &&
            updatedFacilityDetails?.spocPhone == facilityDetails?.contactInfo?.spocPhone &&
            updatedFacilityDetails?.spocEmail == facilityDetails?.contactInfo?.spocEmail
    }

    function validateText(text: string) {
        return /^[A-Za-z ]*$/.test(text)
    }

    function validatePhoneNumber(number: string) {
        return /^[1-9][0-9]{0,9}$/.test(number)
    }

    function validateEmail(email: string) {
        return !/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@(([[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(email)
    }

    function validateZipCodeNumber(number: string) {
        return /^[1-9][0-9]{0,5}$/.test(number)
    }

    return (
        <div className="bg-white shadow sm:rounded-lg">
            {
                isLoading ? <div className="w-full progress-line"></div> : null
            }
            <div className="bg-white shadow overflow-hidden sm:rounded-lg sticky top-24">
                <div className="px-4 py-5 sm:px-6 grid grid-cols-2">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center justify-start">Facility Details</h3>
                    {/* <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details and application.</p> */}
                    <div className='flex items-center justify-end'>
                        <button className=' p-2 text-white rounded-md bg-indigo-600 hover:bg-indigo-700 focus:outline-none' onClick={() => setAutoPopulateValuesForFacilityUpdate()} >Update Info</button>
                    </div>
                </div>
            </div>

            <div className="border-t border-gray-200">
                <dl className='divide-gray-200 divide-y-2'>
                    <dl className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <div className="text-sm font-medium text-gray-500">Facility Contact Information</div>
                        <div className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Facility Name</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.facilityName || ""}</dd>
                            </div>

                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Phone Number</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.phone || ""}</dd>
                            </div>
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Address</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.address || ""}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">District</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.district || ""}</dd>
                            </div>
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">State</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.state || ""}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Country</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.country || ""}</dd>
                            </div>
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Zipcode</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.zipcode || ""}</dd>
                            </div>
                        </div>
                    </dl>
                    <dl className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <div className="text-sm font-medium text-gray-500">Spoc Contact Information</div>
                        <div className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Name</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.spoc || "NA"}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Phone Number</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.spocPhone || "NA"}</dd>
                            </div>
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Email</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.spocEmail || "NA"}</dd>
                            </div>
                        </div>
                    </dl>
                </dl>
            </div>
            <div>
                <Transition.Root show={open} as={Fragment}>
                    <Dialog as="div" auto-reopen="true" className="fixed z-30 inset-0 overflow-y-auto"
                        onClose={() => {
                            setOpen(false);
                        }}>
                        <div
                            className="flex items-end justify-center min-h-screen px-4 pb-20 text-center sm:block sm:p-0">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0"
                                enterTo="opacity-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                            </Transition.Child>

                            {/* This element is to trick the browser into centering the modal contents. */}
                            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                                &#8203;
                            </span>
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                enterTo="opacity-100 translate-y-0 sm:scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            >
                                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:w-2/5 ">
                                    <form className=" flex flex-col items-center justify-center  space-y-8 divide-y divide-gray-200 ">
                                        <div className="space-y-8 divide-y divide-gray-200 w-full">
                                            <div className="">
                                                <div className="grid grid-cols-2 sm:ml-10 sm:mt-6 sm:mr-8 sm:mb-2">
                                                    <div className="flex items-center ">
                                                        <h3 className="text-2xl leading-6 font-medium text-gray-900">Update Contact Info</h3>
                                                    </div>
                                                    <div className="w-full">
                                                        <div className="flex justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setOpen(false);
                                                                }}
                                                                className="bg-white mr-1 py-2 px-4 rounded-full hover:bg-gray-200 focus:outline-none "
                                                                title="Cancel"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"> 
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                                </svg>
                                                            </button>
                                                            {
                                                                !isValidDetails() ?
                                                                    <button
                                                                        disabled
                                                                        type="button"
                                                                        className="bg-white mr-2 py-2 px-4 rounded-full hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-indigo-200 disabled:opacity-20"
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                        </svg>
                                                                    </button>
                                                                    :
                                                                    <button
                                                                        type="button"
                                                                        onClick={updateFacility}
                                                                        className="bg-white mr-2 py-2 px-4 rounded-full hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-indigo-200"
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                        </svg>
                                                                    </button>
                                                            }

                                                        </div>
                                                    </div>
                                                </div>
                                                <hr className="border border-gray-400 ml-10 mr-10" />
                                                <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4 sm:mr-10 sm:ml-10 sm:mb-10">
                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Facility Name<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="facilityName"
                                                            name="facilityName"
                                                            type="search"
                                                            autoComplete="facilityName"
                                                            value={updatedFacilityDetails?.facilityName}
                                                            onChange={(e) => validateText(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, facilityName: e.target.value }) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>
                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Phone Number<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="phone"
                                                            name="phone"
                                                            type="search"
                                                            autoComplete="phone"
                                                            value={updatedFacilityDetails?.phone}
                                                            onChange={(e) => {
                                                                if (e.target.value === "") {
                                                                    setUpdatedFacilityDetails({ ...updatedFacilityDetails, phone: "" });
                                                                }
                                                                validatePhoneNumber(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, phone: parseInt(e.target.value) }) : null
                                                            }}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            updatedFacilityDetails?.phone?.toString()?.length < 10 && updatedFacilityDetails?.phone?.toString()?.length > 0 ? <div className="text-xs text-red-700">Enter a valid Phone Number</div> : null
                                                        }
                                                    </div>
                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Address<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="address"
                                                            name="address"
                                                            type="search"
                                                            autoComplete="address"
                                                            value={updatedFacilityDetails?.address}
                                                            onChange={(e) => setUpdatedFacilityDetails({ ...updatedFacilityDetails, address: e.target.value })}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>


                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                                                            District<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="search"
                                                            name="district"
                                                            id="district"
                                                            autoComplete="address-level2"
                                                            value={updatedFacilityDetails?.district}
                                                            onChange={(e) => validateText(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, district: e.target.value }) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>

                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="region" className="block text-sm font-medium text-gray-700">
                                                            State<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="search"
                                                            name="state"
                                                            id="state"
                                                            autoComplete="address-level3"
                                                            value={updatedFacilityDetails?.state}
                                                            onChange={(e) => validateText(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, state: e.target.value }) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>

                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                                                            Country<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="search"
                                                            name="country"
                                                            id="country"
                                                            autoComplete="address-level1"
                                                            value={updatedFacilityDetails?.country}
                                                            onChange={(e) => validateText(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, country: e.target.value }) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>

                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="postal-code" className="block text-sm font-medium text-gray-700">
                                                            ZIP / Postal code<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="search"
                                                            name="postal-code"
                                                            id="postal-code"
                                                            autoComplete="postal-code"
                                                            value={updatedFacilityDetails?.zipcode}
                                                            onChange={(e) => {
                                                                if (e.target.value === "") {
                                                                    setUpdatedFacilityDetails({ ...updatedFacilityDetails, zipcode: "" })
                                                                }
                                                                validateZipCodeNumber(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, zipcode: parseInt(e.target.value) }) : null
                                                            }}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            updatedFacilityDetails?.contactInfo?.zipcode?.toString()?.length < 6 && updatedFacilityDetails?.contactInfo?.zipcode?.toString()?.length > 0 ? <div className="text-xs text-red-700">Enter a valid ZIPCODE</div> : null
                                                        }
                                                    </div>

                                                    {/* <div className="sm:col-span-4 flex-grow border-t border-gray-400"></div> */}

                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Spoc Name<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="spoc"
                                                            name="spoc"
                                                            type="search"
                                                            autoComplete="spoc"
                                                            value={updatedFacilityDetails?.spoc}
                                                            onChange={(e) => validateText(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, spoc: e.target.value }) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>


                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Spoc Email<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="email"
                                                            name="email"
                                                            type="search"
                                                            autoComplete="email"
                                                            value={updatedFacilityDetails?.spocEmail}
                                                            onChange={(e) => setUpdatedFacilityDetails({ ...updatedFacilityDetails, spocEmail: e.target.value })}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            updatedFacilityDetails?.spocEmail?.length > 0 && validateEmail(updatedFacilityDetails?.spocEmail) ? <div className="text-xs text-red-700">Enter a valid Email</div> : null
                                                        }
                                                    </div>

                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Spoc Phone Number<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="phone"
                                                            name="phone"
                                                            type="search"
                                                            autoComplete="phone"
                                                            value={updatedFacilityDetails?.spocPhone}
                                                            onChange={(e) => {
                                                                if (e.target.value === "") {
                                                                    setUpdatedFacilityDetails({ ...updatedFacilityDetails, spocPhone: "" })
                                                                }
                                                                validatePhoneNumber(e.target.value) ? setUpdatedFacilityDetails({ ...updatedFacilityDetails, spocPhone: parseInt(e.target.value) }) : null
                                                            }}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            updatedFacilityDetails?.spocPhone?.toString()?.length < 10 && updatedFacilityDetails?.spocPhone?.toString()?.length > 0 ? <div className="text-xs text-red-700">Enter a valid Phone Number</div> : null
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root>
            </div>
        </div>
    )
}

export default ContactInfo
