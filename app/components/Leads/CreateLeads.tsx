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
import AddItem,  { SearchItemFrom }  from "./AddItem";
import ItemsList from "./ItemList";
import LeadActionCenter from "./leadActionCenter"
import LeadTotal from "./leadTotal";
import PatientInfo from "./patientInfo"
import skuservice from "../../services/sku.service"


const CreateLeads = () => {
    let apiSchemaFormat = LeadsSchema
    const medexUID = router?.query?.medexUID
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [patientDetails, setPatientDetails] = useState("")
    const [tableItemData, setTableItemData] = useState([])
    const [titleDataValue, setTitleDatavalue] = useState("")
    const [apiSchemaData, setApiSchemaData] = useState(apiSchemaFormat);
    const [quantity, setQuantity] = useState();
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [prefferedTime,setPreferedTime] = useState(moment().unix())
    // const [onItemSelected, setOnItemSelected] = useState("");
    const [qtyAlert, setQtyAlert] = useState(false);

    const [itemListData, setItemListData] = useState("");
    const [open, setOpen] = useState(false)
    const router = useRouter();
   

    const onItemSelected = async (items: any) => {
        const selectedItemData = await skuservice.viewSkudata(items?.skuId);
    
        console.log(items, selectedItemData, "items123");
        let compareId: any;
        let indx = 0;
        let itemStatus: boolean = false;
        tableItemData
          ? tableItemData.map((res: any, idx: any) => {
            compareId = res?.itemId;
            if (
              res?.itemId === items?.skuId &&
              res?.rateCardInfo?.rateCardId === items?.rateCardId 
            ) {
              itemStatus = true;
              setAlertMessageStatus(true);
               setAlertMessage("Are you sure want to Add Another Item");
              setQtyAlert(true);
              setQuantity(res);
            } else if (
              res?.itemId === items?.skuId &&
              apiSchemaData?.orderType !== MedexOrderType.LEADS
            ) {
              itemStatus = true;
              setAlertMessageStatus(true);
              setAlertMessage("Are you sure want to Add Another Item");
              setQtyAlert(true);
              setQuantity(res);
            } else if (
              res?.itemId === items?.skuId &&
              apiSchemaData?.orderType === MedexOrderType.CUSTOM
            ) {
              itemStatus = true;
              setAlertMessageStatus(true);
              setAlertMessage("Are you sure want to Add Another Item");
              setQtyAlert(true);
              setQuantity(res);
            }
          })
          : null;
    
        if (!itemStatus) {
          const group: any = {
            groupId: selectedItemData?.data?.skus?.skuGroup?.skuGroupId
              ? selectedItemData?.data?.skus?.skuGroup?.skuGroupId
              : items?.itemInfo?.group?.groupId,
            groupName: selectedItemData?.data?.skus?.skuGroup?.skuGroupName
              ? selectedItemData?.data?.skus?.skuGroup?.skuGroupName
              : items?.itemInfo?.group?.groupName,
          };
    
          const subGroup = {
            subGroupId: selectedItemData?.data?.skus?.skuSubGroup?.skuSubGroupId
              ? selectedItemData?.data?.skus?.skuSubGroup?.skuSubGroupId
              : items?.itemInfo?.subGroup?.subGroupId,
            subGroupName: selectedItemData?.data?.skus?.skuSubGroup?.skuSubGroupName
              ? selectedItemData?.data?.skus?.skuSubGroup?.skuSubGroupName
              : items?.itemInfo?.subGroup?.subGroupName,
          };
    
          const discountApplicableInfo = {
            isDiscountApplicable: selectedItemData?.data?.skus?.sku?.isDiscountApplicable,
            discountPercent: !apiSchemaData?.discountInfo?.planId
              ? selectedItemData?.data?.skus?.sku?.discountPercent
              : 0,
            // discountType: items?.sku?.discountInfo?.discountType,
            // maxDiscountCap: items?.sku?.discountInfo?.maxDiscountCap,
          };
    
          const discountInfo = {
            isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
            discountType: items?.discountInfo?.discountType,
            maxDiscountCap: items?.discountInfo?.maxDiscountCap,
          };
          const targetFacilityInfo = {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          };
          let lineItemsSchema = {
            customAttributes: items?.customAttributes,
            rateCardInfo: {
              rateCardId: items?.rateCardId ? items?.rateCardId : items?.planId,
              rateCardName: items?.rateCardName
                ? items?.rateCardName
                : items?.planName,
            },
            // itemId: items?.skuId ? items?.skuId : items?.sku?.skuId,
            // itemName: items?.skuName
            //   ? items?.skuName
            //   : items?.sku?.skuName
            //     ? items?.sku?.skuName
            //     : items?.doctorInfo?.doctorName,
            // itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
            itemId: items?.skuId ? items?.skuId : items?.sku?.skuId,
            itemName: items?.skuName
              ? items?.skuName
              : items?.sku?.skuName
                ? items?.sku?.skuName
                : items?.doctorInfo?.doctorName,
            itemCode: items?.skuCode ? items?.skuCode : items?.sku?.skuCode,
            itemDescription: selectedItemData?.data?.skus?.skuDescription
              ? selectedItemData?.data?.skus?.skuDescription
              : items?.sku?.skuDescription,
            itemType: selectedItemData?.data?.skus?.skuType ? selectedItemData?.data?.skus?.skuType : items?.sku?.skuType,
            serviceType: selectedItemData?.data?.skus?.serviceType,
            sampleTypeInfo: {
              sampleTypeId: items?.sampleTypeInfo?.sampleTypeId,
              sampleTypeName: items?.sampleTypeInfo?.sampleTypeName,
            },
            departmentInfo: {
              departmentId: items?.departmentInfo?.departmentId,
              departmentName: items?.departmentInfo?.departmentName,
            },
            // status: LineItemStatus.CREATED,
            cancelRequestRaised: false,
            inclusions: items?.inclusions ? items?.inclusions : selectedItemData?.data?.skus?.inclusions,
            unitPrice:
              selectedItemData?.data?.skus?.skuPrice ||
                (items?.newVisitTariff &&
                  apiSchemaData?.orderType !== MedexOrderType.CUSTOM &&
                  items?.visitCharge &&
                  apiSchemaData?.orderType !== MedexOrderType.CUSTOM)
                ? Number(selectedItemData?.data?.skus?.skuPrice)
                  ? Number(selectedItemData?.data?.skus?.skuPrice)
                  : items?.visitCharge
                : Number(selectedItemData?.data?.skus?.skuPrice),
            quantity: selectedItemData?.data?.skus?.skuQuantity
              ? selectedItemData?.data?.skus?.skuQuantity
              : 1, //items?.sku?.itemQuantity,
            price:
              Number(selectedItemData?.data?.skus?.skuPrice) * (selectedItemData?.data?.skus?.quantity ? selectedItemData?.data?.skus?.quantity : 1)
                ? Number(selectedItemData?.data?.skus?.skuPrice) * (selectedItemData?.data?.skus?.quantity ? selectedItemData?.data?.skus?.quantity : 1)
                : selectedItemData?.data?.skus?.skuPrice
                  ? selectedItemData?.data?.skus?.skuPrice *
                  (iselectedItemData?.data?.skus?.quantity ? selectedItemData?.data?.skus?.quantity : 1)
                  : items?.visitCharge * 1,
    
            maxCustomPrice: selectedItemData?.data?.skus?.skuPrice,
            taxInfo: items?.itemInfo?.taxGroup?.taxGroupId
              ? items?.itemInfo?.taxGroup?.taxGroupId
              : selectedItemData?.data?.skus?.taxGroup?.taxGroupId,
            group: group,
            subGroup: subGroup,
            taxGroupInfo: {
              taxGroupId: selectedItemData?.data?.skus?.taxGroup?.taxGroupId
                ? selectedItemData?.data?.skus?.taxGroup?.taxGroupId
                : items?.taxGroup?.taxGroupId,
              taxGroupName: selectedItemData?.data?.skus?.taxGroup?.taxGroupName
                ? selectedItemData?.data?.skus?.taxGroup?.taxGroupName
                : items?.taxGroup?.taxGroupName,
            },
    
            discountInfo: discountApplicableInfo,
            contrast: selectedItemData?.data?.skus?.contrast,
            filmsRequired: selectedItemData?.data?.skus?.filmsRequired,
            filmsUsed: selectedItemData?.data?.skus?.filmsUsed,
            targetFacilityInfo: targetFacilityInfo,
            remarks: "",
            taxAmount: 0
          };
    
        //   apiSchemaData.rateCardInfo.rateCardName = items?.rateCardName;
        //   apiSchemaData.rateCardInfo.rateCardId = items?.rateCardId;
          setApiSchemaData(apiSchemaData);
    
          // console.log(lineItem, "line items data in custom");
          tableItemData.push(lineItemsSchema);
          console.log(lineItemsSchema, selectedItemData?.data?.skus, "tableItemData while adding");
        }
        setTableItemData([...tableItemData]);
    
        return tableItemData;
      };

      console.log("tabledDataaaaaaaaaaaaaaaaa",tableItemData)
    const pateintDetailsByUid = async () => {
        if(router?.query?.medexUID){
        const medexUser = await usersService.getMedexUser(router?.query?.medexUID);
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
        patientDetails.lineItems = tableItemData
            patientDetails.leadSource = LeadSource.CALL_CENTER
            if(!patientDetails.preferedTime){
                patientDetails.preferedTime = moment().unix()
            }
console.log("patientDetails",patientDetails)
            leadsService.createLead(patientDetails).then((res) => {
                setTitleDatavalue("Lead Created Successfully");
                setOpen(true);
                router.push("./dashboard");
            })
    }
    const selectedItem = (items: any) => {
        console.log(items, `selectedItemList-------------------------------------`)
        // const targetFacilityInfo = {
        //     facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        //     facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        // };

        // const careProviderInfo = {
        //     careProviderId: items?.doctorId,
        //     careProviderName: items?.doctorName,
        //     specialityInfo: {
        //         specialityId: items?.specialityInfo?.specialityId,
        //         specialityName: items?.specialityInfo?.specialityName
        //             ? items?.specialityInfo?.specialityName
        //             : items?.speciality,
        //     },
        //     visitType: items?.typeOfVisit,
        // };
        // let lineItemsSchema = {
        //     rateCardInfo: {
        //         rateCardId: items?.rateCardId,
        //         rateCardName: items?.rateCardName,
        //     },
        //     skuId: items?.sku?.skuId,
        //     skuName: items?.sku?.skuName,
        //     skuCode: items?.sku?.skuCode,
        //     skuType: items?.sku?.skuType,
        //     serviceType: items?.sku?.serviceType,
        //     careProviderInfo: careProviderInfo,
        //     unitPrice: items?.sku?.skuPrice,
        //     targetFacilityInfo: targetFacilityInfo
        // };

        let lineItemsSchema = {
            skuId : items?.sku.skuId,
            skuName: items?.sku?.skuName,
            skuCode: items?.sku?.skuCode,
            skuType: items?.sku?.skuType,
        }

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
                            Submit Lead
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
                <AddItem patientDetails={patientDetails} 
                selectedItem={selectedItem}  
                 searchItemFrom={SearchItemFrom.SKU}
                setPreferedTime={setPreferedTime} onItemSelected={onItemSelected}/>
                <ItemsList  setTableItemData={setTableItemData}
            tableItemData={tableItemData} />
                {/* {tableItemData.length>0 ? 
                <LeadTotal tableItemData={tableItemData}/>
                :null} */}
                
            </div>
        </>


    )
}

export default CreateLeads