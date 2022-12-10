//@ts-nocheck

import { Router } from "next/router";
import { useEffect, useState } from "react";
import { LeadsSchema } from "../../schemaFiles/leadSchema";
import usersService from "../../services/users.service";
import LeadActionCenter from "./leadActionCenter"
import PatientInfo from "./patientInfo"


const CreateLeads = () => {
    const [patientDetails, setPatientDetails] = useState("")

    let apiSchemaData = LeadsSchema
    const medexUID = Router()?.query?.medexUID
     console.log(Router()?.query?.medexUID, `router?.query?.medexUID`)
    const pateintDetailsByUid = async () => {
        const medexUser = await usersService.getMedexUser(medexUID);
        console.log(medexUser?.appUserInfo?.firstName, `medexUser`)
        apiSchemaData.customerInfo.fullName = medexUser?.appUserInfo?.firstName
        setPatientDetails(medexUser)
        console.log(apiSchemaData, `1`)
    }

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