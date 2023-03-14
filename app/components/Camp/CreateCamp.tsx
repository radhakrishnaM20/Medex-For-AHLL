import React, { useEffect, useState } from "react";
import Equipment from "./Equipment";
import ManPower from "./ManPower";
import Material from "./Material";
import ClientRequirement from "./ClientRequirement";
import { useForm, Controller } from "react-hook-form";
import iamService from "../../services/iam.service";
import sponsorsService from "../../services/sponsors.service";
import { useRouter } from "next/router";
import moment from "moment";
import { campCreationSchema } from "../../schemaFiles/campSchema";
import { Combobox } from "@headlessui/react";
import Select from "react-select";
import { Item } from "rc-menu";
import campService from "../../services/camp.service";
import { dateNew, dateNewc, dateNewr } from "../Billing/ReUsableFunctions";
import Loader from "../../components/Billing/Loader";
import XLSX from 'xlsx';

function CreateCamp() {
  const router: any = useRouter();
  const createSchemaFormat = campCreationSchema;
  const [getManPowerData, setGetManPowerData] = useState([]);
  const [getEquipmentData, setGetEquipmentData] = useState([]);
  const [getMaterialData, setGetMaterialData] = useState([]);
  const [getClientRequirement, setGetClientRequirement] = useState([]);
  const [facilityList, setFacilityList] = useState([]);
  const [corporateList, setCorporateList] = useState([]);
  const [agreementList, setAgreementList] = useState([]);
  const [isEditable] = useState<any>(router.query?.editStatus);
  const [packageList, setPackageList] = useState([]);
  const [corporateSpoc, setCorporateSpoc] = useState<any>({});
  const [ahllSpoc, setAhllSpoc] = useState({});
  const [selectedRegion, setSelectedRegion] = useState<any>();
  const [selectedCorporateName, setSelectedCorporateName] = useState();
  const [fromDate, setFromDate] = useState<any>();
  const [toDate, setToDate] = useState<any>();
  const [dobForShow, setDobForShow] = useState<any>();
  const [dobToShow, setDobToShow] = useState<any>();
  const [dobForShowTwo, setDobForShowTwo] = useState<any>();
  const [selectedCorporateInfo, setSelectedCorporateInfo] = useState({
    employerId: "",
    employerName: "",
  });
  const [regionValue, setRegionValue] = useState("");
  const [region, SetRegion] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedAgreementName, setSelectedAgreementName] = useState<any>();
  const [agreementDetails, setAgreementDetails] = useState([]);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [selectedPackageList, setSelectedPackageList] = useState([]);
  const [selectedPackageInfo, setSelectedPackageInfo] = useState([]);
  const [selectedCorporateSpoc, setSelectedCorporateSpoc] = useState([]);
  const [selectedAhllSpoc, setSelectedAhllSpoc] = useState([]);
  const [corporateSpocList, setCorporateSpocList] = useState({});
  const [existingCampData, setExistingCampData] = useState<any>({});
  const [schemaDataForCamp, setSchemaDataForCamp] = useState<any>();
  const [editFeature, setEditFeature] = useState<any>(true);
  const [startDateFromEdit, SetStartDateFromEdit] = useState<any>();
  const [endDateFromEdit, SetEndDateFromEdit] = useState<any>();
  const [formData, setFormData] = useState([{
    campName: '',
    fromDate: '',
    dob: '',
    toDate: '',
    campLocation: '',
    campSize: '',
    performingCentre: [],
    region: {}, 
    corporateInfo: [],
    agreementInfo: [],
    packageInfo: [],
    corporateSpoc: [],
    ahllSpoc: [],
    manPower: [],
    equipment: [],
    material: [],
    clientRequirement: [],

  }]);

  let tempdata:any = [];
