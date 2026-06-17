// "use client";

// import { useState } from "react";
// import abhaMileStoneService from "../../services/Abha-Services/abha-Milestone1";
// type Props = {
//     onVerified: (data: {
//         referenceId: string;
//         documentType: string;
//     }) => void;
//     abhaNumber: string;
// };

// type AbhaVerificationResult = {
//     verified: boolean;
//     referenceId: string;
//     abhaNumber?: string;
//     abhaAddress?: string;
// };

// export default function AbhaRegistration({
//     onVerified, abhaNumber
// }: Props) {
//     const [documentType, setDocumentType] =
//         useState<"AADHAAR" | "DL" | "mobileNo" | "abhaNumber">("AADHAAR");

//     const [documentNumber, setDocumentNumber] = useState("");
//     const [aadharMobileNumber, setAadharMobileNumber] = useState("");
//     const [otp, setOtp] = useState("");
//     const [otpSent, setOtpSent] = useState(false);
//     const [isAbhaExist, setIsAbhaExist] = useState<boolean | null>(null);
//     const [AbhaNumber, setAbhaNumber] = useState(abhaNumber || "");
//     const [suggestAddress, setSuggestAddress] = useState([]);
//     const [assignAddress, setAssignAddress] = useState("");
//     const [referenceId, setReferenceId] = useState("");
//     const [isAadharEnroll, setIsAadharEnroll] = useState(false);

//     const validateDocument = () => {
//         if (documentType === "AADHAAR") {
//             return /^[2-9][0-9]{11}$/.test(documentNumber);
//         }

//         if (documentType === "DL") {
//             return /^[A-Z]{2}[0-9]{2}[0-9]{11}$/.test(
//                 documentNumber.toUpperCase()
//             );
//         }

//         if (documentType === "mobileNo") {
//             return /^[6-9]\d{9}$/.test(documentNumber);
//         }
//         if (documentType === "abhaNumber") {
//             return /^(\d{14}|\d{2}-\d{4}-\d{4}-\d{4})$/.test(documentNumber);
//         }

//         return false;
//     };

//     const sendOtp = async () => {
//         if (!validateDocument()) {
//             alert(
//                 documentType === "AADHAAR"
//                     ? "Invalid Aadhaar Number"
//                     : documentType === "DL"
//                         ? "Invalid Driving License Number"
//                         : "Invalid Mobile Number"
//             );
//             return;
//         }
//         let res: any = {};


//         try {

//             if (documentType === "AADHAAR" && documentNumber) {
//                 res = await abhaMileStoneService.requestAbhaAadharOTP(documentNumber);
//             }
//             if (documentType === "mobileNo" && documentNumber) {
//                 res = await abhaMileStoneService.requestAbhaMobileOTP(documentNumber);
//             }
//             if (res?.data?.success === true) {
//                 setReferenceId(res?.data?.data?.txnId);
//                 setOtpSent(true);
//                 alert(res?.data?.data?.message || "OTP sent successfully");
//             } else {
//                 setReferenceId(null);
//                 setOtpSent(false);
//                 alert("Failed to send OTP");
//             }

//         } catch (error: any) {

//             const abhaCode = error?.response?.data?.details?.error?.code || error?.response?.data?.code || "UNKNOWN_ERROR_CODE";

//             if (abhaCode === "ABDM-1115") {
//                 setIsAbhaExist(null);
//                 setOtpSent(false);
//                 setOtp("");
//                 setReferenceId(null);
//             }

//             const message =
//                 error?.response?.data?.details?.error?.message ||
//                 error?.response?.data?.error ||
//                 error?.message ||
//                 "Error sending OTP";
//             console.error("Error creating ABHA number:", error);
//             alert(message);
//         }
//     };

//     const createAbhaHandler = async () => {
//         try {
//             if (documentType === "AADHAAR" && documentNumber) {
//                 const res = await abhaMileStoneService.aadharEnrollmentOTP(documentNumber);
//                 if (res?.data?.txnId) {
//                     setReferenceId(res?.data?.txnId);
//                     setOtpSent(true);
//                     setIsAadharEnroll(true);
//                 } else {
//                     setReferenceId(null);
//                     setOtpSent(false);
//                     setIsAadharEnroll(false);
//                     alert(res?.data?.message);
//                 }
//             }
//             if (documentType === "mobileNo" && documentNumber) {
//                 const res = await abhaMileStoneService.mobileEnrollRequestOTP(referenceId, documentNumber);
//                 if (res?.data?.txnId) {
//                     setReferenceId(res?.data?.txnId);
//                     setOtpSent(true);
//                     setIsAadharEnroll(true);
//                 } else {
//                     setReferenceId(null);
//                     setOtpSent(false);
//                     setIsAadharEnroll(false);
//                     alert(res?.data?.message);
//                 }
//             }

