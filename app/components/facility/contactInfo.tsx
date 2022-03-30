import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import iamService from "../../services/iam.service";


const ContactInfo = ({setIsFacilityUpdated, ...facilityDetails}: any) => {
    const [facilityName, setFacilityName] = useState<any>("");
    const [phone, setPhone] = useState<any>("");
    const [address, setAddress] = useState<any>("");
    const [district, setDistrict] = useState<any>("");
    const [state, setState] = useState<any>("");
    const [country, setCountry] = useState<any>("")
    const [zipcode, setZipcode] = useState<any>("");

    const [spoc, setSpoc] = useState<any>("");
    const [spocEmail, setSpocEmail] = useState<any>("");
    const [spocPhone, setSpocPhone] = useState<any>("");

    const [open, setOpen] = useState(false);

    function cleareState() {
        setFacilityName('')
        setPhone('');
        setAddress('');
        setDistrict('')
        setState('')
        setCountry('')
        setZipcode('')
        setSpoc('')
        setSpocEmail('')
        setSpocPhone('')
    }

    const updateFacility = async () => {
        const facilityContactInfo = {
            facilityId: facilityDetails.facilityId,
            facilityName,
            contactInfo: {
                phone,
                address,
                district,
                state,
                country,
                zipcode,
                spoc,
                spocEmail,
                spocPhone
            }
        }
        console.log("Updating contact Info:", facilityContactInfo)

        try {
            const res = await iamService.addOrUpdateFacility(facilityContactInfo);
            cleareState();
            setIsFacilityUpdated(true)
            setOpen(false);
        } catch (e) {
            console.error(e);
        }
    }

    function isValidDetails(): boolean {
        // console.log("Bool", firstName.length > 0 && lastName.length > 0 && email.length > 0 && phoneNumber.toString().length == 10 && city.length > 0 && state.length > 0 && address.length > 0 && zipcode.toString().length == 6)
        return facilityName.length > 0 && phone.toString().length > 0 && state.length > 0 && address.length > 0 && district.length > 0 && country.length > 0 && zipcode.toString().length == 6 && spoc.length > 0 && !validateEmail(spocEmail) && spocPhone.toString().length == 10;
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
            <div className="bg-white shadow overflow-hidden sm:rounded-lg sticky top-24">
                <div className="px-4 py-5 sm:px-6 grid grid-cols-2">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center justify-start">Facility Details</h3>
                    {/* <p className="mt-1 max-w-2xl text-sm text-gray-500">Personal details and application.</p> */}
                    <div className='flex items-center justify-end'>
                        <button className='bg-blue-500 p-2 text-white rounded-md ' onClick={() => setOpen(true)} >Update Info</button>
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
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.facilityName || "NA"}</dd>
                            </div>

                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Phone Number</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.phone || "NA"}</dd>
                            </div>
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Address</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.address || "NA"}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">District</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.district || "NA"}</dd>
                            </div>
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">State</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.state || "NA"}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Country</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.country || "NA"}</dd>
                            </div>
                            <div className="bg-gray-100 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Zipcode</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{facilityDetails?.contactInfo?.zipcode || "NA"}</dd>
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
                    <Dialog as="div" auto-reopen="true" className="fixed z-10 inset-0 overflow-y-auto" 
                    onClose={() => {
                        cleareState();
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
                                <div className="inline-block align-bottom bg-white rounded-lg  pb-2 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:w-1/2 sm:p-6">
                                    <form className=" flex flex-col items-center justify-center  space-y-8 divide-y divide-gray-200 ">
                                        <div className="space-y-8 divide-y divide-gray-200 w-full">
                                            <div className="">
                                                <div className="grid grid-cols-2">
                                                    <div className="flex items-center">
                                                        <h3 className="text-2xl leading-6 font-medium text-gray-900">Update Contact Info:</h3>
                                                    </div>
                                                    <div className="w-full">
                                                        <div className="flex justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    cleareState();
                                                                    setOpen(false);
                                                                }}
                                                                className="bg-white mr-1 py-2 px-4 rounded-full hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-indigo-200"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"> 
                                                                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                                </svg>
                                                            </button>
                                                            {
                                                                !isValidDetails() ?
                                                                    <button
                                                                        disabled
                                                                        type="button"
                                                                        className="bg-white mr-2 py-2 px-4 rounded-full hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-indigo-200 disabled:opacity-20"
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                                                                        </svg>
                                                                    </button>
                                                                    :
                                                                    <button
                                                                        type="button"
                                                                        onClick={updateFacility}
                                                                        className="bg-white mr-2 py-2 px-4 rounded-full hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-indigo-200"
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                                                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                                                                        </svg>
                                                                    </button>
                                                            }

                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4">
                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Facility Name<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="facilityName"
                                                            name="facilityName"
                                                            type="text"
                                                            autoComplete="facilityName"
                                                            value={facilityName}
                                                            onChange={(e) => validateText(e.target.value) ? setFacilityName(e.target.value) : null}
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
                                                            type="text"
                                                            autoComplete="phone"
                                                            value={phone}
                                                            onChange={(e) => {
                                                                if (e.target.value === "") {
                                                                    setPhone("");
                                                                }
                                                                validatePhoneNumber(e.target.value) ? setPhone(parseInt(e.target.value)) : null
                                                            }}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            phone.toString().length < 10 && phone.toString().length > 0 ? <div className="text-xs text-red-700">Enter a valid Phone Number</div> : null
                                                        }
                                                    </div>
                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Address<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="address"
                                                            name="address"
                                                            type="text"
                                                            autoComplete="address"
                                                            value={address}
                                                            onChange={(e) => setAddress(e.target.value)}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>


                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                                                            District<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            name="district"
                                                            id="district"
                                                            autoComplete="address-level2"
                                                            value={district}
                                                            onChange={(e) => validateText(e.target.value) ? setDistrict(e.target.value) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>

                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="region" className="block text-sm font-medium text-gray-700">
                                                            State<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            name="state"
                                                            id="state"
                                                            autoComplete="address-level3"
                                                            value={state}
                                                            onChange={(e) => validateText(e.target.value) ? setState(e.target.value) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>

                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                                                            Country<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            name="country"
                                                            id="country"
                                                            autoComplete="address-level1"
                                                            value={country}
                                                            onChange={(e) => validateText(e.target.value) ? setCountry(e.target.value) : null}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>

                                                    <div className="sm:col-span-2">
                                                        <label htmlFor="postal-code" className="block text-sm font-medium text-gray-700">
                                                            ZIP / Postal code<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            name="postal-code"
                                                            id="postal-code"
                                                            autoComplete="postal-code"
                                                            value={zipcode}
                                                            onChange={(e) => {
                                                                if (e.target.value === "") {
                                                                    setZipcode("");
                                                                }
                                                                validateZipCodeNumber(e.target.value) ? setZipcode(parseInt(e.target.value)) : null
                                                            }}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full  sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            zipcode.toString().length < 6 && zipcode.toString().length > 0 ? <div className="text-xs text-red-700">Enter a valid ZIPCODE</div> : null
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
                                                            type="text"
                                                            autoComplete="spoc"
                                                            value={spoc}
                                                            onChange={(e) => validateText(e.target.value) ? setSpoc(e.target.value) : null}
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
                                                            type="email"
                                                            autoComplete="email"
                                                            value={spocEmail}
                                                            onChange={(e) => setSpocEmail(e.target.value)}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            spocEmail.length > 0 && validateEmail(spocEmail) ? <div className="text-xs text-red-700">Enter a valid Email</div> : null
                                                        }
                                                    </div>

                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Spoc Phone Number<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="phone"
                                                            name="phone"
                                                            type="text"
                                                            autoComplete="phone"
                                                            value={spocPhone}
                                                            onChange={(e) => {
                                                                if (e.target.value === "") {
                                                                    setSpocPhone("");
                                                                }
                                                                validatePhoneNumber(e.target.value) ? setSpocPhone(parseInt(e.target.value)) : null
                                                            }}
                                                            className="shadow-sm mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                        {
                                                            spocPhone.toString().length < 10 && spocPhone.toString().length > 0 ? <div className="text-xs text-red-700">Enter a valid Phone Number</div> : null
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