let  JSONTOExcelData:any;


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

  const regionArray: any = [
    { value: "New Mexico", label: "New Mexico" },
    { value: "Missouri", label: "Missouri" },
    { value: "Texas", label: "Texas" },
  ];

  let toDateInUnix: any;
  let fromDateInUnix: any;
  let dateValue: any;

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

  console.log(region, "region selected");

  if (router?.query?.campId) {
    useEffect(() => {
      getCampDataByCampId(router?.query?.campId);
    }, []);
  }

  const getCampDataByCampId = async (campId: any) => {
    const getCampData = await campService.getCampDetailsByCampId(campId);
    console.log(getCampData?.data?.camp, "camp data by camp id");
    setExistingCampData(getCampData?.data?.camp);
    setDataByCampId(getCampData?.data?.camp);
  };

  const setDataByCampId = (data: any) => {
    console.log(data, "naiomi campbell");

    const fromDateInDateFormat = dateNewc(new Date(data?.fromDate))
    setDobForShow(fromDateInDateFormat)

    console.log(fromDateInDateFormat, 'fromDateInDateFormat')
    setSchemaDataForCamp(data);
    setGetManPowerData(data.mapPower);
    setGetMaterialData(data.material);
    setGetEquipmentData(data.equipment);
    setGetClientRequirement(data.clientRequirement);
    getCampCreationData(data);
    resetData(data);
    setSelectedFacilities(data?.performingCentre);
    setSelectedAgreementName(data?.agreementInfo);
    setSelectedPackageList(data?.packageInfo);
    setSelectedCorporateName(data?.corporateInfo);
    setSelectedAhllSpoc(data?.ahllSpoc);
    setSelectedCorporateSpoc(data?.corporateSpoc);
    SetRegion(data?.region);
    SetStartDateFromEdit(data?.fromDate);
    SetEndDateFromEdit(data?.toDate);
    console.log(toDate, fromDate, "data to reset this one");
    if (router?.query?.isEditable == false) {
      setEditFeature(false);
      resetData(data);
    }
    if (router?.query?.isEditable === "false") {
      setEditFeature(false);
    }
  };

  const selectRegion = (region: any) => {
    SetRegion(region);
  };

  const handleCorporateSpoc = (selectedCorporateSpoc: any) => {
    setSelectedCorporateSpoc(selectedCorporateSpoc || []);
  };

  const handleAhllSpoc = (selectedAhllSpoc: any) => {
    setSelectedAhllSpoc(selectedAhllSpoc || []);
  };

  const handleFacilityList = (selectFacilityList: any) => {
    console.log(selectFacilityList, "region");
    let tempFacilityList: any = [];
    selectFacilityList?.map((facility: any) => {
      let tempFacility = {
        facilityId: facility.facilityId,
        facilityName: facility.facilityName,
      };
      tempFacilityList.push(tempFacility);
    });
    setSelectedFacilities(tempFacilityList || []);
  };

  console.log(selectedFacilities, "selected facility");

  const handleCorporateList = (selectedCorporate: any) => {
    setSelectedCorporateName(selectedCorporate || []);
    console.log(selectedCorporate, "selectedCorporate");
    agreementListBySponsorId(selectedCorporate?.employerId);

    selectedCorporateInfo.employerId = selectedCorporate.employerId;
    selectedCorporateInfo.employerName = selectedCorporate.employerName;
    setSelectedCorporateInfo(selectedCorporateInfo);
    setCorporateSpocList(selectedCorporate.contactInfo);
  };

  console.log(corporateSpocList, "corporateSpocList");

  const handleAgreementName = (selectedAgreement: any) => {
    setLoading(true);
    console.log(selectedAgreement, "selectedAgreement");
    const tempAgreementDetails: any = [];
    selectedAgreement?.map((agreement: any) => {
      const agreementDetails = {
        agreementName: agreement?.agreementName,
        agreementId: agreement?.agreementId,
      };
      tempAgreementDetails.push(agreementDetails);
    });

    setAgreementDetails(tempAgreementDetails);
    setSelectedAgreementName(selectedAgreement || []);
    packagesByAgreementId(selectedAgreement?.[0]?.agreementId);
  };

  console.log((startDateFromEdit), endDateFromEdit, "dates from edit");

  console.log(agreementDetails, "agreement details");

  const handlePackageName = (selectedPackageList: any) => {

    let packageInfo = {
      agreementInfo: {},
      package: {},
      packageId: "",
      sponsorshipPercent: 0,
    };
    let tempSelectedPacakge: any = [];

    selectedPackageList?.map((packageDetails: any) => {
      packageInfo.agreementInfo = packageDetails.agreementInfo;
      packageInfo.package = packageDetails.package;
      packageInfo.packageId = packageDetails.packageId;
      packageInfo.sponsorshipPercent = packageDetails.sponsorshipPercent;
      tempSelectedPacakge.push(packageInfo);
    });
    console.log("tempSelectedPacakge", tempSelectedPacakge)

    setSelectedPackageInfo(tempSelectedPacakge);
    console.log(selectedPackageList, "selectedPackageList");
    setSelectedPackageList(selectedPackageList || []);
  };

  const toDobFun = (e: any) => {
    setDobToShow(e.target.value);
    console.log(e.target.value, "thisfromthebottom")
  }

  const fromDobFun = (e: any) => {
    setDobForShow(e.target.value);
    console.log(e.target.value, "thisfromthebottom")
  }

  const dobFuntwo = (e: any) => {
    setDobForShowTwo(e.target.value);
  }
  console.log(dobForShow, "setDobForShow")
  console.log(dobForShowTwo, "setDobForShowTwo")
  const onSubmit = (e: any) => {
    console.log(e.formDate, "bananannanana")
    fromDateInUnix = moment(e.fromDate).unix();
    setFromDate(fromDateInUnix);
    toDateInUnix = moment(e.toDate).unix();
    setToDate(toDateInUnix);
    console.log(fromDateInUnix, toDateInUnix, "unix date formats");

  

    const tempCreateCampSchema = {
      campName: e.campName,
      fromDate: fromDateInUnix,
      dob: dobForShow,
      toDate: toDateInUnix,
      campLocation: e.campLocation,
      campSize: e.campSize,
      performingCentre: selectedFacilities,
      region: region,
      corporateInfo: selectedCorporateInfo,
      agreementInfo: agreementDetails,
      packageInfo: selectedPackageInfo,
      corporateSpoc: selectedCorporateSpoc,
      ahllSpoc: selectedAhllSpoc,
      manPower: getManPowerData,
      equipment: getEquipmentData,
      material: getMaterialData,
      clientRequirement: getClientRequirement,
    };

    setFormData([{
      campName: e.campName,
      fromDate: fromDateInUnix,
      dob: dobForShow,
      toDate: toDateInUnix,
      campLocation: e.campLocation,
      campSize: e.campSize,
      performingCentre: selectedFacilities,
      region: region,
      corporateInfo: e?.selectedCorporateInfo?.employerName,
      agreementInfo: selectedAgreementName,
      packageInfo: selectedPackageInfo,
      corporateSpoc: selectedCorporateSpoc,
      ahllSpoc: selectedAhllSpoc,
      manPower: getManPowerData,
      equipment: getEquipmentData,
      material: getMaterialData,
      clientRequirement: getClientRequirement
    }])

   tempdata = formData;
   console.log("tempdata",tempdata[0])
  //  for(let i = 0; i< tempdata.length;i++)
  //  {
 console.log("rrrrrr",tempdata[0]?.performingCentre[0]?.facilityName)
 JSONTOExcelData = [
     {
       campName: tempdata[0]?.campName,
       fromDate: tempdata[0]?.fromDate,
       dob: tempdata[0]?.dob,
       toDate: tempdata[0]?.toDate,
       campLocation: tempdata[0]?.campLocation,
       campSize: tempdata[0]?.campSize,
       performingCentre: tempdata[0]?.performingCentre[0]?.facilityName,
       region: tempdata[0]?.region?.value,
      //  corporateInfo: tempdata[0]?.corporateInfo?.employerName,
       agreementInfo: tempdata[0]?.agreementInfo[0]?.agreementName,
       packageInfo: tempdata[0]?.packageInfo[0]?.package?.skuName,
       corporateSpoc: tempdata[0]?.corporateSpoc?.value,
       ahllSpoc: tempdata[0]?.ahllSpoc?.value,
       manPower: tempdata[0]?.manPower[0]?.manPower,
       equipment: tempdata[0]?.equipment[0]?.equipment,
       material: tempdata[0]?.material[0]?.material,
       clientRequirement: tempdata[0]?.clientRequirement[0]?.clientRequirement,
     }]
     console.log("dhsiufhigfhdsw",JSONTOExcelData)
   
    //  createCamp(tempCreateCampSchema)
     exportToExcel(JSONTOExcelData);
  }


   
    
  const exportToExcel = (data:any)=> {
    console.log("inside export excel func",data)
        const worksheet:any = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
        const range = XLSX.utils.decode_range(worksheet['!ref']);
        range.s.r = 0;
        range.s.c = 0;
        worksheet['!ref'] = XLSX.utils.encode_range(range);
        worksheet['!autofilter'] = { ref: XLSX.utils.encode_range(range) };
        XLSX.writeFile(workbook, 'dataArrr.xlsx');
      }
  


  useEffect(()=>{})
  const createCamp = async (campBody: any) => {
    await campService.createCAmp(campBody);
    // exportToExcel(JSONTOExcelData);
  };