//         } catch (error: any) {
//             setReferenceId(null);
//             setOtpSent(false);
//             setIsAadharEnroll(false);
//             const message =
//                 error?.response?.data?.details?.error?.message ||
//                 error?.response?.data?.error ||
//                 error?.message ||
//                 "Error sending OTP";
//             console.error("Error creating ABHA number:", error);
//             alert(message);
//         }
//     }

//     const verifyOtp = async () => {
//         if (!validateDocument()) {
//             alert(
//                 documentType === "AADHAAR"
//                     ? "Invalid Aadhaar Number"
//                     : documentType === "DL"
//                         ? "Invalid Driving License Number"
//                         : "Invalid Mobile Number"
//             );
//             return;
//         }
//         if (otpSent === false) {
//             alert("Please send OTP first");
//             return;
//         }
//         if (otp?.trim() === "" || otp?.trim().length < 6 || otp?.trim().length > 6) {
//             alert("Please enter a valid OTP");
//             return;
//         }
//         if (documentType === "AADHAAR" && documentNumber && isAadharEnroll && (!aadharMobileNumber || aadharMobileNumber?.length < 10)) {
//             alert("Please Enter Mobile Number");
//             return;
//         }
//         try {
//             let res: any = {};
//             if (documentType === "AADHAAR" && documentNumber && !isAadharEnroll) {
//                 res = await abhaMileStoneService.verifyAbhaAadharOTP(referenceId, otp);
//             }
//             if (documentType === "mobileNo" && documentNumber && !isAadharEnroll) {
//                 res = await abhaMileStoneService.verifyAbhaMobileOTP(referenceId, otp);
//             }

//             if (documentType === "AADHAAR" && documentNumber && isAadharEnroll) {
//                 res = await abhaMileStoneService.verifyAadharEnrollmentOTP(referenceId, otp, aadharMobileNumber);
//             }
//             if (documentType === "mobileNo" && documentNumber && isAadharEnroll) {
//                 res = await abhaMileStoneService.verifyMobileEnrollmentOTP(referenceId, otp);
//             }
//             if (res?.data?.success === true) {
//                 alert(res?.data?.data?.message || "OTP verified successfully");
//             } else {
//                 alert("Failed to verify OTP");
//             }
//         } catch (error: any) {
//             console.log(error, "errorerror");

//             const message =
//                 error?.response?.data?.details?.error?.message ||
//                 error?.response?.data?.error ||
//                 error?.message ||
//                 "Error verifying OTP";

//             const abhaCode = error?.response?.data?.details?.error?.code || error?.response?.data?.code || "UNKNOWN_ERROR_CODE";

//             if (abhaCode === "ABDM-1114") {
//                 setIsAbhaExist(false);
//                 setOtpSent(false);
//                 setOtp("");
//                 setReferenceId(null);
//             }

//             alert(message);

//         }
//     };

//     const cancelOtp = async () => {
//         try {
//             setReferenceId(null);
//             setOtpSent(false);
//             setOtp("");
//             setDocumentType("AADHAAR");
//             setDocumentNumber("");
//             setAadharMobileNumber("");
//         } catch (error) {
//             console.error(error);
//         }
//     };

//     return (
//         <div className="border rounded-lg shadow-sm overflow-hidden">
//             <div className="bg-blue-50 border-b px-4 py-3">
//                 <h2 className="text-lg font-semibold text-blue-900">
//                     ABHA Registration Flow
//                 </h2>
//                 <p className="text-sm text-blue-700 mt-1">
//                     Select an identity document, verify via OTP, and continue with ABHA Registration.
//                 </p>
//             </div>

// <div className="space-y-4 p-4">
//     <div>
//         <label className="mr-4">
//             <input
//                 type="radio"
//                 value="AADHAAR"
//                 checked={documentType === "AADHAAR"}
//                 onChange={() => setDocumentType("AADHAAR")}
//             />
//             <span className="ml-2">Aadhaar</span>
//         </label>

//         <label className="mr-4">
//             <input disabled={true}
//                 type="radio"
//                 value="DL"
//                 checked={documentType === "DL"}
//                 onChange={() => setDocumentType("DL")}
//             />
//             <span className="ml-2">
//                 Driving License
//             </span>
//         </label>

//         <label className="mr-4">
//             <input
//                 type="radio"
//                 value="mobileNo"
//                 checked={documentType === "mobileNo"}
//                 onChange={() => setDocumentType("mobileNo")}
//             />
//             <span className="ml-2">Mobile Number</span>
//         </label>
//         <label className="mr-4">
//             <input
//                 type="radio"
//                 value="abhaNumber"
//                 checked={documentType === "abhaNumber"}
//                 onChange={() => setDocumentType("abhaNumber")}
//             />
//             <span className="ml-2">ABHA Number</span>
//         </label>
//     </div>

