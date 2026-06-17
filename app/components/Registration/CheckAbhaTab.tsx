import { useState } from "react";
import abhaMileStoneService from "../../services/Abha-Services/abha-Milestone1";
import { AbhaStep } from "../../types/abhaIntegration";


export default function CheckAbhaTab({
    setStep,
    setTxnId,
    setProfile,
    setXToken,
    onAbhaCompleted
}: any) {
    const [documentType, setDocumentType] =
        useState<"AADHAAR" | "DL" | "mobileNo" | "abhaNumber">("AADHAAR");

    const [documentNumber, setDocumentNumber] = useState("");
    const [aadharMobileNumber, setAadharMobileNumber] = useState("");
    const [AbhaNumbersList, setAbhaNumbersList] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState<any>(null);
    const [otpSent, setOtpSent] = useState(false);
    const [verifiedOTP, setVerifiedOTP] = useState(false);

    const [otp, setOtp] =
        useState("");

    const [txnId, updateTxnId] =
        useState("");

    const sendOtp = async () => {
        let response;
        try {
            if (documentType === "AADHAAR") {
                response =
                    await abhaMileStoneService.requestAbhaAadharOTP(
                        documentNumber
                    );
            }

            if (documentType === "mobileNo") {
                response =
                    await abhaMileStoneService.requestAbhaMobileOTP(
                        documentNumber
                    );
            }

            if (documentType === "abhaNumber") {
                response =
                    await abhaMileStoneService.loginWithAbhaNumberOTP(
                        documentNumber
                    );
            }
            if (response?.data?.success) {

                updateTxnId(
                    response?.data?.data?.txnId
                );
                setOtpSent(true);
                alert(response?.data?.data?.message);
            }
        } catch (error: any) {
            console.log(error, "errorerror");

            const message =
                error?.response?.data?.details?.error?.message ||
                error?.response?.data?.error ||
                error?.message ||
                "Error requesting for OTP";

            const abhaCode = error?.response?.data?.details?.error?.code || error?.response?.data?.code || "UNKNOWN_ERROR_CODE";

            if (abhaCode === "ABDM-1114") {

                setOtpSent(false);
                setOtp("");
                updateTxnId(null);
                setTxnId("");
                setStep(
                    AbhaStep.CREATE_ABHA
                );
            }

            alert(message);
        }
    };

    const verifyOtp = async () => {

        let response;

        if (otp === "" || otp?.length < 6 || otp?.length > 6) {
            alert('Please Enter Valid OTP');
            return;
        }
        if (txnId === "" || txnId === null || txnId === undefined) {
            alert('Please Pass Transaction Id');
            return;
        }
        setVerifiedOTP(true);
        try {
            if (documentType === "AADHAAR") {
                response =
                    await abhaMileStoneService.verifyAbhaAadharOTP(
                        txnId,
                        otp
                    );
            }

            if (documentType === "mobileNo") {
                response =
                    await abhaMileStoneService.verifyAbhaMobileOTP(
                        txnId,
                        otp
                    );
            }

            if (documentType === "abhaNumber") {
                response =
                    await abhaMileStoneService.verifyLoginWithAbhaNumberOTP(
                        txnId,
                        otp
                    );
            }

            const data =
                response?.data?.data;

            setTxnId(txnId);
            // debugger;
            if ( data?.accounts?.length > 0) {
                setAbhaNumbersList(data?.accounts);
                setXToken(data?.token);
                return;
            }
            if ( data?.accounts?.length === 0) {
                setStep(
                    AbhaStep.CREATE_ABHA
                );
                setXToken(data?.token);
                return;
            }

            if (
                data?.accounts?.filter((objacc: any) => objacc?.ABHANumber && objacc?.preferredAbhaAddress)?.length > 0
            ) {
                setProfile({
                    ...data,
                });
                setStep(
                    AbhaStep.PROFILE
                );
                setXToken(data?.token);
                return;
            }

            if (
                data?.accounts?.filter((objacc: any) => objacc?.ABHANumber && !objacc?.preferredAbhaAddress)?.length > 0
            ) {
                setProfile(data);
                setStep(
                    AbhaStep.CREATE_ADDRESS
                );

                return;
            }

            setStep(
                AbhaStep.CREATE_ABHA
            );
        } catch (error: any) {
            console.log(error, "errorerror");

            const message =
                error?.response?.data?.details?.error?.message ||
                error?.response?.data?.error ||
                error?.message ||
                "Error verifying OTP";

            const abhaCode = error?.response?.data?.details?.error?.code || error?.response?.data?.code || "UNKNOWN_ERROR_CODE";

            if (abhaCode === "ABDM-1114") {

                setOtpSent(false);
                setOtp("");
                updateTxnId(null);
                setTxnId("");
                setStep(
                    AbhaStep.CREATE_ABHA
                );
            }

            alert(message);

        }
    };

    const cancelOtp = async () => {
        try {
            setTxnId("");
            updateTxnId("");
            setOtpSent(false);
            setOtp("");
            setDocumentType("AADHAAR");
            setDocumentNumber("");
            setAadharMobileNumber("");
        } catch (error) {
            console.error(error);
        }
    };

    const handleContinue = () => {
        // debugger;
        // Has ABHA Address
        if (selectedAccount?.preferredAbhaAddress) {

            setProfile(selectedAccount);

            setStep(
                AbhaStep.PROFILE
            );

            onAbhaCompleted({
                abhaNumber: selectedAccount?.ABHANumber,
                preferredAbhaAddress:
                    selectedAccount?.preferredAbhaAddress,
                isAbhaVerified: selectedAccount?.verifiedStatus,
                abhaMobileNumber: documentType === "mobileNo" ? documentNumber : selectedAccount?.abhaMobileNumber
            });
        }
        else {
            setProfile(selectedAccount);
            setStep(AbhaStep.CREATE_ADDRESS);
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-lg shadow-sm p-6">

            {/* Header */}
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-800">
                    Check ABHA Number
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                    Search ABHA using Aadhaar, Mobile Number, or ABHA Number.
                </p>
            </div>

            {/* Search Type */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                    Search By
                </label>

                <div className="flex flex-wrap gap-6">

                    <label className="flex items-center cursor-pointer">
                        <input
                            type="radio"
                            value="AADHAAR"
                            checked={documentType === "AADHAAR"}
                            onChange={() => { setDocumentType("AADHAAR"); setDocumentNumber("") }}
                            className="h-4 w-4"
                        />
                        <span className="ml-2 text-sm">Aadhaar</span>
                    </label>

                    {/* <label className="flex items-center cursor-not-allowed opacity-50">
                        <input
                            disabled
                            type="radio"
                            value="DL"
                            checked={documentType === "DL"}
                            onChange={() => {setDocumentType("DL");setDocumentNumber("")}}
                            className="h-4 w-4"
                        />
                        <span className="ml-2 text-sm">
                            Driving License
                        </span>
                    </label> */}

                    <label className="flex items-center cursor-pointer">
                        <input
                            type="radio"
                            value="mobileNo"
                            checked={documentType === "mobileNo"}
                            onChange={() => { setDocumentType("mobileNo"); setDocumentNumber("") }}
                            className="h-4 w-4"
                        />
                        <span className="ml-2 text-sm">
                            Mobile Number
                        </span>
                    </label>

                    <label className="flex items-center cursor-pointer">
                        <input
                            type="radio"
                            value="abhaNumber"
                            checked={documentType === "abhaNumber"}
                            onChange={() => setDocumentType("abhaNumber")}
                            className="h-4 w-4"
                        />
                        <span className="ml-2 text-sm">
                            ABHA Number
                        </span>
                    </label>

                </div>
            </div>

            {/* Document Input */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    {documentType === "AADHAAR"
                        ? "Aadhaar Number"
                        : documentType === "mobileNo"
                            ? "Mobile Number"
                            : documentType === "abhaNumber"
                                ? "ABHA Number"
                                : "Driving License Number"}
                </label>

                <input
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder={
                        documentType === "AADHAAR"
                            ? "Enter Aadhaar Number"
                            : documentType === "DL"
                                ? "Enter Driving License Number"
                                : documentType === "abhaNumber"
                                    ? "Enter ABHA Number"
                                    : "Enter Mobile Number"
                    }
                    value={documentNumber}
                    onChange={(e) =>
                        setDocumentNumber(e.target.value)
                    }
                />
            </div>

            {/* Send OTP */}
            <div className="mb-6">
                <button
                    type="button"
                    onClick={sendOtp}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md transition"
                >
                    {otpSent
                        ? "Resend OTP"
                        : "Send OTP For ABHA Login"}
                </button>
            </div>

            {/* OTP Section */}
            {otpSent && (AbhaNumbersList?.length > 0 || verifiedOTP) ? null : otpSent && (
                <div className="border-t pt-6">

                    <h3 className="text-lg font-medium text-gray-800 mb-4">
                        OTP Verification
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        {/* OTP */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                OTP
                            </label>

                            <input
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                                placeholder="Enter OTP"
                                maxLength={6}
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value)
                                }
                            />
                        </div>

                        {/* Mobile for Aadhaar */}
                        {documentType === "AADHAAR" && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Mobile Number
                                </label>

                                <input
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                                    placeholder="Enter Mobile Number"
                                    value={aadharMobileNumber}
                                    maxLength={10}
                                    onChange={(e) =>
                                        setAadharMobileNumber(
                                            e.target.value
                                        )
                                    }
                                />
                            </div>
                        )}

                    </div>

                    {/* Action Buttons */}
                    {
                        (AbhaNumbersList?.length > 0 || verifiedOTP) ? null :
                            <div className="flex gap-3 mt-6">

                                <button
                                    type="button"
                                    onClick={verifyOtp}
                                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md transition"
                                >
                                    Verify OTP
                                </button>

                                <button
                                    type="button"
                                    onClick={cancelOtp}
                                    className="border border-gray-300 hover:bg-gray-50 px-6 py-2 rounded-md transition"
                                >
                                    Cancel
                                </button>

                            </div>
                    }


                </div>
            )}
            {
                AbhaNumbersList?.length > 0 && (
                    <div className="mt-6">

                        <h3 className="font-semibold text-lg mb-4">
                            Select ABHA Account
                        </h3>

                        <div className="space-y-3">

                            {AbhaNumbersList.map((account, index) => (
                                <label
                                    key={index}
                                    className="flex items-start border rounded-lg p-4 cursor-pointer hover:bg-gray-50"
                                >
                                    <input
                                        type="radio"
                                        name="abhaAccount"
                                        checked={
                                            selectedAccount?.ABHANumber ===
                                            account?.ABHANumber
                                        }
                                        onChange={() =>
                                            setSelectedAccount(account)
                                        }
                                        className="mt-1"
                                    />

                                    <div className="ml-3">
                                        <div className="font-medium">
                                            {account?.name}
                                        </div>

                                        <div className="text-sm text-gray-600">
                                            ABHA Number :
                                            {account?.ABHANumber}
                                        </div>

                                        <div className="text-sm text-gray-600">
                                            ABHA Address :
                                            {account?.preferredAbhaAddress ||
                                                "Not Available"}
                                        </div>

                                        <div className="text-sm text-gray-600">
                                            DOB : {account?.dob}
                                        </div>

                                        <div className="text-sm text-gray-600">
                                            Status : {account?.status}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                        {
                            selectedAccount && (
                                <div className="mt-6">
                                    <button
                                        className="bg-green-600 text-white px-6 py-2 rounded"
                                        onClick={handleContinue}
                                    >
                                        Continue
                                    </button>
                                </div>
                            )
                        }
                    </div>
                )
            }
        </div>
    );
}