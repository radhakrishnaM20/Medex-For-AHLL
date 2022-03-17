
import { useEffect, useState } from "react"
const axios = require('axios');
import { v4 as uuidv4 } from 'uuid';

const Pharmacy = () => {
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
    const [medicineame, setmedicineName] = useState<any>()
    const [strength, setStrength] = useState<any>()
    const [unit, setUnit] = useState<any>()
    const [quantity, setQuantity] = useState<any>()
    const [medicine, setMedicine] = useState<any>([])  

    const DelectMedicine =(e:any,item:any) => {
        console.log("event",item)
        e.preventDefault()
        // var index = medicine.indexOf(e.target.value)
        // console.log("index",index)
        // medicine.splice(e,1)
        // console.log("medicinedata",medicine)
        setMedicine(medicine.filter((x:any) => (
         x.id != item.id
        )))
    }

    const medcineSubmit = (e: any) => {
        e.preventDefault()
        const medcineValue = {
            'id':uuidv4(),
            'medicinename': medicineame,
            'medicinestrength': strength,
            'medicineunits': unit,
            'medicinequantity': quantity
        }
        medicine.push(medcineValue)
        console.log("medicine", medicine)
        setmedicineName('')
        setUnit('')
        setStrength('')
        setQuantity('')
    }
    const FormSumit = (e: any) => {
        e.preventDefault()
        const data = {
            patientInfo: {
                'title': title,
                'firstName': fname,
                'lastname': lname,
                'dobInEpoch': dobInEpoch,
                'gender': gender,
                'email': email,
                'phone': phone,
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
            },
            medicine: medicine
            //  [
            //     {
            //         'strength': strength,
            //         'unit': unit,
            //         'quantity': quantity
            //     }
            // ]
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
                <div className="-ml-40 flex justify-center items-center py-6 font-bold font-sans text-2xl">Pharmacy</div>
                <div className="ml-44 font-sans font-semibold mb-4 text-xl">patient Information</div>
                <div className="ml-44 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4 mr-44">
                    <div className="sm:col-span-0 w-20">
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                            Title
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
                                <option>Mrs</option>
                            </select>
                        </div>
                    </div>
                    <div className="col-span-1 -ml-28">
                        <label htmlFor="firstname" className="block text-sm font-medium text-gray-700">
                            First Name
                        </label>
                        <div className="mt-1">
                            <input
                                type="text"
                                name="firstname"
                                id="first-name"
                                autoComplete="given-name"
                                onChange={e => setFname(e.target.value)}
                                className="mt-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" required
                            />
                        </div>
                    </div>
                    <div className="col-span-2">
                        <label htmlFor="last-name" className="block text-sm font-medium text-gray-700">
                            Last Name
                        </label>
                        <div className="mt-1">
                            <input
                                type="text"
                                name="lastname"
                                id="last-name"
                                autoComplete="family-name" onChange={e => setLname(e.target.value)}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" required
                            />
                        </div>
                    </div>
                    <div className="col-span-2">
                        <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">
                            Phone
                        </label>
                        <div className="mt-1">
                            <input
                                type="number"
                                name="mobile"
                                id="mobile"
                                autoComplete="mobile" onChange={e => setPhone(e.target.value)}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" required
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
                    <div className="col-span-2">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                            Email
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
                    <div className="sm:col-span-2">
                        <label htmlFor="dob" className="block text-sm font-medium text-gray-700">
                            DOB
                        </label>
                        <div className="mt-1">
                            <input
                                type="date"
                                name="dob"
                                id="dob"
                                autoComplete="date" onChange={e => setDobInEpoch(e.target.value)}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" required
                            />
                        </div>
                    </div>
                </div>
                <div className="ml-44 mt-4 font-sans font-semibold mb-4 text-xl">Address</div>
                <div className="ml-44 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4 mr-44">
                    <div className="sm:col-span-2">
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                            Location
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
                            Street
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
                            Municipality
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
                <div className="ml-44 mt-4 font-sans font-semibold mb-4 text-xl">Pharmacy</div>
                {/* <div className="font-semibold ml-44 mr-10 font-lg font-sans mb-2">{medicine?.map((item: any) => (item.medicinename))}</div> */}
                <div className="flex flex-row w-1/2 ml-44">
                    {medicine?.map((item: any, index:number) => (
                        <div className="flex ml-2 mb-2 justify-between bg-green-100 hover:bg-green-200 border border-green-500 text-green-600 font-normal px-2 rounded-full">
                            <div key={index} className="w-24 pt-1">{item.medicinename}</div>
                            <div>
                                <button onClick={(e)=>DelectMedicine(e,item)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 pt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="ml-44 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-4 mr-44">
                    <div className="sm:col-span-2 overflow-y-scroll">
                        <label htmlFor="medicine" className="block text-sm font-medium text-gray-700">
                            Medicine
                        </label>
                        <select
                            id="medicine"
                            value={medicineame}
                            name="medicine"
                            autoComplete="test-name" onChange={e => setmedicineName(e.target.value)}
                            className="mt-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        >
                            <option>select</option>
                            <option>DOLO</option>
                            <option>OcacetCOLD</option>
                            <option>Naproxen</option>
                            <option>Citricize</option>
                        </select>
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="postal-code" className="block text-sm font-medium text-gray-700">
                            Strength
                        </label>
                        <div className="mt-1">
                            <input
                                type="text"
                                value={strength}
                                name="strength"
                                id="Strength"
                                autoComplete="Strength" onChange={e => setStrength(e.target.value)}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            />
                        </div>
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="units" className="block text-sm font-medium text-gray-700">
                            Units
                        </label>
                        <div className="mt-1">
                            <input
                                type="text"
                                name="units"
                                value={unit}
                                id="units"
                                autoComplete="units" onChange={e => setUnit(e.target.value)}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            />
                        </div>
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
                            Quantity
                        </label>
                        <div className="mt-1">
                            <input
                                type="text"
                                value={quantity}
                                name="quantity"
                                id="quantity"
                                autoComplete="quantity" onChange={e => setQuantity(e.target.value)}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            />
                        </div>
                    </div>
                    <button className="w-2/8 mt-1 bg-green-400 text-white py-1 px-2 rounded-md font-semibold tracking-tight" onClick={medcineSubmit.bind('')}>Add Medicine</button>
                </div>
                <div className="ml-44 mb-4 flex items-center justify-between">
                    <button className="w-2/8 mt-5  bg-indigo-600 text-white py-2 px-6 rounded-md font-semibold tracking-tight" onClick={FormSumit} >Submit</button>
                </div>
            </form>
        </div>
    )
}

export default Pharmacy


export interface data {
    title: string;
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    gender: string;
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

export interface medicinedata {
    medicinename: string;
    strength: string;
    units: string;
    quantity: number;
}


function e(e: any, item: any): void {
    throw new Error("Function not implemented.");
}

