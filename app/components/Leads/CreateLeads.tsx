//@ts-nocheck

import {  useRouter } from "next/router";
import { useEffect, useState } from "react";
import { LeadsSchema } from "../../schemaFiles/leadSchema";
import usersService from "../../services/users.service";
import LeadActionCenter from "./leadActionCenter"
import PatientInfo from "./patientInfo"


const CreateLeads = () => {
    const [patientDetails, setPatientDetails] = useState("")
    const router = useRouter();
    let apiSchemaData = LeadsSchema
    const medexUID = router?.query?.medexUID
     console.log(router?.query?.medexUID, `router?.query?.medexUID`)
    const pateintDetailsByUid = async () => {
        const medexUser = await usersService.getMedexUser(medexUID);
        console.log(medexUser,`medexUser`)
        apiSchemaData.customerInfo.fullName = medexUser?.appUserInfo?.title+" "+medexUser?.appUserInfo?.firstName + " "+ medexUser?.appUserInfo?.lastName,
        apiSchemaData.customerInfo.address = medexUser?.appUserInfo?.temporaryAddress?.address,
        apiSchemaData.customerInfo.appUserDisplayId = medexUser?.appUserDisplayId,
        apiSchemaData.customerInfo.medexUID = medexUser?.medexUID,
        apiSchemaData.customerInfo.uhid = medexUser?.prismUHID,
            apiSchemaData.customerInfo.dobInEpoch = medexUser?.appUserInfo?.dobInEpoch,
            apiSchemaData.customerInfo.email =medexUser?.appUserInfo?.email,
            apiSchemaData.customerInfo.phone =medexUser?.appUserInfo?.phone
        

        setPatientDetails(apiSchemaData)

    }
    console.log(patientDetails, `apiSchemaData1`)
    useEffect(() => {

        pateintDetailsByUid()
    }, [medexUID])

    return (

        <>
            <LeadActionCenter />
            <PatientInfo />
        </>



    )
}

export default CreateLeads