import { useRouter } from "next/router";
import React, { useState } from "react";
export default function Registration() {
  const router = useRouter();
  const [FName, SetFname] = useState("");
  const [Mnumber, SetMnumber] = useState("");
  const [Altnumber, SetAltnumber] = useState("");
  const [Emailid, SetEmailid] = useState("");
  const [Dob, SetDob] = useState("");
  const [Age, SetAge] = useState("");
  const [Gender, SetGender] = useState("");
  const [Bloodgroup, SetBloodgroup] = useState("");
  const [Mstatus, SetMstatus] = useState("");
  const [Religion, SetReligion] = useState("");
  const [Race, SetRace] = useState("");
  const [Identtype, SetIdenttype] = useState("");
  const [Identno, SetIdentno] = useState("");
  const [Identdoc, SetIdentdoc] = useState("");
  const [Kinname, SetKinname] = useState("");
  const [Kinrelation, SetKinrelation] = useState("");
  const [Kinadd, SetKinadd] = useState("");
  const [Kinpno, SetKinpno] = useState("");
  const [Address, SetAddress] = useState("");
  const [Area, SetArea] = useState("");
  const [City, SetCity] = useState("");
  const [State, SetState] = useState("");
  const [Country, SetCountry] = useState("");
  const [Geocode, SetGeocode] = useState("");
  const [Rfecility, SetRfecility] = useState("");
  const [Lang, SetLang] = useState("");
  const [Communication, SetCommunication] = useState("");
  const [Emp, SetEmp] = useState("");
  const [Emptype, SetEmptype] = useState("");
  const [Empid, SetEmpid] = useState("");
  const [Proof, SetProof] = useState("");
  const [Referedby, SetReferedby] = useState("");


  //Cancel Button Function
  const cancelClick = async () => {
    router.push("./");
  };
  //End

//saveRegistration Function
  const saveRegistration =async () => {
    
  }
//End
  return (
    <>
      <div className="bg-gray-100">
        <div className="mx-auto py-12 sm:px-6 lg:px-8">
          <div className="mx-auto">
            <form action="#" method="POST">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-3">
                Pre Registration
              </h3>

              <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h5 className="leading-6 font-medium text-gray-900 mb-3">
                    Basic Information
                  </h5>

                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-6 sm:col-span-6 lg:col-span-3">
                      <label
                        htmlFor="Full Name"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="fullname"
                        id="fullname"
                        autoComplete="address-level1" onChange={(e) => SetFname(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor=" Mobile Number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Mobile Number
                      </label>
                      <input
                        type="text"
                        name=" mobilenumber"
                        id="mobilenumber"
                        autoComplete="Mobile Number"  onChange={(e) => SetMnumber(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Alternate Numbers"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Alternate Numbers
                      </label>
                      <input
                        type="text"
                        name="alternatenumbers"
                        id="alternatenumbers"
                        autoComplete="Alternate Numbers" onChange={(e) => SetAltnumber(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="email-address"
                        className="block text-sm font-medium text-gray-700"
                      >
                        EmailID
                      </label>
                      <input
                        type="text"
                        name="emailaddress"
                        id="emailaddress"
                        autoComplete="email-address"  onChange={(e) => SetEmailid(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Dob"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Dob
                      </label>
                      <input
                        type="date"
                        name="dob"
                        id="dob"
                        autoComplete="Dob"  onChange={(e) => SetDob(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Age"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Age
                      </label>
                      <input
                        type="text"
                        name="age"
                        id="age"
                        autoComplete="Age"  onChange={(e) => SetAge(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Gender"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Gender
                      </label>
                      <select
                        id="gender"
                        name="gender"
                        autoComplete="Gender"  onChange={(e) => SetGender(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor=" Blood Group"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Blood Group
                      </label>
                      <select
                        name="bloodgroup"
                        id="bloodgroup"
                        autoComplete="Blood Group"  onChange={(e) => SetBloodgroup(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      >
                        <option value="">Select</option>
                        <option value="A+">A+</option>
                        <option value="O+">O+</option>
                        <option value="B+">B+</option>
                        <option value="AB+">AB+</option>
                        <option value="A-">A-</option>
                        <option value="O-">O-</option>
                        <option value="B-">B-</option>
                        <option value="AB-">AB-</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Marital Status"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Marital Status
                      </label>
                      <select
                        id="maritalstatus"
                        name="maritalstatus"
                        autoComplete="Marital Status" onChange={(e) => SetMstatus(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      >
                        <option value="">Select</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Religion"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Religion
                      </label>
                      <input
                        type="text"
                        name="religion"
                        id="religion"
                        autoComplete="Religion" onChange={(e) => SetReligion(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Race"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Race
                      </label>
                      <input
                        type="text"
                        name="Race"
                        id="Race"
                        autoComplete="Race"  onChange={(e) => SetRace(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-3">
                <div className="px-4 py-5 sm:px-6">
                  <h5 className="leading-6 font-medium text-gray-900 mb-3">                
                    Identification
                  </h5>

                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Identification Type"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Identification Type
                      </label>
                      <select
                        id="identificationtype"
                        name="identificationtype"
                        autoComplete="Identification Type"  onChange={(e) => SetIdenttype(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      >
                        <option>Select</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Identification Number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Identification Number
                      </label>
                      <input
                        type="text"
                        name="identificationnumber"
                        id="identificationnumber"
                        autoComplete="Identification Number"  onChange={(e) => SetIdentno(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Identification Document"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Identification Document
                      </label>
                      <input
                        type="text"
                        name="identificationdocument"
                        id="identificationdocument"
                        autoComplete="Identification Document"  onChange={(e) => SetIdentdoc(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-3">
                <div className="px-4 py-5 sm:px-6">
                  <h5 className="leading-6 font-medium text-gray-900 mb-3">                  
                    Next of Kin
                  </h5>

                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Next of Kin - Name"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Next of Kin - Name
                      </label>
                      <input
                        type="text"
                        name="kinname"
                        id="kinname"
                        autoComplete="Next of Kin - Name"  onChange={(e) => SetKinname(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Next of Kin - Relation"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Next of Kin - Relation
                      </label>
                      <input
                        type="text"
                        name="kinrelation"
                        id="kinrelation"
                        autoComplete="Next of Kin - Relation"  onChange={(e) => SetKinrelation(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Next of Kin - Address"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Next of Kin - Address
                      </label>
                      <textarea name="kinaddress" id="kinaddress" onChange={(e) => SetKinadd(e.target.value)} autoComplete="Next of Kin - Address" className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required></textarea>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Next of Kin - Phone Number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Next of Kin - Phone Number
                      </label>
                      <input
                        type="text"
                        name="kinphonenumber"
                        id="kinphonenumber"
                        autoComplete="Next of Kin - Phone Number" onChange={(e) => SetKinpno(e.target.value)}
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-3">
                <div className="px-4 py-5 sm:px-6">
                  <h5 className="leading-6 font-medium text-gray-900 mb-3">
                    Location
                  </h5>

                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Location"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Address
                      </label>
                      <textarea id="location" name="location" onChange={(e) => SetAddress(e.target.value)} autoComplete="Location" className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required></textarea>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Area"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Area
                      </label>
                      <textarea id="area" name="area" autoComplete="Area" onChange={(e) => SetArea(e.target.value)}  className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required></textarea>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="City"
                        className="block text-sm font-medium text-gray-700"
                      >
                        City
                      </label>
                      <select
                          id="city"
                          name="city"
                          autoComplete="City"  onChange={(e) => SetCity(e.target.value)} 
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                          >
                          <option value="">Select</option>                     
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="State"
                        className="block text-sm font-medium text-gray-700"
                      >
                        State
                      </label>
                      <select
                          id="state"
                          name="state"
                          autoComplete="State" onChange={(e) => SetState(e.target.value)} 
                          className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                          >
                          <option value="">Select</option>                     
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Country"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Country
                      </label>
                      <select
                        id="country"
                        name="country"
                        autoComplete="Country"  onChange={(e) => SetCountry(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                        >
                        <option value="">Select</option>                     
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="GeoCode"
                        className="block text-sm font-medium text-gray-700"
                      >
                        GeoCode
                      </label>
                      <input
                        type="text"
                        name="geocode"
                        id="geocode"
                        autoComplete="GeoCode"   onChange={(e) => SetGeocode(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Registration Facility"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Registration Facility
                      </label>
                      <input
                        type="text"
                        name="registrationfacility"
                        id="registrationfacility"
                        autoComplete="Registration Facility"  onChange={(e) => SetRfecility(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-3">
                <div className="px-4 py-5 sm:px-6">
                  <h5 className="leading-6 font-medium text-gray-900 mb-3">                    
                    Communication
                  </h5>

                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Preferred Language"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Preferred Language
                      </label>
                      <select
                        id="planguage"
                        name="planguage"
                        autoComplete="Preferred Language"  onChange={(e) => SetLang(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      >
                        <option value="">Select</option>
                        <option value="Telugu">Telugu</option>
                        <option value="Hindi">Hindi</option>
                        <option value="English">English</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor=" Mode of Communication (SMS, EMAIL)"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Mode of Communication (SMS, EMAIL)
                      </label>
                      <input
                        type="text"
                        name="communication"
                        id="communication"   onChange={(e) => SetCommunication(e.target.value)} 
                        autoComplete=" Mode of Communication (SMS, EMAIL)"
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-3">
                <div className="px-4 py-5 sm:px-6">
                  <h5 className="leading-6 font-medium text-gray-900 mb-3">                 
                    Employer Info (For Coorporate Customers)
                  </h5>

                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="email-address"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Name of the Employer
                      </label>
                      <input
                        type="text"
                        name="empname"
                        id="empname"
                        autoComplete="Name of the Employer"  onChange={(e) => SetEmp(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Employer Type"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employer Type
                      </label>
                      <select
                        id="emptype"
                        name="emptype"
                        autoComplete="Employer Type"  onChange={(e) => SetEmptype(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      >
                        <option>Select</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Employee ID"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employee ID
                      </label>
                      <input
                        type="text"
                        name="empid"
                        id="empid"
                        autoComplete="Employee ID"  onChange={(e) => SetEmpid(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Supporting document for Proof"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Supporting document for Proof
                      </label>
                      <input
                        type="text"
                        name="docproof"
                        id="docproof"
                        autoComplete="Supporting document for Proof"   onChange={(e) => SetProof(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-3">
                <div className="px-4 py-5 sm:px-6">
                  <h5 className="leading-6 font-medium text-gray-900 mb-3">              
                    Others
                  </h5>

                  <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                      <label
                        htmlFor="Reffered By"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Reffered By
                      </label>
                      <input
                        type="text"
                        name="referedby"
                        id="referedby"
                        autoComplete="Reffered By"  onChange={(e) => SetReferedby(e.target.value)} 
                        className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={cancelClick}
                    className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 mr-2 shadow-lg shadow-indigo-500/50"
                  >
                    Cancel
                  </button>
                  <button
                      onClick={saveRegistration}
                    type="button"
                    className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500  shadow-lg shadow-indigo-500/50"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