//     <input
//         className="border p-2 w-full"
//         placeholder={
//             documentType === "AADHAAR"
//                 ? "Enter Aadhaar Number"
//                 : documentType === "DL" ? "Enter Driving License Number" : "Enter Mobile Number"
//         }
//         value={documentNumber}
//         onChange={(e) =>
//             setDocumentNumber(e.target.value)
//         }
//     />
//     {
//         isAbhaExist === true || isAbhaExist === null && <button
//             type="button"
//             className="bg-blue-600 text-white px-4 py-2 rounded"
//             onClick={sendOtp}
//         >
//             {otpSent ? "Resend OTP" : "Send OTP For ABHA Login"}
//         </button>
//     }

//     {
//         isAbhaExist === false && <button
//             type="button"
//             className="bg-blue-600 text-white px-4 py-2 rounded"
//             onClick={createAbhaHandler}
//         >
//             Create ABHA Number
//         </button>
//     }


//     {otpSent && (
//         <>
//             <input
//                 className="border p-2 w-full"
//                 placeholder="Enter OTP"
//                 value={otp}
//                 onChange={(e) =>
//                     setOtp(e.target.value)
//                 }
//             />
//             {
//                 documentType === "AADHAAR" ? <><input
//                     className="border p-2 w-full"
//                     placeholder="Enter Mobile Number"
//                     value={aadharMobileNumber}
//                     onChange={(e) =>
//                         setAadharMobileNumber(e.target.value)
//                     }
//                 /></> : null
//             }
//             <button
//                 type="button"
//                 className="mt-3 px-4 py-4 bg-green-600 text-white px-4 py-2 rounded"
//                 onClick={verifyOtp}
//             >
//                 Verify OTP
//             </button>

//             <button
//                 type="button"
//                 className="bg-green-600 text-white px-4 py-2 rounded"
//                 onClick={cancelOtp}
//             >
//                 Cancel
//             </button>
//         </>
//     )}
// </div>
//         </div>
//     );
// }



"use client";

import { useState } from "react";
import { AbhaStep, AbhaProfile } from "../../types/abhaIntegration";

import CheckAbhaTab from "./CheckAbhaTab";
import CreateAbhaTab from "./CreateAbhaTab";
import CreateAddressTab from "./CreateAddressTab";
import AbhaProfileTab from "./AbhaProfileTab";

type AbhaRegistrationProps = {
  onAbhaCompleted: (data: {
    abhaNumber: string;
    preferredAbhaAddress: string;
    isAbhaVerified:boolean;
    abhaMobileNumber:string;
  }) => void;
};

export default function AbhaRegistration({ onAbhaCompleted }: AbhaRegistrationProps) {
    const [step, setStep] = useState(AbhaStep.CHECK_ABHA);

    const [txnId, setTxnId] = useState("");

    const [profile, setProfile] = useState<AbhaProfile>({});

    const [xToken, setXToken] = useState("");

    return (
        <div className="border rounded-lg p-5">

            <h2 className="text-xl font-semibold mb-4">
                ABHA Registration Flow
            </h2>

            <div className="flex gap-2 mb-5">

                <button
                    className={`px-3 py-2 rounded ${step === 1
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200"
                        }`}
                >
                    Check ABHA
                </button>

                <button
                    className={`px-3 py-2 rounded ${step === 2
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200"
                        }`}
                >
                    Create ABHA
                </button>

                <button
                    className={`px-3 py-2 rounded ${step === 3
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200"
                        }`}
                >
                    Create Address
                </button>

                <button
                    className={`px-3 py-2 rounded ${step === 4
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200"
                        }`}
                >
                    Profile
                </button>

            </div>

            {step === AbhaStep.CHECK_ABHA && (
                <CheckAbhaTab
                    setStep={setStep}
                    setTxnId={setTxnId}
                    setProfile={setProfile}
                    setXToken={setXToken}
                    onAbhaCompleted={onAbhaCompleted}
                />
            )}

            {step === AbhaStep.CREATE_ABHA && (
                <CreateAbhaTab
                    txnId={txnId}
                    setTxnId={setTxnId}
                    setStep={setStep}
                    setProfile={setProfile}
                    setXToken={setXToken}
                    onAbhaCompleted={onAbhaCompleted}
                />
            )}

            {step === AbhaStep.CREATE_ADDRESS && (
                <CreateAddressTab
                    txnId={txnId}
                    profile={profile}
                    setProfile={setProfile}
                    setStep={setStep}
                    setXToken={setXToken}
                    onAbhaCompleted={onAbhaCompleted}
                />
            )}

            {step === AbhaStep.PROFILE && (
                <AbhaProfileTab
                    profile={profile}
                    xToken={xToken}
                />
            )}
        </div>
    );
}
