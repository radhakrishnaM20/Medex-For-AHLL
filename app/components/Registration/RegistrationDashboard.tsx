import { useState } from "react";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";
import { MedexOrderStatus } from "../../models/MedexOrder";
import MedexDocuments from "../../utilities/documents";

const RegistrationDashboard = ({ apiSchemaData, setApiSchemaData }: any) => {
  const [loading, setLoading] = useState(false);
  const [employeeDocuments, setEmployeeDocuments] = useState({});
  const [blobUrl, setBlobUrl] = useState({});
  const [passUrlForMedex, setPassUrlForMedex] = useState(
    apiSchemaData?.discountInfo?.documentsForDiscount
  );
  const [docsUrl, setDocsUrl] = useState([]);


  const gender = [
    { id: "male", title: "Male" },
    { id: "female", title: "Female" },
    { id: "other", title: "Other" },
  ];

  const uploadDocuments = async (event: any) => {
    setLoading(true);
    const file = event.target.files;
    let reader = new FileReader();
    reader.readAsDataURL(file[0]);
    reader.onload = (e) => {
      const imageData = { file: e.target?.result };
      setEmployeeDocuments(imageData);
    };
    const formData = new FormData();
    formData.append("file", file[0]);
    const photoid = nanoid();
    const data = {
      photoid: photoid,
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: formData,
    };
    const uploadResult = await blobService.uploadBlob(data);
    const result = JSON.parse(JSON.stringify(uploadResult));
    console.log(result, `blobyrll`);
    setBlobUrl(result.data.data.blobUrl);
    let passUrlToMedex: any = [
      {
        documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        url: result?.data?.data?.blobUrl,
      },
    ];
    console.log(passUrlToMedex, "passUrlToMedex");

    setPassUrlForMedex(passUrlToMedex);
    setDocsUrl(passUrlToMedex);

    // setApiSchemaData(apiSchemaData);
    // setLoading(false);
  };

  return (
    <>
      <div className="flex flex-col h-screen">
        <div>
          <h1 className="p-6 text-2xl text-sky-400">
            New Patient Registration
          </h1>
        </div>
        <form className="space-y-6" action="#" method="POST">
          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  GENERAL DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                  <label
                    htmlFor="uhid"
                    className="block text-xs font-medium text-blue-500"
                  >
                    Prism UHID
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                    placeholder="APJ1.G0G44W4ZGQ7Z"
                  />
                </div>

                <div className="col-span-2  sm:col-span-6 lg:col-span-2">
                  <label
                    htmlFor="title"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Title
                  </label>
                  <select
                    id="title"
                    name="title"
                    autoComplete="title"
                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                  >
                    <option>Mr.</option>
                    <option>Ms.</option>
                    <option>Mrs.</option>
                    <option>Dr.</option>
                    <option>Master</option>
                    <option>Baby</option>
                  </select>
                </div>
                <div className="relative rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                  <label
                    htmlFor="name"
                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                    placeholder="Jane Smith"
                  />
                </div>
                <div className="relative rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                  <label
                    htmlFor="name"
                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                  >
                    Middle Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                    placeholder="Jane Smith"
                  />
                </div>
                <div className="relative rounded-md border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                  <label
                    htmlFor="name"
                    className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                    placeholder="Jane Smith"
                  />
                </div>
                <div>
                  <label className="text-xl font-medium text-gray-900">
                    Gender
                  </label>
                  <fieldset className="mt-4">
                    <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                      {gender.map((gender) => (
                        <div key={gender.id} className="flex items-center">
                          <input
                            id={gender.id}
                            name="notification-method"
                            type="radio"
                            defaultChecked={gender.id === "email"}
                            className="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <label
                            htmlFor={gender.id}
                            className="ml-3 block text-sm font-medium text-gray-700"
                          >
                            {gender.title}
                          </label>
                        </div>
                      ))}
                    </div>
                  </fieldset>
                </div>
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="date-of-birth"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        name="date-of-birth"
                        id="date-of-birth"
                        autoComplete="date-of-birth"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="age"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Age
                      </label>
                      <input
                        type="text"
                        name="age"
                        id="age"
                        autoComplete="age"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        10 Digit Mobile Number
                      </label>
                      <input
                        type="text"
                        name="mobile-number"
                        id="mobile-number"
                        autoComplete="mobile-number"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Alternate Mobile Number
                      </label>
                      <input
                        type="text"
                        name="mobile-number"
                        id="mobile-number"
                        autoComplete="mobile-number"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-8 gap-6">
                    <div className="col-span-6 sm:col-span-4">
                      <label
                        htmlFor="email-address"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Email address
                      </label>
                      <input
                        type="text"
                        name="email-address"
                        id="email-address"
                        autoComplete="email"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="mt-5 md:col-span-2 md:mt-0">
                <div className="grid grid-cols-6 gap-6"></div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  IDENTIFICATION DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Address Proof
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>No ID Proof Available</option>
                        <option>Aadhar Number</option>
                        <option>Driving License</option>
                        <option>Pan Card</option>
                        <option>Passport</option>
                        <option>Ration Card</option>
                        <option>Social Security</option>
                        <option>Voter ID</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Identification Number
                      </label>
                      <input
                        type="text"
                        name="mobile-number"
                        id="mobile-number"
                        placeholder="Identification Number"
                        autoComplete="mobile-number"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PERSONAL DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-20">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Marital Status
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>Not applicable</option>
                        <option>Married</option>
                        <option>Unmarried</option>
                        <option>Spouse Expired</option>
                        <option>Divorced</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Occupation
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>Clerical/Shop Owner</option>
                        <option>Semi Professional</option>
                        <option>Skilled Worker</option>
                        <option>Semi-Skilled Worker</option>
                        <option>Professional (white collar)</option>
                        <option>Unskilled Worker</option>
                        <option>Unemployed</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Religion
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>Hindu</option>
                        <option>Muslim</option>
                        <option>Christian</option>
                        <option>Sikh</option>
                        <option>Jain</option>
                        <option>Zoroastrian</option>
                        <option>Judah</option>
                      </select>
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Income Group
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block  w-56  rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>HIGH</option>
                        <option>MIDDLE</option>
                        <option>LOW</option>
                        <option>BPL</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Education
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>Graduate/Post Graduate</option>
                        <option>High School Certificate</option>
                        <option>
                          Intermediate or Post high School Diploma
                        </option>
                        <option>Middle School Certificate</option>
                        <option>Professional Degree</option>
                        <option>Primary School Certificate</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Blood Group
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>Unknown</option>
                        <option>A+</option>
                        <option>A</option>
                        <option>B+</option>
                        <option>B-</option>
                        <option>AB+</option>
                        <option>AB-</option>
                        <option>O+</option>
                        <option>O-</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  RELATIONAL DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-12 gap-20">
                    <div className="col-span-6 sm:col-span-3 ">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Relationship
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>S/O</option>
                        <option>D/O</option>
                        <option>W/O</option>
                        <option>H/O</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Relative Name
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-6">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700 flex"
                      >
                        Mother's Maiden Name
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PRESENT ADDRESS DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-20">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Location
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Area
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        City/Village
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        State/Province
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Country
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Pin code
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  PERMANENT ADDRESS DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-1 md:mt-0">
                <div>
                  <span className="text-xs text-gray-500">
                    SAME AS PRESENT ADDRESS -{" "}
                  </span>
                  <input type="checkbox" />
                </div>
                <div className="mt-5 md:col-span-1 md:mt-0">
                  <div className="grid grid-cols-9 gap-20">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Location
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Area
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        City/Village
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>

                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        State/Province
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Country
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Pin code
                      </label>
                      <input
                        id="title"
                        name="title"
                        autoComplete="title"
                        className="mt-1 block w-56 rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                  SPONSOR DETAILS
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employee Sponsor
                      </label>
                      <select
                        id="title"
                        name="title"
                        autoComplete="title"
                        placeholder="Address Proof"
                        className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                      >
                        <option>None</option>
                        <option>MineTree</option>
                        <option>TechMahindra</option>
                        <option>TCS</option>
                        <option>Qtechnologies</option>
                        <option>Version</option>
                        <option>ZenPact</option>
                        <option>Poloris</option>
                        <option>TCS</option>
                        <option>Infosys</option>
                        <option>TCS</option>
                        <option>TCS</option>
                      </select>
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Employee Id
                      </label>
                      <input
                        type="text"
                        name="Employee Id"
                        id="Employee Id"
                        placeholder="Employee Id"
                        autoComplete="Employee Id"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    <div className="col-span-6 sm:col-span-3">
                      <label
                        htmlFor="mobile-number"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Document Name
                      </label>
                      <input
                        type="text"
                        name="Document Name"
                        id="Document Name"
                        placeholder="Document Name"
                        autoComplete="Document Name"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      />
                    </div>
                    {/* <div className="col-span-6 sm:col-span-3">
                    <span className="px-4 text-sm">
                        Add Supporting Documents
                      </span>
                      <input
                     
                        type="file"
                       
                        onChange={(e) => uploadDocuments(e)}
                      />
                    </div> */}

                    {console.log(docsUrl,"docs url FOR ")}

                    <div className="col-span-6 sm:col-span-3 mt-5 ">
                        {!docsUrl?.length ? <label
                        className="mt-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      >
                        <svg
                          className=" h-6"
                          fill="currentColor"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                        >
                          <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                        </svg>
                        <span className="px-4 text-sm">Add Documents</span>
                        <input
                          type="file"
                          className="hidden"
                          // defaultFile={blobUrl}
                          onChange={(e) => uploadDocuments(e)}
                        />
                      </label>:  <MedexDocuments 
                      array={docsUrl}
                      nameKey={"documentName"}
                      urlKey={"url"}
                      />}
                      
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white px-4 py-5 sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6">
              <div className="md:col-span-1">
                <h3 className="text-lg font-medium leading-6 text-gray-900">
                PROFILE
                </h3>
              </div>
              <div className="mt-5 space-y-6 md:col-span-2 md:mt-0">
                <div className="mt-5 md:col-span-2 md:mt-0">
                  <div className="grid grid-cols-6 gap-6">
                    
                    {console.log(docsUrl,"docs url FOR ")}

                    <div className="col-span-6 sm:col-span-3 mt-5 ">
                        {!docsUrl?.length ? <label
                        className="mt-1 block flex border h-9 justify-center pt-1 cursor-pointer hover:bg-slate-200 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      >
                        <svg
                          className=" h-6"
                          fill="currentColor"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                        >
                          <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                        </svg>
                        <span className="px-4 text-sm">Add Documents</span>
                        <input
                          type="file"
                          className="hidden"
                          // defaultFile={blobUrl}
                          onChange={(e) => uploadDocuments(e)}
                        />
                      </label>:  <MedexDocuments 
                      array={docsUrl}
                      nameKey={"documentName"}
                      urlKey={"url"}
                      />}
                      
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>


          <div className="bg-white px-4 py-5 sm:rounded-lg sm:p-6 justify-end flex mb-8">

            <button
              type="button"
              className="rounded-md p-4 mb-8 border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ml-3 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Submit
            </button>

</div>

        
        </form>
      </div>
    </>
  );
};

export default RegistrationDashboard;
