import { useState } from "react";
import abhaMileStoneService from "../../services/Abha-Services/abha-Milestone1";
import { AbhaStep } from "../../types/abhaIntegration";

export default function CreateAbhaTab({
    txnId,
    setProfile,
    setStep,
    setTxnId,setXToken
}: any) {

    const [otp, setOtp] =
        useState("");

    const [mobileNumber, setMobileNumber] = useState("");

    const [documentType, setDocumentType] =
        useState<"AADHAAR">("AADHAAR");

    const [documentNumber, setDocumentNumber] = useState("");
    const [searchType, setSearchType] = useState("AADHAAR");
    const [otpSent, setOtpSent] = useState(false);

    const createAbha = async () => {
        try {
            if (otp === "" || otp?.length < 6 || otp?.length > 6) {
                alert('Please Enter Valid OTP');
                return;
            }
            if (mobileNumber === "" || mobileNumber?.length < 10) {
                alert('Please Enter Valid Mobile Number');
                return;
            }
            if (txnId === "" || txnId === null || txnId === undefined) {
                alert('Please Pass Valid Transaction Id');
                return;
            }
            const response =
                await abhaMileStoneService.verifyAadharEnrollmentOTP(
                    txnId,
                    otp, mobileNumber
                );

            const data =
                response?.data?.data?.ABHAProfile;
            // debugger;
            setProfile({ ...data });
            setXToken(response?.data?.data?.tokens?.token);
            if (!data?.preferredAddress) {
                setStep(
                    AbhaStep.CREATE_ADDRESS
                );
            } else {
                setStep(AbhaStep?.PROFILE);
            }


        } catch (error: any) {
            console.log(error, "errorerror");

            const message =
                error?.response?.data?.details?.error?.message ||
                error?.response?.data?.error ||
                error?.message ||
                "Error while creating Abha number";

            const abhaCode = error?.response?.data?.details?.error?.code || error?.response?.data?.code || "UNKNOWN_ERROR_CODE";

            if (abhaCode === "ABDM-1114") {

                setOtpSent(false);
                setOtp("");
                setTxnId(null);
                txnId = "";
                setStep(
                    AbhaStep.CREATE_ABHA
                );
            }

            alert(message);
        }
    };

    const sendOtp = async () => {
        try {
            let response;

            if (searchType === "AADHAAR") {
                response =
                    await abhaMileStoneService.aadharEnrollmentOTP(
                        documentNumber
                    );
            }

            if (searchType === "MOBILE") {
                response =
                    await abhaMileStoneService.requestAbhaMobileOTP(
                        documentNumber
                    );
            }

            if (searchType === "ABHA") {
                response =
                    await abhaMileStoneService.loginWithAbhaNumberOTP(
                        documentNumber
                    );
            }
            txnId = response?.data?.txnId;
            setTxnId(response?.data?.txnId)
            setOtpSent(true);
            alert(response?.data?.message);

        } catch (error: any) {

            setOtpSent(false);

            const message =
                error?.response?.data?.details?.error?.message ||
                error?.response?.data?.error ||
                error?.message ||
                "Error sending OTP";
            console.error("Error creating ABHA number:", error);
            alert(message);
        }

    };

    const cancelOtp = async () => {
        try {

            setTxnId("");
            setOtpSent(false);
            setOtp("");
            setDocumentType("AADHAAR");
            setDocumentNumber("");
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white border rounded-lg shadow-sm p-6">

            <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Create ABHA Number
            </h2>

            <p className="text-sm text-gray-500 mb-6">
                Enter Aadhaar Number and verify OTP to create a new ABHA Number.
            </p>

            {/* Aadhaar Number */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aadhaar Number <span className="text-red-500">*</span>
                </label>

                <input
                    type="text"
                    maxLength={12}
                    value={documentNumber}
                    onChange={(e) =>
                        setDocumentNumber(
                            e.target.value.replace(/\D/g, "")
                        )
                    }
                    placeholder="Enter 12-digit Aadhaar Number"
                    className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
            </div>

            {/* Send OTP Button */}
            <div className="mb-6">
                <button
                    type="button"
                    onClick={sendOtp}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md transition"
                >
                    {otpSent
                        ? "Resend OTP"
                        : "Send OTP For ABHA Creation"}
                </button>
            </div>

            {/* OTP Section */}
            {otpSent && (
                <div className="border-t pt-5">

                    <h3 className="text-lg font-medium mb-4">
                        Verify OTP
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        {/* OTP */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                OTP <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                maxLength={6}
                                value={otp}
                                onChange={(e) =>
                                    setOtp(
                                        e.target.value.replace(/\D/g, "")
                                    )
                                }
                                placeholder="Enter OTP"
                                className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                            />
                        </div>

                        {/* Mobile */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Mobile Number <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                maxLength={10}
                                value={mobileNumber}
                                onChange={(e) =>
                                    setMobileNumber(
                                        e.target.value.replace(/\D/g, "")
                                    )
                                }
                                placeholder="Enter Mobile Number"
                                className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:outline-none"
                            />
                        </div>

                    </div>

                    <div className="mt-6 flex gap-3">

                        <button
                            type="button"
                            onClick={createAbha}
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md transition"
                        >
                            Create ABHA
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setOtp("");
                                setOtpSent(false);
                            }}
                            className="border border-gray-300 px-6 py-2 rounded-md hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}