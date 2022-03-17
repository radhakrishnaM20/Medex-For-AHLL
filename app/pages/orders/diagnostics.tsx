import axios from "axios";
import {useState} from "react";
import {MultiSelect} from 'react-multi-select-component';


const Diagnostics = () => {
    const [title, setTitle] = useState<any>()
    const [fname, setFname] = useState<any>()
    const [lname, setLname] = useState<any>()
    const [phone, setPhone] = useState<any>()
    const [gender, setGender] = useState<any>()
    const [email, setEmail] = useState<any>()
    const [dobInEpoch, setDobInEpoch] = useState<any>()
    const [location, setLocation] = useState<any>()
    const [street, setStreet] = useState<any>()
    const [muncipality, setMunicipality] = useState<any>()
    const [house, setHouse] = useState<any>()
    const [district, setDistrict] = useState<any>()
    const [state, setState] = useState<any>()
    const [country, setCountry] = useState<any>()
    const [zipcode, setZipcode] = useState<any>()
    const [uniqueid, setUniqueid] = useState<any>()
    const [selected, setSelected] = useState<any>([])
    const FormSumit = () => {
        const data = {
            patientInfo: {
                'title': title,
                'firstName': fname,
                'lastname': lname,
                'dobInEpoch': dobInEpoch,
                'gender': gender,
                'email': email,
                'phone': phone,
                'uniqueid': uniqueid
            },
            address: {
                'house': house,
                'location': location,
                'street': street,
                'muncipality': muncipality,
                'district': district,
                'state': state,
                'country': country,
                'zipcode': zipcode,
            }
        }
        console.log('object', data)
        axios.post(`${process.env.NEXT_PUBLIC_MEDEX_APOLLO}/orders/create`, data, {
            headers: {
                'Content-Type': "application/json",
            }
        }).then((response: any) => {
                console.log('next response', response)
            }
        )
    }
    return (
        <div className="overflow-y-scroll">
            <form>
                <div>
                    <div
                        className="-ml-40 flex justify-center items-center py-6 font-bold font-sans text-2xl">Diagnostics
                    </div>
                    <div className="ml-44 font-sans font-semibold mb-4 text-xl">patient Information</div>
                    <div className="ml-44 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4 mr-44">
                        <div className="sm:col-span-0 w-20">
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                                title
                            </label>
                            <div className="mt-1">
                                <select
                                    id="title"
                                    name="title"
                                    autoComplete="test-name" onChange={e => setTitle(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                >
                                    <option>Mr</option>
                                    <option>Ms</option>
                                    <option>miss</option>
                                    <option>Mrs</option>
                                </select>
                            </div>
                        </div>
                        <div className="col-span-1 -ml-28">
                            <label htmlFor="firstname" className="block text-sm font-medium text-gray-700">
                                First name
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="firstname"
                                    id="first-name"
                                    autoComplete="given-name"
                                    onChange={e => setFname(e.target.value)}
                                    className="mt-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    required
                                />
                            </div>
                        </div>
                        <div className="col-span-2">
                            <label htmlFor="last-name" className="block text-sm font-medium text-gray-700">
                                Last name
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="lastname"
                                    id="last-name"
                                    autoComplete="family-name" onChange={e => setLname(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    required
                                />
                            </div>
                        </div>
                        <div className="col-span-2">
                            <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">
                                Mobile Number
                            </label>
                            <div className="mt-1">
                                <input
                                    type="number"
                                    name="mobile"
                                    id="mobile"
                                    autoComplete="mobile" onChange={e => setPhone(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    required
                                />
                            </div>
                        </div>
                        <div className="col-span-2">
                            <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                                Gender
                            </label>
                            <div className="mt-1">
                                <select
                                    id="gender"
                                    name="gender"
                                    autoComplete="test-name" onChange={e => setGender(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                >
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                            </div>
                        </div>
                        <div className="col-span-4">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email address
                            </label>
                            <div className="mt-1">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email" onChange={e => setEmail(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-4">
                            <label htmlFor="dob" className="block text-sm font-medium text-gray-700">
                                Date-Of-Birth
                            </label>
                            <div className="mt-1">
                                <input
                                    type="date"
                                    name="dob"
                                    id="dob"
                                    autoComplete="date" onChange={e => setDobInEpoch(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    required
                                />
                            </div>
                        </div>
                    </div>
                    <div className="ml-44 mt-4 font-sans font-semibold mb-4 text-xl">Address</div>
                    <div className="ml-44 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4 mr-44">
                        <div className="sm:col-span-2">
                            <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                                location
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="location"
                                    id="location"
                                    autoComplete="address-level1" onChange={e => setLocation(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="house" className="block text-sm font-medium text-gray-700">
                                House No
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="house"
                                    id="house"
                                    autoComplete="address-level1" onChange={e => setHouse(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="street" className="block text-sm font-medium text-gray-700">
                                street
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="street"
                                    id="street"
                                    autoComplete="address-level1" onChange={e => setStreet(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="municipality" className="block text-sm font-medium text-gray-700">
                                municipality
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="municipality"
                                    id="municipality"
                                    autoComplete="address-level1" onChange={e => setMunicipality(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="district" className="block text-sm font-medium text-gray-700">
                                District
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="district"
                                    id="district"
                                    autoComplete="address-level1" onChange={e => setDistrict(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                                State
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="state"
                                    id="state"
                                    autoComplete="address-level1" onChange={e => setState(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="country" className="block text-sm font-medium text-gray-700">
                                Country
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="country"
                                    id="country"
                                    autoComplete="address-level1" onChange={e => setCountry(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="postal-code" className="block text-sm font-medium text-gray-700">
                                Zipcode
                            </label>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="zipcode"
                                    id="postal-code"
                                    autoComplete="postal-code" onChange={e => setZipcode(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="ml-44 mt-4 font-sans font-semibold mb-6 text-xl">Diagnostics Tests</div>
                    <div className="ml-44 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4 mr-44">
                        <div className="sm:col-span-4">
                            <label htmlFor="test" className="block text-sm font-medium text-gray-700">
                                Test-name
                            </label>
                            <div className="mt-1">
                                <div>
                                    {(() => {
                                        var arr = [
                                            {
                                                'label': 'Hemoglobin - Health Cube',
                                                'value': 'Hemoglobin - Health Cube'
                                            },
                                            {
                                                'label': 'CBP(Complete Blood Picture) - Horiba',
                                                'value': 'CBP(Complete Blood Picture) - Horiba'
                                            },
                                            {
                                                'label': 'angiocardiography',
                                                'value': 'angiocardiography'
                                            }
                                        ];
                                        return (
                                            <div className="mt-4">
                                                <MultiSelect
                                                    options={arr}
                                                    value={selected}
                                                    onChange={setSelected}
                                                    labelledBy="Select"
                                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                                />
                                                {/* <style>
                            {`
                              .auswahl {
                                width:300px;
                            }
                            `}
                          </style> */}
                                            </div>
                                        )

                                    })()}
                                </div>
                            </div>
                        </div>
                        <div className="col-span-4">
                            <label htmlFor="id" className="block text-sm font-medium text-gray-700">
                                uniqueId
                            </label>
                            <div className="mt-1">
                                <input
                                    id="uniqueid"
                                    name="uniqueid"
                                    type="text"
                                    autoComplete="uniqueid" onChange={e => setUniqueid(e.target.value)}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="ml-44 flex items-center justify-between">
                        <button type="submit"
                                className="mb-4 w-2/8 mt-5  bg-indigo-600 text-white py-2 px-6 rounded-md font-semibold tracking-tight"
                                onClick={FormSumit}>Submit
                        </button>
                    </div>
                </div>
            </form>
        </div>
    )
}

export default Diagnostics;


export interface data {
    title: string;
    firstname: string;
    lastname: string;
    email: string;
    dob: string;
    location: string;
    house: string;
    municipality: string;
    district: string;
    state: string;
    country: string;
    street: string;
    city: string;
    zipcode: string;
}

export interface diagnosticstest {
    testname: string;
    unidqueid: string;
}
