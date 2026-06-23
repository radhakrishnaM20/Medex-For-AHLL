"use client";

import { Modal, Input, Select, Checkbox, Button, message, AutoComplete } from "antd";
import { Suspense, useEffect, useState } from "react";
import { defaultSponsorData, SponsorFormData } from "../../types/sponsor.types";
import { REGEX } from "../../constants/regex";
import SponsorForm from "./Sponsor";
import sponsorsService from "../../services/sponsors.service";
import ipAdmissionService from "../../services/IP-Module/IPAdmission";
import { useAppSelector } from "../../redux/hooks";
import ratecardService from "../../services/ratecards.service";
import { PREFERENCE_TYPES } from "../../constants";
import referralService from "../../services/referrals.service";
import iamService from "../../services/iam.service";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import utilService from "../Utility/util_service";
import ordersService from "../../services/orders.service";
import { MedexOrderType } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import config from "../../config";
dayjs.extend(customParseFormat);

const initialzer = {

    departmentId: "",
    departmentName: "",
    transferredFrom: "",
    admittingDoctor: "",
    admittingDoctorId: "",
    bedType: "",
    ward: "",
    bedName: "",
    dutyDoctor: "",
    referredBy: "",
    referralId: "",
    complaint: "",
    isDayCare: false,
    isBedsAvailable: false,
    visitClassification: "",
    ratePlanId: "",
    ratePlanName: ""
}

