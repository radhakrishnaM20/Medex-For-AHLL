//@ts-nocheck
import React, { useEffect, useState } from "react";
import Equipment from "./Equipment";
import ManPower from "./ManPower";
import Material from "./Material";
import ClientRequirement from "./ClientRequirement";
import { useForm, Controller } from "react-hook-form";
import iamService from "../../services/iam.service";
import sponsorsService from "../../services/sponsors.service";
import { Combobox } from "@headlessui/react";
import Select from "react-select";
import { Item } from "rc-menu";

function CreateCamp() {
  const [getManPowerData, setGetManPowerData] = useState([]);
  const [getEquipmentData, setGetEquipmentData] = useState([]);
  const [getMaterialData, setGetMaterialData] = useState([]);
  const [getClientRequirement, setGetClientRequirement] = useState([]);
  const [facilityList, setFacilityList] = useState([]);
  const [corporateList, setCorporateList] = useState([]);
  const [agreementList, setAgreementList] = useState([]);
  const [packageList, setPackageList] = useState([]);
  const [corporateSpoc, setCorporateSpoc] = useState({});
  const [ahllSpoc, setAhllSpoc] = useState({});
  const [selectedRegion, setSelectedRegion] = useState<any>();
  const [selectedCorporateName, setSelectedCorporateName] = useState();
  const [regionValue, setRegionValue] = useState("");
  const [region, SetRegion] = useState([]);
  const [selectedAgreementName, setSelectedAgreementName] = useState();
  const [selectFacilityList, setSelectFacilityList] = useState([]);
  const [selectedPackageList, setSelectedPackageList] = useState([]);
  const [selectedCorporateSpoc, setSelectedCorporateSpoc] = useState([]);
  const [selectedAhllSpoc, setSelectedAhllSpoc] = useState([]);

  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    getFacilityList();
    getCorporateList();
  }, []);

  const regionArray = [
    { value: "New Mexico", label: "New Mexico" },
    { value: "Missouri", label: "Missouri" },
    { value: "Texas", label: "Texas" },
  ];

  const getFacilityList = async () => {
    const callingFacilityList = await iamService.getFacilities();
    const tempFacilities = callingFacilityList?.data?.facilities;
    setFacilityList(tempFacilities);
    console.log(tempFacilities, "tempFacilities");
  };

  const getCorporateList = async () => {
    const callingCorporateList = await sponsorsService.getEmployers();
    const tempCorporateList = callingCorporateList?.data?.employers;
    console.log(tempCorporateList, "tempCorporateList");
    setCorporateList(tempCorporateList);
  };

  const agreementListBySponsorId = async (employerId: any) => {
    const callingAgreementList = await sponsorsService.getAgreementBySponsorId(
      employerId
    );
    console.log(
      callingAgreementList?.data?.agreements,
      "callingAgreementList?.data?.agreements"
    );
    setAgreementList(callingAgreementList?.data?.agreements);
  };

  const packagesByAgreementId = async (agreementId: any) => {
    const callingPackageList = await sponsorsService.getPackagesByAgreementId(
      agreementId
    );
    console.log(callingPackageList?.data?.agreement, "callingPackageList");
    setPackageList(callingPackageList?.data?.agreement);
  };

  console.log(corporateList, "corporate list");
  console.log(packageList, "package list");
  console.log(agreementList, "agreement list");

  const onSubmit = (e: any) => {
    console.log("on submit");
    console.log(e, "on submit");
  };

  const handleChange = (region) => {
    SetRegion(region || []);
  };

  const handleCorporateSpoc = (selectedCorporateSpoc) => {
    setSelectedCorporateSpoc(selectedCorporateSpoc || []);
  };

  const handleAhllSpoc = (selectedAhllSpoc) => {
    setSelectedAhllSpoc(selectedAhllSpoc || [])
  }

  const handleFacilityList = (selectFacilityList) => {
    console.log(selectFacilityList, "region");
    setSelectFacilityList(selectFacilityList || []);
  };

  const handleCorporateList = (selectedCorporateName) => {
    setSelectedCorporateName(selectedCorporateName || []);
    console.log(selectedCorporateName, "selectedCorporateName");
    agreementListBySponsorId(selectedCorporateName?.employerId);
  };

  const handleAgreementName = (selectedAgreementName) => {
    console.log(selectedAgreementName, "selectedAgreementName");
    setSelectedAgreementName(selectedAgreementName || []);
    packagesByAgreementId(selectedAgreementName?.[0]?.agreementId);
  };

  const handlePackageName = (selectedPackageList) => {
    console.log(selectedPackageList, "selectedPackageList");
    setSelectedPackageList(selectedPackageList || []);
  };

  return (
    <div className="p-4 h-screen">
      <form
        className="w-full space-y-6 pb-8 container mt-4 overflow-y-auto overflow-x-hidden mb-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="bg-shadow-sm ">
          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/3 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Camp Name
              </label>
              <Controller
                render={({ field }) => (
                  <input
                    {...field}
                    className="appearance-none block w-full bg-gray-200 text-gray-700 border border-none rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
                    id="campName"
                    type="text"
                    placeholder="Jane"
                  />
                )}
                name="campName"
                control={control}
                rules={{ required: true }}
              />
              {errors.campName && errors.campName.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  Camp Name is required
                </p>
              )}
            </div>
            <div className="w-full md:w-1/3 px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Camp From Date
              </label>
              <Controller
                render={({ field }) => (
                  <input
                    {...field}
                    className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                    id="fromDate"
                    type="date"
                  />
                )}
                name="fromDate"
                control={control}
                rules={{ required: true }}
              />
              {errors.fromDate && errors.fromDate.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  Camp Start Date is required
                </p>
              )}
            </div>
            <div className="w-full md:w-1/3 px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Camp To Date
              </label>
              <Controller
                render={({ field }) => (
                  <input
                    {...field}
                    className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                    id="toDate"
                    type="date"
                    placeholder="Doe"
                  />
                )}
                name="toDate"
                control={control}
                rules={{ required: true }}
              />
              {errors.toDate && errors.toDate.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  Camp End Date is required
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full md:w-1/3 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Camp Size
              </label>
              <Controller
                render={({ field }) => (
                  <input
                    {...field}
                    className="appearance-none block w-full bg-gray-200 text-gray-700 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
                    id="campSize"
                    type="text"
                    placeholder="Jane"
                  />
                )}
                name="campSize"
                control={control}
                rules={{ required: true }}
              />
              {errors.campSize && errors.campSize.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  Camp Size is required
                </p>
              )}
            </div>
            <div className="w-full md:w-1/3 px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Camp Location
              </label>
              <Controller
                render={({ field }) => (
                  <input
                    {...field}
                    className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                    id="campLocation"
                    type="text"
                    placeholder="Doe"
                  />
                )}
                name="campLocation"
                control={control}
                rules={{ required: true }}
              />
              {errors.campLocation &&
                errors.campLocation.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Camp Location is required
                  </p>
                )}
            </div>
            <div className="w-full md:w-1/3 px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Region
              </label>
              <Select
                options={regionArray}
                onChange={handleChange}
                value={region}
                placeholder="Region"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    height: state.isFocused ? "44px" : "44px",
                    cursor: state.isFocused ? "pointer" : "pointer",
                  }),
                }}
                className="w-full "
              />
            </div>
          </div>

          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Performing Centers
              </label>
              {console.log(facilityList, "facilityList")}
              <Select
                options={facilityList}
                onChange={handleFacilityList}
                getOptionLabel={(option) => option.facilityName}
                getOptionValue={(option) => option.facilityId}
                value={selectFacilityList}
                placeholder="Performing Centers"
                isMulti
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    height: state.isFocused ? "44px" : "44px",
                    cursor: state.isFocused ? "pointer" : "pointer",
                  }),
                }}
                className="w-full "
              />
            </div>
          </div>

          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Corporate Name
              </label>
              <Select
                options={corporateList}
                onChange={handleCorporateList}
                getOptionLabel={(option) => option.employerName}
                getOptionValue={(option) => option.employerId}
                value={selectedCorporateName}
                placeholder="Corporate Name"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    height: state.isFocused ? "44px" : "44px",
                    cursor: state.isFocused ? "pointer" : "pointer",
                  }),
                }}
                className="w-full "
              />
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-2 mt-4">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Agreement Name
              </label>
              {/* <Controller
                render={({ field }) => (
                  <div className="relative">
                    <select
                      {...field}
                      className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                      id="agreementName"
                      onChangeCapture={(e: any) =>
                        packagesByAgreementId(e.target.value)
                      }
                    >
                      {agreementList.length ? (
                        agreementList?.map((agreement: any) => (
                          <option value={agreement?.agreementId}>
                            {agreement?.agreementName}
                          </option>
                        ))
                      ) : (
                        <option>No Agreements</option>
                      )}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg
                        className="fill-current h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                      </svg>
                    </div>
                  </div>
                )}
                name="agreementName"
                control={control}
                rules={{ required: true }}
              />
              {errors.agreementName &&
                errors.agreementName.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Camp Location is required
                  </p>
                )} */}

              <Select
                options={agreementList}
                onChange={handleAgreementName}
                value={selectedAgreementName}
                getOptionLabel={(option) => option.agreementName}
                getOptionValue={(option) => option.agreementId}
                isMulti
                placeholder="Agreement Name"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    height: state.isFocused ? "44px" : "44px",
                    cursor: state.isFocused ? "pointer" : "pointer",
                  }),
                }}
                className="w-full "
              />
            </div>
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Package Name
              </label>
              {/* <Controller
                render={({ field }) => (
                  <div className="relative">
                    <select
                      {...field}
                      className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                      id="packageName"
                    >
                      {packageList?.length ? (
                        packageList?.map((packages: any) => (
                          <option value={packages?.packageId}>
                            {packages?.package?.skuName}
                          </option>
                        ))
                      ) : (
                        <option>No Package</option>
                      )}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg
                        className="fill-current h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                      </svg>
                    </div>
                  </div>
                )}
                name="packageName"
                control={control}
                rules={{ required: true }}
              />
              {errors.packageName && errors.packageName.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  Camp Location is required
                </p>
              )} */}

              <Select
                options={packageList}
                onChange={handlePackageName}
                value={selectedPackageList}
                getOptionLabel={(option) => option.package?.skuName}
                getOptionValue={(option) => option.package?.skuId}
                isMulti
                placeholder="Package Name"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    height: state.isFocused ? "44px" : "44px",
                    cursor: state.isFocused ? "pointer" : "pointer",
                  }),
                }}
                className="w-full "
              />
            </div>
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Corporate SPOC
              </label>
              {/* <Controller
                render={({ field }) => (
                  <div className="relative">
                    <select
                      {...field}
                      className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                      id="corporateSpoc"
                    >
                      <option>New Mexico</option>
                      <option>Missouri</option>
                      <option>Texas</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg
                        className="fill-current h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                      </svg>
                    </div>
                  </div>
                )}
                name="corporateSpoc"
                control={control}
                rules={{ required: true }}
              />
              {errors.corporateSpoc &&
                errors.corporateSpoc.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Camp Location is required
                  </p>
                )} */}
              <Controller
                render={({ field }) => (
              <Select
              {...field}
                options={regionArray}
                onChange={handleCorporateSpoc}
                value={selectedCorporateSpoc}
                placeholder="Corporate SPOC"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    height: state.isFocused ? "44px" : "44px",
                    cursor: state.isFocused ? "pointer" : "pointer",
                  }),
                }}
                className="w-full "
              />
              )}
              name="corporateSpoc"
              control={control}
              rules={{ required: true }}
              />
              {errors.selectedCorporateSpoc?.length && errors.selectedCorporateSpoc .type === "required" && (
              <p role="alert" className="text-red-500 text-xs italic">
                Corporate Spoc is required
              </p>
            )}
            </div>
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                AHLL SPOC
              </label>
              {/* <Controller
                render={({ field }) => (
                  <div className="relative">
                    <select
                      {...field}
                      className="block appearance-none w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                      id="ahllSpoc"
                    >
                      <option>New Mexico</option>
                      <option>Missouri</option>
                      <option>Texas</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <svg
                        className="fill-current h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                      </svg>
                    </div>
                  </div>
                )}
                name="ahllSpoc"
                control={control}
                rules={{ required: true }}
              />
              {errors.ahllSpoc && errors.ahllSpoc.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  Camp Location is required
                </p>
              )} */}
              <Controller
                render={({ field }) => (
              <Select
                {...field}
                options={regionArray}
                onChange={handleAhllSpoc}
                id="ahllSpoc"
                value={selectedAhllSpoc}
                placeholder="Ahll SPOC"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    height: state.isFocused ? "44px" : "44px",
                    cursor: state.isFocused ? "pointer" : "pointer",
                  }),
                }}
                className="w-full "
              />
                )}
                name="ahllSpoc"
                control={control}
                rules={{ required: true }}
                />
                {errors.ahllSpoc && errors.ahllSpoc.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  AHLL Spoc is required
                </p>
              )}
            </div>
          </div>
        </div>

        <div>
          <ManPower
            getManPowerData={getManPowerData}
            setGetManPowerData={setGetManPowerData}
          />
        </div>
        <div>
          <Equipment
            getEquipmentData={getEquipmentData}
            setGetEquipmentData={setGetEquipmentData}
          />
        </div>
        <div>
          <Material
            getMaterialData={getMaterialData}
            setGetMaterialData={setGetMaterialData}
          />
        </div>
        <div>
          <ClientRequirement
            getClientRequirement={getClientRequirement}
            setGetClientRequirement={setGetClientRequirement}
          />
        </div>

        <div className="flex justify-end mb-4">
          <button className="bg-blue-500 mb-10 hover:bg-blue-600 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded">
            Create Camp
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateCamp;
