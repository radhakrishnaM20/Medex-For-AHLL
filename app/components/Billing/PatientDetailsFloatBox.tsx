import React, { useState } from "react";
import { useEffect } from "react";
import utilService from "../Utility/util_service";
function PatientDetailsFloatBox({ routerDetails, patientDetails }: any) {
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [registrationType, setRegistrationType] = useState("");

  useEffect(() => {
    if (routerDetails?.query?.prismUHId) {
      setIsNewPatient(true);
      setRegistrationType("Patient Details");
    } else {
      setIsNewPatient(false);
      setRegistrationType("New Patient Registration");
    }
  }, []);
  // console.log(patientDetails, "patientDetails");
  return (
    <div className="border w-full h-auto z-10 flex justify-between items-center bg-cyan-600 text-white py-2 px-2 shadow sm:rounded-lg">
      <div className="text-base font-semibold">{registrationType}</div>
      <div className="text-base truncate">
        {utilService.getDisplayName(
          patientDetails?.appUserInfo?.title,
          "",
          patientDetails?.appUserInfo?.firstName,
          patientDetails?.appUserInfo?.middleName,
          patientDetails?.appUserInfo?.lastName,
          patientDetails?.appUserInfo?.babyOf
        )}
      </div>
      <div className="text-base">
        {patientDetails?.appUserInfo?.mobileNumber || null}
      </div>
    </div>
  );
}

export default PatientDetailsFloatBox;
