//@ts-nocheck

import moment from "moment";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { LeadSource, LeadStatus } from "../../models/Lead";
import { Sku_Type } from "../../models/MedexSku";
import { useAppSelector } from "../../redux/hooks";
import { LeadsSchema } from "../../schemaFiles/leadSchema";
import leadsService from "../../services/lead.service";
import usersService from "../../services/users.service";
import ConsultationForm from "../Billing/ConsultationForm";
import DailogBox from "../Billing/DailogBox";
import AddItem from "./AddItem";
import ItemsList from "./ItemList";
import LeadActionCenter from "./leadActionCenter"
import LeadTotal from "./leadTotal";
import PatientInfo from "./patientInfo"


const CreateLeads = () => {
    const [patientDetails, setPatientDetails] = useState("")
    const [tableItemData, setTableItemData] = useState([])
    const [titleDataValue, setTitleDatavalue] = useState("")
    const [prefferedTime,setPreferedTime] = useState(moment().unix())
    const [open, setOpen] = useState(false)
    const router = useRouter();
    let apiSchemaData = LeadsSchema
    const medexUID = router?.query?.medexUID
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const pateintDetailsByUid = async () => {
        if(router?.query?.medexUID){
        const medexUser = await usersService.getMedexUser(medexUID);
        apiSchemaData.customerInfo.fullName = medexUser?.appUserInfo?.title + " " + medexUser?.appUserInfo?.firstName + " " + medexUser?.appUserInfo?.lastName,
            apiSchemaData.customerInfo.address = medexUser?.appUserInfo?.temporaryAddress?.address,
            apiSchemaData.customerInfo.appUserDisplayId = medexUser?.appUserDisplayId,
            apiSchemaData.customerInfo.medexUID = medexUser?.medexUID,
            apiSchemaData.customerInfo.uhid = medexUser?.prismUHID,
            apiSchemaData.customerInfo.dobInEpoch = medexUser?.appUserInfo?.dobInEpoch,
            apiSchemaData.customerInfo.gender = medexUser?.appUserInfo?.gender,
            apiSchemaData.customerInfo.phone = medexUser?.appUserInfo?.mobileNumber,
            apiSchemaData.customerInfo.email = medexUser?.appUserInfo?.email ? medexUser?.appUserInfo?.email : "",
            apiSchemaData.customerInfo.appUserId = medexUser?.appUserId,
            setPatientDetails(apiSchemaData)
        } else 
        if(router?.query?.leadId){
        const getLead = await leadsService.getlead(router?.query?.leadId)
            console.log(getLead?.data?.lead,`getLead12`)
            apiSchemaData.leadId= getLead?.data?.lead?.leadId
            apiSchemaData.customerInfo = getLead?.data?.lead?.customerInfo
            apiSchemaData.preferredTime = getLead?.data?.lead?.preferredTime
            apiSchemaData.lineItems = getLead?.data?.lead?.lineItems
            setTableItemData(apiSchemaData.lineItems)
            setPatientDetails(apiSchemaData)

        }
    }

    const createLead = () => {
        patientDetails.leadStatus = LeadStatus.CREATED,
            patientDetails.leadSource = LeadSource.CALL_CENTER
            if(!patientDetails.preferedTime){
                patientDetails.preferedTime = moment().unix()
            }
            leadsService.createLead(patientDetails).then((res) => {
                setTitleDatavalue("Lead Created Successfully");
                setOpen(true);
                router.push("./dashboard");
            })
    }
    const selectedItem = (items: any) => {
        console.log(items, `selectedItem`)
        const targetFacilityInfo = {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };

        const careProviderInfo = {
            careProviderId: items?.doctorId,
            careProviderName: items?.doctorName,
            specialityInfo: {
                specialityId: items?.specialityInfo?.specialityId,
                specialityName: items?.specialityInfo?.specialityName
                    ? items?.specialityInfo?.specialityName
                    : items?.speciality,
            },
            visitType: items?.typeOfVisit,
        };
        let lineItemsSchema = {
            rateCardInfo: {
                rateCardId: items?.rateCardId,
                rateCardName: items?.rateCardName,
            },
            skuId: items?.sku?.skuId,
            skuName: items?.sku?.skuName,
            skuCode: items?.sku?.skuCode,
            skuType: items?.sku?.skuType,
            serviceType: items?.sku?.serviceType,
            careProviderInfo: careProviderInfo,
            unitPrice: items?.sku?.skuPrice,
            targetFacilityInfo: targetFacilityInfo

        };
        tableItemData.push(lineItemsSchema)
        setTableItemData([...tableItemData]);
        apiSchemaData.lineItems = tableItemData
    }

    useEffect(() => {
        pateintDetailsByUid()
    }, [medexUID])

    return (

        <>
            <div>
                <DailogBox
                    open={open}
                    setOpen={setOpen}
                    titleDataValue={titleDataValue}
                />
            </div>
            <div className="flex flex-col h-screen overflow-y-auto">

                {tableItemData?.length > 0 ? <div className="float-right md:flex md:items-center md:justify-end">
                    <div className=" mt-12 flex md:mt-0 md:ml-8">
                        <button
                            type="button"
                            onClick={createLead}
                            className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                            Create Lead
                        </button>
                    </div>
                </div> : null}
                {/* <ConsultationForm
                open={openConsultation}
                setOpen={setOpenConsultation}
                consultationData={consultationData}
                onItemSelected={onItemSelected}
            /> */}

                <PatientInfo patientDetails={patientDetails} />
                <AddItem patientDetails={patientDetails} selectedItem={selectedItem} setTableItemData={setTableItemData} setPreferedTime={setPreferedTime}/>
                <ItemsList tableItemData={tableItemData} />
                {/* {tableItemData.length>0 ? 
                <LeadTotal tableItemData={tableItemData}/>
                :null} */}
                
            </div>
        </>


    )
}

export default CreateLeads