console.log("formdata",formData)



 
  
  

  // console.log("formData", formData)

  const getCampCreationData = async (existingCampData: any) => {
    const schemaDataForCamp = existingCampData;
    console.log(schemaDataForCamp, "schemaDataForCamp");
    console.log(schemaDataForCamp?.campName, "schemaDataForCamp");

    console.log(
      router.query.isEditable,
      "is editable from router",
      typeof router.query.isEditable
    );

    reset({
      campName: isEditable == "true" ? schemaDataForCamp?.campName : null,
      fromDate: isEditable === "true" ? schemaDataForCamp?.fromDate : null,
      toDate: isEditable === "true" ? schemaDataForCamp?.toDate : null,
      campSize: isEditable === "true" ? schemaDataForCamp?.campSize : null,
      campLocation:
        isEditable === "true" ? schemaDataForCamp?.campLocation : null,
      region: isEditable === "true" ? schemaDataForCamp?.region : null,
      performingCentre:
        isEditable === "true" ? schemaDataForCamp?.performingCentre : null,
      corporateInfo:
        isEditable === "true" ? schemaDataForCamp?.corporateInfo : null,
      agreementInfo:
        isEditable === "true" ? schemaDataForCamp?.agreementInfo : null,
      packageInfo:
        isEditable === "true" ? schemaDataForCamp?.packageInfo : null,
      corporateSpoc:
        isEditable === "true" ? schemaDataForCamp?.corporateSpocInfo : null,
      ahllSpoc: isEditable === "true" ? schemaDataForCamp?.ahllSpoc : null,
    });
  };


  const resetData = (data: any) => {
    console.log(data?.fromDate, "data to reset");
    reset({
      campName: data?.campName,
      fromDate: data?.dobForShow,
      toDate: data?.toDate,
      campSize: data?.campSize,
      campLocation: data?.campLocation,
      region: data?.region,
      performingCentre: data?.performingCentre,
      corporateInfo: data?.corporateInfo,
      agreementInfo: data?.agreementInfo,
      packageInfo: data?.packageInfo,
      corporateSpoc: data?.corporateSpocInfo,
      ahllSpoc: data?.ahllSpoc,
    });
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
                    name="campName"
                    type="text"
                    disabled={!editFeature}
                    placeholder="Camp Name"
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
                    name="fromDate"
                    type="date"
                    value={dobForShow}
                    onChangeCapture={(e) => { fromDobFun(e) }}
                    disabled={!editFeature}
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
                    name="toDate"
                    type="date"
                    onChangeCapture={(e) => { toDobFun(e) }}
                    value={dobToShow}
                    placeholder="Camp To Date"
                    disabled={!editFeature}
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

          {console.log(isEditable, "is editable statuis")}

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
                    name="campSize"
                    type="text"
                    placeholder="Camp Size"
                    disabled={!editFeature}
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
                    name="campLocation"
                    type="text"
                    placeholder="Camp Location"
                    disabled={!editFeature}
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
              <Controller
                render={({ field }) => (
                  <Select
                    {...field}
                    options={regionArray}
                    name="region"
                    onChange={selectRegion}
                    value={region}
                    placeholder="Region"
                    isDisabled={!editFeature}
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
                name="region"
                control={control}
                rules={{ required: false }}
              />
              {console.log(region, "regionregion")}
              {errors.campLocation &&
                errors.campLocation.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Region is required
                  </p>
                )}
            </div>
          </div>

          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Performing Centers
              </label>
              {console.log(facilityList, "selectedFacilities")}
              <Controller
                render={({ field }) => (
                  <Select
                    {...field}
                    options={facilityList}
                    onChange={handleFacilityList}
                    getOptionLabel={(option: any) => option.facilityName}
                    getOptionValue={(option) => option.facilityId}
                    value={selectedFacilities}
                    name="performingCenters"
                    placeholder="Performing Centers"
                    isDisabled={!editFeature}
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
                )}
                name="performingCenters"
                control={control}
                rules={{ required: false }}
              />
              {errors.performingCenters &&
                errors.performingCenters.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Performing Centers is required
                  </p>
                )}
            </div>
          </div>

          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full px-3">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Corporate Name
              </label>
              <Controller
                render={({ field }) => (
                  <Select
                    {...field}
                    options={corporateList}
                    onChange={handleCorporateList}
                    getOptionLabel={(option: any) => option.employerName}
                    getOptionValue={(option) => option.employerId}
                    value={selectedCorporateName}
                    name="corporateName"
                    placeholder="Corporate Name"
                    isDisabled={!editFeature}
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
                name="corporateName"
                control={control}
                rules={{ required: false }}
              />
              {errors.corporateName &&
                errors.corporateName.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Corporate Name is required
                  </p>
                )}
            </div>
          </div>
          <div className="flex flex-wrap -mx-3 mb-2 mt-4">
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2 data-te-select-label-ref">
                Agreement Name
              </label>
              <Controller
                render={({ field }) => (
                  <Select
                    {...field}
                    options={agreementList}
                    id="agreementName"
                    onChange={handleAgreementName}
                    name="agreementName"
                    isDisabled={!editFeature}
                    value={selectedAgreementName}
                    getOptionLabel={(option: any) => option.agreementName}
                    getOptionValue={(option) => option.agreementId}
                    isMulti
                    placeholder="Agreement Name"
                    // styles={{
                    //   control: (baseStyles, state) => ({
                    //     ...baseStyles,
                    //     backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    //     height: state.isFocused ? "44px" : "44px",
                    //     cursor: state.isFocused ? "pointer" : "pointer",
                    //   }),
                    // }}
                    className="w-full data-te-select-init multiple"
                  />
                )}
                name="agreementName"
                control={control}
                rules={{ required: false }}
              />
              {errors.agreementName &&
                errors.agreementName.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Camp Location is required
                  </p>
                )}
            </div>
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2 data-te-select-label-ref">
                Package Name
              </label>
              <Controller
                render={({ field }) => (
                  <Select
                    {...field}
                    options={packageList}
                    onChange={handlePackageName}
                    id="packageName"
                    name="packageName"
                    isDisabled={!editFeature}
                    isLoading={loading}
                    value={selectedPackageList}
                    getOptionLabel={(option: any) => option.package?.skuName}
                    getOptionValue={(option) => option.package?.skuId}
                    isMulti
                    placeholder="Package Name"
                    // styles={{
                    //   control: (baseStyles, state) => ({
                    //     ...baseStyles,
                    //     backgroundColor: state.isFocused ? "white" : "#e5e7eb",
                    //     height: state.isFocused ? "44px" : "44px",
                    //     cursor: state.isFocused ? "pointer" : "pointer",
                    //   }),
                    // }}
                    className="w-full data-te-select-init multiple"
                  />
                )}
                name="packageName"
                control={control}
                rules={{ required: false }}
              />
              {/* {loading ? (
                <div className="mb-8 ml-4">
                  <Loader />
                </div>
              ) : null} */}
              {errors.packageName && errors.packageName.type === "required" && (
                <p role="alert" className="text-red-500 text-xs italic">
                  Package Name is required
                </p>
              )}
            </div>
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                Corporate SPOC
              </label>
              <Controller
                render={({ field }) => (
                  // <input value={corporateSpoc?.phoneNumber} className="border"></input>
                  <Select
                    {...field}
                    options={regionArray}
                    id="corporateSpoc"
                    onChange={handleCorporateSpoc}
                    value={selectedCorporateSpoc}
                    name="corporateSpoc"
                    isDisabled={!editFeature}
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
                rules={{ required: false }}
              />
              {errors.corporateSpoc &&
                errors.corporateSpoc.type === "required" && (
                  <p role="alert" className="text-red-500 text-xs italic">
                    Corporate Spoc is required
                  </p>
                )}
            </div>
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                AHLL SPOC
              </label>
              <Controller
                render={({ field }) => (
                  <Select
                    {...field}
                    options={regionArray}
                    onChange={handleAhllSpoc}
                    id="ahllSpoc"
                    value={selectedAhllSpoc}
                    isDisabled={!editFeature}
                    name="ahllSpoc"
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
                rules={{ required: false }}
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
          <button className="bg-blue-500 mb-10 hover:bg-blue-600 text-white font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
            >
            Create Camp
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateCamp;