export default function AdmissionModal({
    userDetails,
    open,
    setOpen,
    setIpAdmissionStatus
}: {
    userDetails: any;
    open: boolean;
    setOpen: (value: boolean) => void;
    setIpAdmissionStatus: (value: boolean) => void;
}) {

    const [primaryPlanOptions, setPrimaryPlanOptions] = useState([]);
    const [secondaryPlanOptions, setSecondaryPlanOptions] = useState([]);

    const [primaryPlanLoading, setPrimaryPlanLoading] = useState(false);
    const [secondaryPlanLoading, setSecondaryPlanLoading] = useState(false);

    const [sponsorLoading, setSponsorLoading] =
        useState(false);

    const [insuranceLoading, setInsuranceLoading] =
        useState(false);
    const [sponsorOptions, setSponsorOptions] = useState([]);
    const [insuranceOptions, setInsuranceOptions] = useState([]);

    const [enablePrimarySponsor, setEnablePrimarySponsor] = useState(false);//userDetails?.employerInfo?.employerId ? true :

    const [enableSecondarySponsor, setEnableSecondarySponsor] =
        useState(false);

    const [emergencyWard, setEmergencyWard] = useState(false);

    const [primarySponsor, setPrimarySponsor] =
        useState<SponsorFormData>(defaultSponsorData);

    const [secondarySponsor, setSecondarySponsor] =
        useState<SponsorFormData>(defaultSponsorData);

    const [departmentsData, setDepartmentsData] = useState([]);
    const [bedTypesData, setBedTypesData] = useState([]);
    const [wardData, setWardData] = useState([]);
    const [bedsData, setBedsData] = useState([]);
    const [onDutyDoctor, setOnDutyDoctor] = useState([]);
    const [referralBy, setReferralBy] = useState([]);
    const [ratePlansData, setRatePlansData] = useState([]);

    const [formData, setFormData] = useState(initialzer);

    const [errors, setErrors] = useState<any>({});

    const [loading, setLoading] = useState(false);

    const validateSponsor = (
        sponsor: SponsorFormData,
        type: string
    ) => {
        const sponsorErrors: any = {};

        if (!sponsor?.sponsorName?.trim()) {
            sponsorErrors.sponsorName = `${type} Sponsor Name required`;
        } else if (!REGEX.ALPHABETS.test(sponsor.sponsorName)) {
            sponsorErrors.sponsorName = `Only alphabets allowed`;
        }

        if (sponsor?.hasInsurance && !sponsor?.insuranceCompany?.trim()) {
            sponsorErrors.insuranceCompany =
                `${type} Insurance Company required`;
        }

        if (!sponsor?.networkType?.trim()) {
            sponsorErrors.networkType = `${type} Network Type required`;
        }

        if (!sponsor?.planName?.trim()) {
            sponsorErrors.planName = `${type} Plan Name required`;
        }

        if (!sponsor?.memberId?.trim()) {
            sponsorErrors.memberId = `${type} Member ID required`;
        } else if (!REGEX.MEMBER_ID.test(sponsor.memberId)) {
            sponsorErrors.memberId = `Invalid Member ID`;
        }

        if (!sponsor?.policyNumber?.trim()) {
            sponsorErrors.policyNumber =
                `${type} Policy Number required`;
        } else if (
            !REGEX.POLICY_NUMBER.test(sponsor.policyNumber)
        ) {
            sponsorErrors.policyNumber = `Invalid Policy Number`;
        }

        if (!sponsor?.relationship?.trim()) {
            sponsorErrors.relationship =
                `${type} Relationship required`;
        }

        return sponsorErrors;
    };

    const validateForm = () => {
        const newErrors: any = {};

        // Main Form Validation

        if (!formData.departmentId) {
            newErrors.departmentId = "Department required";
        }

        if (!formData.admittingDoctor) {
            newErrors.admittingDoctor =
                "Admitting Doctor required";
        }

        if (!formData.bedType) {
            newErrors.bedType = "Bed Type required";
        }
        if (!formData.ratePlanName) {
            newErrors.ratePlanName = "Rate Plan required";
        }
        if (!formData.ward) {
            newErrors.ward = "Ward required";
        }

        if (!formData.bedName) {
            newErrors.bedName = "Bed Name required";
        }

        if (!formData.referredBy) {
            newErrors.referredBy = "Referral required";
        }

        // Primary Sponsor Validation

        if (enablePrimarySponsor) {
            newErrors.primarySponsor = validateSponsor(
                primarySponsor,
                "Primary"
            );
        }

        // Secondary Sponsor Validation

        if (enableSecondarySponsor) {
            if (!enablePrimarySponsor) {
                message.error(
                    "Please complete Primary Sponsor first"
                );
                return false;
            }

            newErrors.secondarySponsor = validateSponsor(
                secondarySponsor,
                "Secondary"
            );
        }

        setErrors(newErrors);

        const hasErrors = Object.values(newErrors).some((error) => {
            if (typeof error === "object") {
                return Object.keys(error).length > 0;
            }

            return !!error;
        });

        return !hasErrors;
    };

    // note: using imported Loader component from ../Billing/Loader

    const handleRegister = async () => {
        try {
            const isValid = validateForm();

            if (!isValid) {

                message.error(
                    "Please fill mandatory fields"
                );

                return;
            }
            setLoading(true);
            console.log(dayjs(
                userDetails?.appUserInfo?.dob,
                "DD/MM/YYYY"
            ).format("YYYY-MM-DD"), "userDetails?.appUserInfo?.dob")

            let billingObject = {
                patientId: userDetails?.appUserId,
                patientDetails: [
                    {
                        patientName: userDetails?.appUserInfo?.fullName,
                        mobileNo: userDetails?.appUserInfo?.mobileNumber,//Mnumber,
                        emailId: userDetails?.appUserInfo?.email,//Emailid,
                        dobInEpoch: userDetails?.appUserInfo?.dobInEpoch,//Dob,
                        gender: userDetails?.appUserInfo?.gender,//Gender,
                        address: userDetails?.appUserInfo?.temporaryAddress?.address,//Address,
                        medexUID: userDetails?.medexUID,//medexUID,
                        appUserId: userDetails?.appUserId,//AppUserId,
                        appUserDisplayId: userDetails?.appUserDisplayId,//AppUserDisplayId,
                        appUserInfo: userDetails?.appUserInfo,
                        reg_Date: userDetails?.metaInfo?.createdAt,
                    },
                ],
                orderType: MedexOrderType?.IP_Admission,
                employerInfo: userDetails?.employerInfo,
                facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
                registrationInfo: {
                    registrationFee: userDetails?.registrationInfo?.registrationFee,
                    registrationFeeRequired: userDetails?.registrationInfo?.registrationFeeRequired,
                    registrationFeeStatus: userDetails?.registrationInfo?.registrationFeeStatus,
                },
                discountInfo: {
                    isDiscountApplicable: true
                },
                departmentInfo: {
                    departmentName: formData?.departmentName,
                    departmentId: formData?.departmentId,
                },
                chargeHeadInfo: {},
                skuGroup: {},
                skuSubGroup: {},
            };
            billingObject.patientDetails.map((details: any) => {
                if (userDetails?.appUserInfo?.title === "Baby" && (userDetails?.appUserInfo?.firstName === "" || userDetails?.appUserInfo?.firstName === undefined)) {
                    details.patientName = `Baby of ${name}`
                }
                else {
                    details.patientName = utilService.getDisplayName(
                        userDetails?.appUserInfo?.title,
                        "",
                        userDetails?.appUserInfo?.firstName,
                        userDetails?.appUserInfo?.middleName,
                        userDetails?.appUserInfo?.lastName,
                        userDetails?.appUserInfo?.babyOf
                    )
                }
            })
            // debugger;
            let objSeqUpdate: any;
            let objSeq = {
                facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
                sequenceNumberType: "OP_VISIT_ID"
            }
            const visitdetails = await ordersService.PatientNewVisit(billingObject);
            //  debugger;
            if (visitdetails?.data?.ahllVisitId) {
                objSeqUpdate = await ordersService.getVisitNumber(objSeq);
            }
            //  debugger;
            // console.log(objSeqUpdate, "visitdetails");
            const payload = {

                username:
                    loggedInUser?.decodedTokenInfo
                        ?.username || "",

                centerCode:
                    Number(loggedInUser?.decodedTokenInfo
                        ?.facility?.facilityCode || 0),

                // =========================
                // PATIENT INFO
                // =========================

                patientInfo: {

                    isNewPatient:
                        formData?.visitClassification === "New Admission" ? true : false,

                    isMedicoLegalCase:
                        userDetails?.appUserInfo?.identificationDetails?.isCustomerMlc || false,

                    mrNo:
                        userDetails?.appUserDisplayId || "",

                    patientId:
                        objSeqUpdate?.data?.sequenceNo || "",

                    // ADDED
                    visitId: objSeqUpdate?.data?.sequenceNo || "",

                    // ADDED
                    visitType: "I",
                },

                // =========================
                // BASIC INFO
                // =========================

                basicInfo: {

                    salutation:
                        userDetails?.appUserInfo?.title || "",

                    firstName:
                        userDetails?.appUserInfo?.firstName || "",

                    middleName:
                        userDetails?.appUserInfo?.middleName || null,

                    lastName:
                        userDetails?.appUserInfo?.lastName || "",

                    mobileNumber:
                        userDetails?.appUserInfo?.mobileNumber || "",

                    mobileCountryCode:
                        userDetails?.appUserInfo?.mobileCountryCode
                        || "+91",

                    dateOfBirth: dayjs(
                        userDetails?.appUserInfo?.dob,
                        "DD/MM/YYYY"
                    ).format("YYYY-MM-DD"),

                    gender:
                        userDetails?.appUserInfo?.gender?.toLowerCase() === "male"
                            ? "M"
                            : userDetails?.appUserInfo?.gender?.toLowerCase() === "female"
                                ? "F"
                                : "O",

                    nextOfKinName:
                        userDetails?.appUserInfo?.nextOfKinName || "a",

                    relation:
                        userDetails?.appUserInfo?.relation || "a",

                    kinContactNumber:
                        userDetails?.appUserInfo?.kinContactNumber
                        || "a",

                    patientCategoryId:
                        userDetails?.appUserInfo?.patientCategoryId
                        || 1,
                },

                // =========================
                // ADDITIONAL INFO
                // =========================

                additionalInfo: {

                    address:
                        userDetails?.appUserInfo?.temporaryAddress?.address || "",

                    area:
                        userDetails?.appUserInfo?.temporaryAddress?.area || "",

                    stateId:
                        userDetails?.appUserInfo?.temporaryAddress?.stateId || "",

                    cityId:
                        userDetails?.appUserInfo?.temporaryAddress?.cityId || "1",

                    countryId:
                        userDetails?.appUserInfo?.temporaryAddress?.countryId || "IN",

                    pincode:
                        userDetails?.appUserInfo?.temporaryAddress?.pincode || "",

                    bloodGroupId:
                        userDetails?.appUserInfo?.bloodGroup ? 1 : 0,

                    maritalStatusId:
                        userDetails?.appUserInfo?.maritalStatusId
                        || 1,

                    religion:
                        userDetails?.appUserInfo?.religion || "",

                    nationalityId:
                        userDetails?.appUserInfo?.nationalityId
                        || "IN",

                    documentType:
                        userDetails?.appUserInfo?.documentType || "",

                    governmentIdentifier:
                        userDetails?.appUserInfo?.governmentIdentifier
                        || "",

                    emailId:
                        userDetails?.appUserInfo?.email || "",

                    sendCredentials:
                        userDetails?.appUserInfo?.sendCredentials
                        || false,

                    communicationSms:
                        userDetails?.appUserInfo?.communicationSms
                        || false,

                    preferredLanguage:
                        userDetails?.appUserInfo?.preferredLanguage
                        || "English",

                    vipStatus:
                        userDetails?.appUserInfo?.identificationDetails?.isCustomerVip === true ? "Y" : "N",
                },

                // =========================
                // SPONSOR INFO
                // =========================

                sponsorInfo: {

                    primarySponsor:
                        enablePrimarySponsor
                            ? {

                                sponsorId:
                                    primarySponsor?.sponsorDisplayId
                                    || "",

                                insuranceCoId:
                                    primarySponsor
                                        ?.insuranceCompanyId
                                    || "",

                                planId: primarySponsor?.planDisplayId,

                                planTypeId: primarySponsor?.networkType || 0,

                                insuranceApproval: 0,

                                planLimit: primarySponsor?.planLimit || 0,

                                utilizationAmount: 0,

                                visitDeductible: 0,

                                visitCopayPercentage: primarySponsor?.visitCopay || 0,

                                visitMaxCopayPercentage: primarySponsor?.visitCopay || 0,

                                visitPerDayLimit: 0,

                                useDrg: "N",

                                usePerdiem: "N",

                                // CHANGED TO MATCH SAMPLE PAYLOAD
                                patientPolicyId: Number(primarySponsor?.policyId) || null,

                                policyNumber:
                                    primarySponsor
                                        ?.policyNumber || "",

                                policyHolderName: "",

                                patientRelationship:
                                    primarySponsor
                                        ?.relationship || "",

                                // CHANGED TO MATCH SAMPLE PAYLOAD
                                policyValidityStart: null as any,

                                // CHANGED TO MATCH SAMPLE PAYLOAD
                                policyValidityEnd: null as any,
                            }

                            : null,

                    secondarySponsor:
                        enableSecondarySponsor
                            ? {

                                sponsorId:
                                    secondarySponsor
                                        ?.sponsorDisplayId || "",

                                insuranceCoId:
                                    secondarySponsor
                                        ?.insuranceCompanyId
                                    || "",

                                planId: secondarySponsor?.planDisplayId,

                                planTypeId: secondarySponsor?.networkType || 0,

                                insuranceApproval: 0,

                                planLimit:
                                    secondarySponsor
                                        ?.planLimit || 0,

                                utilizationAmount: 0,

                                visitDeductible: 0,

                                visitCopayPercentage: secondarySponsor?.visitCopay || 0,

                                visitMaxCopayPercentage: secondarySponsor?.visitCopay || 0,

                                visitPerDayLimit: 0,

                                useDrg: "N",

                                usePerdiem: "N",

                                patientPolicyId: 0,

                                policyNumber:
                                    secondarySponsor
                                        ?.policyNumber || "",

                                policyHolderName: "",

                                patientRelationship:
                                    secondarySponsor
                                        ?.relationship || "",

                                policyValidityStart: null as any,

                                policyValidityEnd: null as any
                            }

                            : null,
                },

                // =========================
                // PAYMENT INFO
                // =========================

                paymentInfo: {

                    billType: "I",

                    ratePlanId: formData?.ratePlanId,

                    availableCreditLimit: Number(primarySponsor?.availableLimit || 0) + Number(secondarySponsor?.availableLimit || 0) || null,

                    docsDownloadPasscode: 0,
                },

                // =========================
                // ADMISSION INFO
                // =========================

                admissionInfo: {

                    departmentName:
                        formData?.departmentName || "",

                    admittingDoctorId:
                        formData?.admittingDoctorId
                        || null,

                    bedType:
                        formData?.bedType || "",

                    wardId:
                        formData?.ward || "",

                    bedId:
                        formData?.bedName || "",

                    isDaycare:
                        formData?.isDayCare || false,

                    complaint:
                        formData?.complaint || "",

                    // SAMPLE PAYLOAD VALUE
                    admissionType: formData?.isDayCare ? "D" : "H",

                    estimatedDays: 0,

                    // SAMPLE PAYLOAD VALUE
                    opType: "M",

                    analysisOfComplaint:
                        formData?.complaint || "",

                    isErVisit: emergencyWard || false,
                },
                billingInfo: {
                    bedType: formData?.bedType || "",
                    orgId: formData?.ratePlanId
                }
            };

            const objAdmission = await ipAdmissionService.createAnAdmission(payload);

            message.success("Patient Registered Successfully");
            setOpen(false);
            setIpAdmissionStatus(true);
            setLoading(false);
            window.open(
                `${config.routingToIPModule()}/auth/login?returnTo=/registration/patient/list?facilityId=${loggedInUser?.decodedTokenInfo?.facility?.facilityId}&&role=${loggedInUser?.decodedTokenInfo?.role}`,
                '_blank',
                'noopener,noreferrer'
            );
        } catch (error: any) {
            setIpAdmissionStatus(false);
            setLoading(false);
            message.error("Failed to register patient due to " + error?.response?.data?.message || "an error");
        }

    };

    const hasValue = (value: any) =>
        value?.trim?.() !== "";

    const isPrimarySponsorValid = () => {

        const objValue = (
            hasValue(primarySponsor?.sponsorName) && primarySponsor?.sponsorName &&
            (
                primarySponsor?.hasInsurance
                    ? hasValue(primarySponsor?.insuranceCompany)
                    : true
            ) &&

            hasValue(primarySponsor?.networkType) &&
            hasValue(primarySponsor?.planName) &&
            hasValue(primarySponsor?.policyNumber)
        );
        return objValue;
    };

    const handleSponsorSelect = (
        sponsor: any,
        type: "primary" | "secondary"
    ) => {

        // CLEAR OLD INSURANCE OPTIONS

        setInsuranceOptions([]);

        const sponsorData = {

            sponsorId: sponsor?.employerId,
            sponsorName: sponsor?.employerName,
            sponsorDisplayId: sponsor?.employerDisplayId,
            insuranceCompany: "",
            insuranceCompanyId: "",

            hasInsurance:
                sponsor?.insurance_companies?.length > 0,
        };

        // LOAD NEW INSURANCE OPTIONS

        setInsuranceOptions(
            sponsor?.insurance_companies || []
        );

        if (type === "primary") {

            setPrimarySponsor((prev) => ({
                ...prev,
                ...sponsorData,
            }));

        } else {

            setSecondarySponsor((prev) => ({
                ...prev,
                ...sponsorData,
            }));
        }
    };

    const handleSponsorSearch = async (keyword: string) => {
        try {
            setSponsorLoading(true);
            const sponsors = await sponsorsService.getEmployersByName(keyword);
            setSponsorOptions(sponsors?.data?.employers || []);
        } catch (error) {
            console.error(error);
        } finally {
            setSponsorLoading(false);
        }
    };

    const handleInsuranceSearch = async (
        keyword: string,
        sponsorId: string
    ) => {

        try {

            setInsuranceLoading(true);

            const selectedSponsor = sponsorOptions.find(
                (objSponsor: any) =>
                    objSponsor?.employerId === sponsorId
            );

            const filteredInsurance =
                selectedSponsor?.insurance_companies?.filter(
                    (objInsur: any) =>
                        objInsur?.insuranceCompanyName
                            ?.toLowerCase()
                            ?.includes(keyword.toLowerCase())
                ) || [];

            setInsuranceOptions(filteredInsurance);

        } catch (error) {

            console.error(error);

        } finally {

            setInsuranceLoading(false);
        }
    };

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    let getScopes: any = [];

    getScopes = useAppSelector(
        (state: any) => state?.preferences
    );

    useEffect(() => {
        FetchData();
        // if (userDetails?.employerInfo?.employerId) {
        //     setPrimarySponsor((prev) => ({
        //         ...prev,
        //         sponsorName: userDetails?.employerInfo?.employerName,
        //         sponsorId: userDetails?.employerInfo?.employerId
        //     }));
        //     handleSponsorSelect(
        //         userDetails?.employerInfo,
        //         "primary"
        //     );
        // }
    }, [])

    const FetchData = async () => {
        try {
            const objDepts = await iamService.getDepartmentsList();
            // console.log(objDepts, "objDepts");
            setDepartmentsData(objDepts?.data?.departments || []);

            // setDepartmentsData([{
            //     departmentId: '123',
            //     departmentName: 'IP'
            // },
            // {
            //     departmentId: '124',
            //     departmentName: 'Cardiology'
            // }])
            const objBedTypes: any = await ipAdmissionService.getBedTypes(loggedInUser?.decodedTokenInfo?.facility?.facilityId);

            setBedTypesData(objBedTypes?.data?.data || []);

            // const objWards: any = await ipAdmissionService.getWards(loggedInUser?.decodedTokenInfo?.facility?.facilityId);

            // setWardData(objWards?.data?.wards || []);
        }
        catch (error: any) {
            console.log(error?.message);
        }

    }

    const getRatePlansByBedTypes = async (BedTypes: string) => {
        try {
            const objRatePlans: any = await ipAdmissionService.getRatePlansByBedTypes(loggedInUser?.decodedTokenInfo?.facility?.facilityCode, BedTypes);

            setRatePlansData(objRatePlans?.data?.data || []);
        } catch (error) {
            console.log(error, "getRatePlansByBedTypes");
        }
    }

    const getWardsByBedTypes = async (BedTypes: string) => {
        try {
            const objWards: any = await ipAdmissionService.getWardsByBedTypes(loggedInUser?.decodedTokenInfo?.facility?.facilityId, BedTypes);
            setWardData(objWards?.data?.data || []);
        } catch (error) {
            console.log(error, "getWardsByBedTypes");
        }
    }
    const getBedsByWard = async (wardId: string) => {
        try {
            const objWards: any = await ipAdmissionService.getBedsByWard(loggedInUser?.decodedTokenInfo?.facility?.facilityId, wardId, formData?.bedType);

            setBedsData(objWards?.data?.data?.filter((obj: any) => obj?.occupancy === "N") || []);
        } catch (error) {
            console.log(error, "getBedsByWard");
        }
    }

    const getAdmissionDoctor = async (
        searchDoctor: string
    ) => {
        try {
            if (searchDoctor?.length < 3) {
                setOnDutyDoctor([]);
                return;
            }

            let passingRateCards: any = "";

            if (getScopes?.length > 0) {

                const scopesFromPreference =
                    getScopes?.filter(
                        (AllScopes: any) =>
                            AllScopes?.preferenceType ===
                            PREFERENCE_TYPES
                                ?.CONSULTATION_RATE_CARDS
                    );

                scopesFromPreference?.[0]
                    ?.preferenceInfo?.rateCards?.forEach(
                        (id: any) => {

                            const rateCardId =
                                id?.doctorRateCardId ||
                                id?.rateCardId;

                            passingRateCards =
                                passingRateCards?.length
                                    ? `${passingRateCards},${rateCardId}`
                                    : rateCardId;
                        }
                    );

                const doctorFromIam =
                    await ratecardService
                        .getDoctorsFromRatecardByText(
                            passingRateCards,
                            searchDoctor
                        );

                // MERGE ALL doctorTariffs

                const mergedDoctors =
                    doctorFromIam?.data?.ratecards
                        ?.flatMap(
                            (obj: any) =>
                                obj?.doctorTariffs || []
                        ) || [];

                setOnDutyDoctor(mergedDoctors);
            }

        } catch (error) {

            console.error(error);
        }
    };
    useEffect(() => {
        setEnableSecondarySponsor(false);
        setSecondarySponsor(defaultSponsorData);
    }, [isPrimarySponsorValid()])

    const getReferralBy = async (keyword: string) => {
        try {
            if (!keyword || keyword?.length < 3) {
                setReferralBy([]);
                return;
            }
            let result: any =
                await referralService.listDoctors(loggedInUser?.decodedTokenInfo?.facility?.facilityId, keyword);

            setReferralBy(result?.data?.data || []);

        } catch (error) {
            console.log(error, "getReferralBy");
        }
    };

    const handlePlanSearch = async (
        keyword: string,
        sponsorId: string,
        type: "primary" | "secondary"
    ) => {
        try {
            type === "primary" ? setPrimaryPlanLoading(true) : setSecondaryPlanLoading(true);
            if (keyword && keyword?.length >= 3) {
                const response = await sponsorsService.getAgreementBySponsorId(sponsorId, keyword);
                if (type === "primary") {
                    setPrimaryPlanOptions(
                        response?.agreements || []
                    );
                } else {
                    setSecondaryPlanOptions(
                        response?.agreements || []
                    );
                }
            } else {
                setPrimaryPlanOptions([]);
                setSecondaryPlanOptions([]);
            }
        } catch (error) {
            console.error(error);
        } finally {
            type === "primary" ? setPrimaryPlanLoading(false) : setSecondaryPlanLoading(false);
        }
    };

    return (
        <Modal
            open={open}
            onCancel={() => setOpen(false)}
            footer={null}
            width={1200}
            title={
                <span className="text-teal-600 font-semibold">
                    Admission Information
                </span>
            }
        >
            <div className="space-y-4">

                {
                    loading ? <Loader>Loading.......!!!</Loader> : null
                }

                {/* Sponsor Selection */}

                <div className="flex gap-6">
                    <Checkbox
                        checked={enablePrimarySponsor}
                        onChange={(e) => {
                            setEnablePrimarySponsor(e.target.checked);
                            setPrimarySponsor(defaultSponsorData);
                            setPrimarySponsor((prev) => ({
                                ...prev,
                                sponsorName: userDetails?.employerInfo?.employerName,
                                sponsorId: userDetails?.employerInfo?.employerId,
                                sponsorDisplayId: userDetails?.employerInfo?.employerDisplayId
                            }));
                        }
                        }
                    >
                        Primary Sponsor
                    </Checkbox>

                    <Checkbox
                        checked={enableSecondarySponsor}
                        disabled={!isPrimarySponsorValid()}
                        onChange={(e) => {
                            setEnableSecondarySponsor(e.target.checked);
                            setSecondarySponsor(defaultSponsorData);
                        }
                        }
                    >
                        Secondary Sponsor
                    </Checkbox>

                    {/* <Checkbox
                        checked={emergencyWard}
                        onChange={(e) => {
                            setEmergencyWard(e.target.checked);
                            setSecondarySponsor(defaultSponsorData);
                            setPrimarySponsor(defaultSponsorData);
                            setEnablePrimarySponsor(false);
                            setEnableSecondarySponsor(false);
                        }
                        }
                    >
                        Emergency Admission
                    </Checkbox> */}
                </div>

                {/* Primary Sponsor */}

                {enablePrimarySponsor && (
                    <SponsorForm
                        title="Primary Sponsor"
                        data={primarySponsor}
                        errors={errors.primarySponsor || {}}

                        sponsorOptions={sponsorOptions}
                        insuranceOptions={insuranceOptions}
                        sponsorLoading={sponsorLoading}
                        insuranceLoading={insuranceLoading}

                        onSponsorSearch={handleSponsorSearch}
                        onInsuranceSearch={(keyword: string) =>
                            handleInsuranceSearch(
                                keyword,
                                primarySponsor?.sponsorId || ""
                            )
                        }

                        planOptions={primaryPlanOptions}
                        planLoading={primaryPlanLoading}
                        onPlanSearch={(keyword) =>
                            handlePlanSearch(
                                keyword,
                                primarySponsor?.sponsorId,
                                "primary"
                            )
                        }

                        onChange={(
                            field: any,
                            value: any,
                            option?: any
                        ) => {

                            if (field === "sponsorName") {

                                handleSponsorSelect(
                                    option,
                                    "primary"
                                );
                                return;
                            }

                            setPrimarySponsor((prev) => ({
                                ...prev,
                                [field]: value,
                            }));
                        }}
                    />
                )}

                {/* Secondary Sponsor */}

                {enableSecondarySponsor && (
                    <SponsorForm
                        title="Secondary Sponsor"
                        data={secondarySponsor}
                        errors={errors.secondarySponsor || {}}

                        sponsorOptions={sponsorOptions}
                        insuranceOptions={insuranceOptions}

                        sponsorLoading={sponsorLoading}
                        insuranceLoading={insuranceLoading}

                        onSponsorSearch={handleSponsorSearch}
                        onInsuranceSearch={(keyword: string) =>
                            handleInsuranceSearch(
                                keyword,
                                secondarySponsor?.sponsorId || ""
                            )
                        }

                        planOptions={secondaryPlanOptions}
                        planLoading={secondaryPlanLoading}
                        onPlanSearch={(keyword) =>
                            handlePlanSearch(
                                keyword,
                                secondarySponsor?.sponsorId,
                                "secondary"
                            )
                        }

                        onChange={(
                            field: any,
                            value: any,
                            option?: any
                        ) => {

                            if (field === "sponsorName") {

                                handleSponsorSelect(
                                    option,
                                    "secondary"
                                );
                                return;
                            }

                            setSecondarySponsor((prev) => ({
                                ...prev,
                                [field]: value,
                            }));
                        }}
                    />
                )}
            </div>

            {/* Admission Form */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">

                <div>
                    <label className="text-sm text-gray-600">
                        Department *
                    </label>

                    <Select maxLength={100}
                        className="w-full mt-1"
                        placeholder="Select Department"
                        onChange={(value) =>
                            setFormData((prev) => ({
                                ...prev,
                                departmentId: value,
                                departmentName: departmentsData?.find((d: any) => d.departmentId === value)?.departmentName || "",
                            }))
                        }
                    >
                        {departmentsData?.map((obj: any) => (

                            <Select.Option
                                key={obj?.departmentId}
                                value={obj?.departmentId}
                                data={obj}
                            >
                                {obj?.departmentName}
                            </Select.Option>

                        ))}
                    </Select>

                    <p className="text-red-500 text-xs mt-1">
                        {errors.department}
                    </p>
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Transferred From
                    </label>

                    <Input maxLength={100}
                        className="mt-1"
                        placeholder="Transferred From"
                        value={formData.transferredFrom}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                transferredFrom: e.target.value,
                            }))
                        }
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Admitting Doctor *
                    </label>
                    <AutoComplete
                        className="w-full mt-1"

                        value={formData?.admittingDoctor}

                        options={
                            onDutyDoctor?.map((obj: any) => ({
                                value: `${obj?.doctorName} - ${obj?.specialityInfo?.specialityName}`,
                                label: `${obj?.doctorName} - ${obj?.specialityInfo?.specialityName}`,
                                data: obj,
                            }))
                        }

                        onSearch={(value) => {

                            if (value?.length >= 3) {

                                getAdmissionDoctor(value);

                            } else {

                                setOnDutyDoctor([]);
                            }
                        }}

                        onSelect={(value, option: any) => {

                            setFormData((prev) => ({
                                ...prev,

                                admittingDoctor: value?.split('-')[0]?.trimEnd(),

                                admittingDoctorId:
                                    option?.data?.doctorDisplayId || "",
                            }));
                        }}

                        onChange={(value) => {

                            setFormData((prev) => ({
                                ...prev,
                                admittingDoctor: value,
                            }));
                        }}

                        placeholder="Search Admit Doctor"
                    />
                    <p className="text-red-500 text-xs mt-1">
                        {errors.admittingDoctor}
                    </p>
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Bed Type *
                    </label>

                    <Select maxLength={50}
                        className="w-full mt-1"
                        placeholder="Select Bed Type"
                        onChange={(value) => {
                            setFormData((prev) => ({
                                ...prev,
                                bedType: value,
                                ratePlanId: "",
                                ratePlanName: null,
                                ward: null,
                                bedName: null
                            }));
                            setRatePlansData([]);
                            setWardData([]);
                            setBedsData([]);
                            getRatePlansByBedTypes(value);
                            getWardsByBedTypes(value);
                        }
                        }
                    >
                        {bedTypesData?.map((obj: any) => (

                            <Select.Option
                                key={obj}
                                value={obj}
                                data={obj}
                            >
                                {obj}
                            </Select.Option>

                        ))}
                    </Select>
                    <p className="text-red-500 text-xs mt-1">
                        {errors.bedType}
                    </p>
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Rate Plan *
                    </label>

                    <Select maxLength={50}
                        className="w-full mt-1"
                        placeholder="Select Rate Plan"
                        value={formData?.ratePlanName}
                        onChange={(value, option: any) => {
                            setFormData((prev) => ({
                                ...prev,
                                ratePlanId: value,
                                ratePlanName: option?.data?.org_name
                            }));
                            // getWardsByBedTypes(value);
                        }
                        }
                    >
                        {ratePlansData?.map((obj: any) => (

                            <Select.Option
                                key={obj?.org_name}
                                value={obj?.org_id}
                                data={obj}
                            >
                                {obj?.org_name}
                            </Select.Option>

                        ))}
                    </Select>
                    <p className="text-red-500 text-xs mt-1">
                        {errors.ratePlanName}
                    </p>
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Ward *
                    </label>

                    <Select maxLength={50}
                        className="w-full mt-1"
                        placeholder="Select Ward"
                        value={formData?.ward}
                        onChange={(value) => {
                            setFormData((prev) => ({
                                ...prev,
                                ward: value,
                                bedName: ""
                            }));

                            getBedsByWard(value)
                        }
                        }
                    >
                        {wardData?.map((obj: any) => (

                            <Select.Option
                                key={obj?.ward_no}
                                value={obj?.ward_no}
                                data={obj}
                            >
                                {obj?.ward_name}
                            </Select.Option>

                        ))}
                    </Select>

                    <p className="text-red-500 text-xs mt-1">
                        {errors.ward}
                    </p>
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Bed Name *
                    </label>

                    <Select maxLength={50}
                        className="w-full mt-1"
                        placeholder="Select Bed"
                        value={formData?.bedName}
                        onChange={(value) =>
                            setFormData((prev) => ({
                                ...prev,
                                bedName: value,
                            }))
                        }
                    >
                        {bedsData?.map((obj: any) => (

                            <Select.Option
                                key={obj?.bed_id}
                                value={obj?.bed_id}
                                data={obj}
                            >
                                {obj?.bed_name}
                            </Select.Option>

                        ))}
                    </Select>

                    <p className="text-red-500 text-xs mt-1">
                        {errors.bedName}
                    </p>
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Duty Doctor
                    </label>
                    <Input maxLength={50}
                        className="mt-1"
                        placeholder="Duty Doctor"
                        value={formData.dutyDoctor}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                dutyDoctor: e.target.value,
                            }))
                        }
                    />

                </div>

                {/* <div className="flex items-center mt-7">
                    <Checkbox onChange={(e) =>
                        setFormData((prev) => ({
                            ...prev,
                            isBedsAvailable: e.target.value,
                        }))
                    }>Beds Available</Checkbox>
                </div> */}



                <div>
                    <label className="text-sm text-gray-600">
                        Referred By *
                    </label>

                    <Select maxLength={50}
                        showSearch
                        allowClear
                        className="w-full mt-1"
                        placeholder="Search Referral Doctor"
                        value={formData?.referredBy || undefined}
                        filterOption={false}

                        onSearch={(value) => {

                            if (value?.length >= 3) {
                                getReferralBy(value);
                            }
                        }}

                        onSelect={(value, option: any) => {

                            setFormData((prev) => ({
                                ...prev,

                                referredBy: value,
                                referredById: option?.data?.resourceId,
                            }));
                        }}

                        onClear={() => {

                            setFormData((prev) => ({
                                ...prev,

                                referredBy: "",
                                referredById: "",
                            }));

                            setReferralBy([]);
                        }}
                    >
                        {referralBy?.map((obj: any) => (

                            <Select.Option
                                key={obj?.resourceId}
                                value={obj?.user_metadata?.fullName}
                                data={obj}
                            >
                                {obj?.user_metadata?.fullName}
                            </Select.Option>

                        ))}
                    </Select>

                    <p className="text-red-500 text-xs mt-1">
                        {errors.referredBy}
                    </p>
                </div>

                <div className="md:col-span-2">
                    <label className="text-sm text-gray-600">
                        Complaint
                    </label>

                    <Input maxLength={150}
                        className="mt-1"
                        placeholder="Complaint"
                        value={formData.complaint}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                complaint: e.target.value,
                            }))
                        }
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-600">
                        Visit Classification
                    </label>

                    <Select maxLength={50}
                        className="w-full mt-1"
                        placeholder="Select Visit"
                        onChange={(value) =>
                            setFormData((prev) => ({
                                ...prev,
                                visitClassification: value,
                            }))
                        }
                    >
                        <option value={null}>-- Select --</option>
                        <option value="New Admission">New Admission</option>
                        <option value="Re-Admission">Re Admission</option>
                    </Select>
                </div>
                <div className="flex items-center mt-7">
                    <Checkbox onChange={(e) =>
                        setFormData((prev) => ({
                            ...prev,
                            isDayCare: e.target.value,
                        }))
                    }>Is Daycare</Checkbox>
                </div>
            </div>

            {/* Footer */}

            <div className="flex justify-end gap-3 mt-8">
                <Button
                    onClick={() => {
                        setErrors({});
                        setFormData(initialzer);

                        setPrimarySponsor(defaultSponsorData);
                        setSecondarySponsor(defaultSponsorData);
                        setOpen(false);
                    }}
                >
                    Close
                </Button>
                {
                    !loading ? <Button type="primary" onClick={handleRegister}>
                        Admit Patient
                    </Button> : null
                }

            </div>
        </Modal>
    );
}