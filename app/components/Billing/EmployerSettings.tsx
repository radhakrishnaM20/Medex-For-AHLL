//@ts-nocheck
import { Fragment, useEffect, useState } from 'react';
import { optionHandler } from './ReUsableFunctions';
import conetnt from '../../services/employer.service';
import { useAppSelector } from "../../redux/hooks";
import { useRouter } from 'next/router';
import iamService from '../../services/iam.service';
import blobService from '../../services/blob.service';
import { nanoid } from 'nanoid';
import employerSettings from '../../services/employer.service';
import contentService from "../../services/content.service";
import { useForm } from 'react-hook-form';
import skuservice from '../../services/sku.service';


const EmployerSettings = () => {


    const { reset } = useForm();
    //=============State Setting Starts=====================//\
    const [instructions, setInstructions] = useState("")
    const [skuData, setSkuData] = useState([])
    const [employerApiData, setEmployerApiData] = useState([]);
    const [active, setActive] = useState(false)
    const [rateCardData, setRateCardData] = useState([]);
    const [allRateCards, setAllRateCards] = useState([]);
    const [rateCardValue, setRateCardValue] = useState();
    const [rateCardtext, setRateCardText] = useState();
    const [employerId, setEmployerId] = useState();
    const [employerName, setEmployerName] = useState();
    const [isActive, setIsActive] = useState(true);
    const [effectiveFrom, setEffectiveFrom] = useState();
    const [effectiveTo, setEffectiveTo] = useState();
    const [appId, setAppId] = useState();
    const [aggrementId, setAggrementId] = useState();
    const [agrementName, setAgrimentName] = useState();
    const [sponsorShipPercent, SetSponsorShipPercent] = useState();
    const [employerTableData, setEmployerTableData] = useState([]);
    const [aggrementData, setaggrementData] = useState([]);
    const [doucmentUploadFile, setDocumentuploadFile] = useState([]);
    const [doucmentUploadFileURL, setDocumentuploadFileURL] = useState();
    const [singleRateCard, setSingleRateCard] = useState([]);
    const [trail, setTrail] = useState(0)
    const [editIndex, setEditIndex] = useState(-1)
    const [instructionsBilling, setInstructionsBilling] = useState([]);
    const [changeRatecardId, setChangeRateCardId] = useState();
    const [changeRatecardName, setChangeRateCardName] = useState();
    const [editSingleRateCard, setEditSingleRateCard] = useState([]);
    //=============State Setting Ends=====================//

    //=============Variable section Starts=====================//
    const mainHeading = 'Employer Options';
    const uploadDocumentArray: any = [];
    const [skuSchemaData, setSkuSchemaData] = useState([]);
    //=============Variable section Ends=====================//


    //==============getting Agrement Id From The Employer List Through aggrementId Router Function Starts================//
    const router = useRouter();
    const employerQueryId = router.query.employerId;
    const agreementId = router.query.agreementId;
    const agreementData = async () => {
        const response = await employerSettings.getEmployerByAgrementId(agreementId)
        console.log(response?.data?.agreement, `employerSettings1111`)
        for (var i = 0; i < response?.data?.agreement[i]?.skus.length; i++) {
            console.log(response?.data?.agreement[i]?.agreementId, "response?.data?.aggrementName");
            setAgrimentName(response?.data?.agreement[i]?.agreementName)
            setEffectiveTo(response?.data?.agreement[i]?.effectiveTo)
            setEffectiveFrom(response?.data?.agreement[i]?.effectiveFrom)
            setSingleRateCard(response?.data?.agreement[i]?.skus)
            setSkuSchemaData(response?.data?.agreement[i]?.skus)
            setAggrementId(response?.data?.agreement[i]?.agreementId);
            setEmployerId(response?.data?.agreement[i]?.employerInfo?.employerId)
            setEmployerName(response?.data?.agreement[i]?.employerInfo?.employerName)
            setInstructions(response?.data?.agreement[i]?.instructionsForBilling)
            setActive(response?.data?.agreement[i]?.supportingDocumentsRequired)
            const rateCardSchema = {
                checked: false,
                effectiveFrom: response?.data?.agreement?.[i]?.effectiveFrom,
                effectiveTo: response?.data?.agreement?.[i]?.effectiveTo,
                itemInfo: {
                    skuId: response?.data?.agreement[i]?.skus[i]?.packageId,
                    skuName: response?.data?.agreement[i]?.skus[i]?.packageName,
                    skuPrice: response?.data?.agreement[i]?.skus[i]?.packageAmount,
                    skuCode: response?.data?.agreement[i]?.skus[i]?.skuCode,
                    inclusions: response?.data?.agreement[i]?.skus[i]?.inclusions,
                    skuType: response?.data?.agreement[i]?.skus[i]?.skuType,
                    skuDescription: response?.data?.agreement[i]?.skus[i]?.skuDescription,
                    skuQuantity: response?.data?.agreement[i]?.skus[i]?.skuQuantity
                    // skuGroup: {
                    //     skuGroupId: response?.data?.agreement[i]?.skus[i]?.skuGroup?.skuGroupId,
                    //     skuGroupName: response?.data?.agreement[i]?.skus[i]?.skuGroup?.skuGroupName
                    // },
                    // skuSubGroup: {
                    //     skuSubGroupId: response?.data?.agreement[i]?.skus[i]?.skuSubGroup?.skuSubGroupId,
                    //     skuSubGroupName: response?.data?.agreement[i]?.skus[i]?.skuSubGroup?.skuSubGroupName,
                    // }
                },
                // rateCardId: response?.data?.agreement[i]?.rateCardId,
                // rateCardName: response?.data?.agreement[i]?.rateCardName,
            }
            console.log(rateCardSchema, `rateCardSchemarateCardSchema`)

            // testArray.push(rateCardSchema);
        }
    }
    console.log(employerId, `employerId`)
    let isFlag: boolean = router.query.flagStatus;
    //==============getting Agrement Id From The Employer List Through aggrementId Router Function Ends================//
//console.log(active,`employerIdemployerId`)

    //=============Logged in User for AppUser id (appID) section  Starts=====================//
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    //=============Logged in User for AppUser id (appID) section  Ends=====================//

    const handleChangeFiles = (event: any) => {
        setDocumentuploadFile(event.target.files[0]);
    }

    const imageUploadBloghandler = async () => {
        const formData = new FormData();
        formData.append("file", doucmentUploadFile);
        const photoid = nanoid();
        const data = {
            photoid: photoid,
            thumbnailWidth: 65,
            thumbnailHeight: 65,
            file: formData,
        };
        const uploadResult = await blobService.uploadBlob(data);
        const result = JSON.parse(JSON.stringify(uploadResult));
        const imageData = result?.data?.data?.blobUrl;
        setDocumentuploadFileURL(imageData);
        // onAgrementSubmitHandler(imageData)
    }

    //=============Document Upload Function  Ends=====================//


    //====================== Date Format Handlers Fucntion Starts ==================//
    const effectiveFromDateCovertHandler = (e) => {
        e.preventDefault();
        const dateStr = effectiveFrom;
        const date = new Date(dateStr);
        console.log(typeof date.toString(), "date")
        const timeStamp = date.getTime();
        console.log(typeof timeStamp.toString(), "Stamp")
        const unixFormate = Math.floor(date.getTime() / 1000);
        console.log(typeof unixFormate.toString(), "UNI")
    }

    const effectiveToDateCovertHandler = (e) => {
        e.preventDefault();
        const dateStr = effectiveTo;
        const date = new Date(dateStr);
        console.log(typeof date.toString(), "date")
        const timeStamp = date.getTime();
        console.log(typeof timeStamp.toString(), "Stamp");
        const unixFormate = Math.floor(date.getTime() / 1000);
        console.log(typeof unixFormate.toString(), "UNI")
    }
    //====================== Date Format Handlers Fucntion ends ==================//



    //=============getEmployerByAgrementId Function  Starts=====================//

    const getEmployerByEmployerId = async (employerQueryId) => {
        const employerDataByAgrementId = await conetnt.getEmployerByEmployerId(employerQueryId).then((res: any) => {
            uploadDocumentArray.push(doucmentUploadFileURL);
            let skuLoopArray: any = [];
            if (res?.data?.agreement.length > 0) {
                res?.data?.agreement.map((context, idx) => {
                    skuLoopArray = [];
                    for (let lop = 0; lop < context?.skus?.length; lop++) {
                        let skuSchema =
                        {
                            "skuId": context?.skus?.[lop]?.skuId,
                            "skuName": context?.skus?.[lop]?.skuName,
                            "clientId": context?.skus?.[lop]?.clientId,
                            "skuCode": context?.skus?.[lop]?.skuCode,
                            "skuDescription": context?.skus?.[lop]?.skuDescription,
                            "inclusions": context?.skus?.[lop]?.inclusions,
                            "skuGroup": {
                                "skuGroupId": context?.skus?.[lop]?.skuGroup?.skuGroupId,
                                "skuGroupName": context?.skus?.[lop]?.skuGroup?.skuGroupName
                            },
                            "skuSubGroup": {
                                "skuSubGroupId": context?.skus?.[lop]?.skuSubGroup?.skuSubGroupId,
                                "skuSubGroupName": context?.skus?.[lop]?.skuSubGroup?.skuSubGroupName
                            },
                            "skuType": context?.skus?.[lop]?.skuType,
                            "skuPrice": context?.skus?.[lop]?.skuPrice,
                            "isActive": context?.skus?.[lop]?.isActive
                        }
                        skuLoopArray.push(skuSchema);

                    }
                    const agreementtableData: any = {
                        agreementName: context?.agreementName,
                        effectiveFrom: context?.effectiveFrom,
                        effectiveTo: context?.effectiveTo,
                        instructionsForBilling: context?.instructionsForBilling,
                        rateCardInfo: {
                            rateCardId: context?.rateCardInfo?.rateCardId,//rateCardValue,
                            rateCardName: context?.rateCardInfo?.rateCardName,
                        },
                        skus: skuLoopArray,
                        employerInfo: {
                            employerId: context?.employerInfo?.employerId,
                            employerName: context?.employerInfo?.employerName
                        },
                        aggrementId: context?.agreementId,
                        sponsorshipPercent: context?.sponsorshipPercent,
                        documents: context?.documents,
                        isActive: context?.isActive,
                        instructionsForBilling: context?.instructionsForBilling
                    }
                    aggrementData.push(agreementtableData);
                    setaggrementData([...aggrementData]);
                })

                setAgrimentName(res?.data?.agreement?.agreementName);
                setRateCardValue(res?.data?.agreement?.rateCardInfo?.rateCardId);
                setRateCardText(res?.data?.agreement?.rateCardInfo?.rateCardName);
                SetSponsorShipPercent(res?.data?.agreement?.sponsorShipPercent);
                setEffectiveFrom(res?.data?.agreement?.effectiveFrom);
                setEffectiveTo(res?.data?.agreement?.effectiveTo);
                setActive(res?.data?.agreement?.supportingDocumentsRequired)
                // setEmployerId(res?.data?.agreement?.employerInfo?.employerId);
                // setEmployerName(res?.data?.agreement?.employerInfo?.employerName);
                // setIsActive(res?.data?.agreement?.isActive);
                // setAggrementId(res?.data?.agreement?.agreementId);
                setDocumentuploadFileURL(doucmentUploadFileURL);
            }

        });
    }
    //=============getEmployerByAgrementId Function  Starts=====================//


    //=============== get All Rate Cards Call From Conetent Service Fro Conent Ends ===============//
    const getSingleRateCardByFilter = async (context) => {
        console.log(context, `contextgetSingleRateCardByFilter`)
        let agreementId = context?.aggrementId
        let testArray: any = []
        const singleRateCardData = await conetnt.getEmployerByAgrementId(agreementId).then((response: any) => {



            for (var i = 0; i < response?.data?.agreement[i]?.skus.length; i++) {
                console.log(response?.data?.agreement[i]?.agreementId, "response?.data?.aggrementName");
                setAgrimentName(response?.data?.agreement[i]?.agreementName)
                setEffectiveTo(response?.data?.agreement[i]?.effectiveTo)
                setEffectiveFrom(response?.data?.agreement[i]?.effectiveFrom)
                setSingleRateCard(response?.data?.agreement[i]?.skus)
                setSkuSchemaData(response?.data?.agreement[i]?.skus)
                setAggrementId(response?.data?.agreement[i]?.agreementId);
                setActive(response?.data?.agreement[i]?.supportingDocumentsRequired)
                const rateCardSchema = {
                    checked: false,
                    effectiveFrom: response?.data?.agreement?.[i]?.effectiveFrom,
                    effectiveTo: response?.data?.agreement?.[i]?.effectiveTo,
                    itemInfo: {
                        skuId: response?.data?.agreement[i]?.skus[i]?.packageId,
                        skuName: response?.data?.agreement[i]?.skus[i]?.packageName,
                        skuPrice: response?.data?.agreement[i]?.skus[i]?.packageAmount,
                        skuCode: response?.data?.agreement[i]?.skus[i]?.skuCode,
                        inclusions: response?.data?.agreement[i]?.skus[i]?.inclusions,
                        skuType: response?.data?.agreement[i]?.skus[i]?.skuType,
                        skuDescription: response?.data?.agreement[i]?.skus[i]?.skuDescription,
                        skuQuantity: response?.data?.agreement[i]?.skus[i]?.skuQuantity
                        // skuGroup: {
                        //     skuGroupId: response?.data?.agreement[i]?.skus[i]?.skuGroup?.skuGroupId,
                        //     skuGroupName: response?.data?.agreement[i]?.skus[i]?.skuGroup?.skuGroupName
                        // },
                        // skuSubGroup: {
                        //     skuSubGroupId: response?.data?.agreement[i]?.skus[i]?.skuSubGroup?.skuSubGroupId,
                        //     skuSubGroupName: response?.data?.agreement[i]?.skus[i]?.skuSubGroup?.skuSubGroupName,
                        // }
                    },
                    // rateCardId: response?.data?.agreement[i]?.rateCardId,
                    // rateCardName: response?.data?.agreement[i]?.rateCardName,
                }
                console.log(rateCardSchema, `rateCardSchemarateCardSchema`)

                testArray.push(rateCardSchema);
            }

            //setChangeRateCardId(rateCardId);
            //setChangeRateCardName(response?.data?.rateCard?.[0]?.rateCardName);
        })

        for (let lop = 0; lop < context?.skus.length; lop++) {
            for (let i = 0; i < testArray.length; i++) {
                if (context?.skus?.[lop]?.skuId === testArray?.[i]?.itemInfo?.skuId) {
                    testArray[i].checked = true;
                }
            }
        }
        //   setSingleRateCard(testArray);
    }
    console.log(aggrementId, "response?.data?.aggrementName1");

    //=============Calling Employers Form The IAM service Function  Starts=====================//
    const gettingemployerData = async () => {
        const employerApidData = await iamService.getEmployers().then((res) => {
            if (res.status === 200 && res.statusText === "OK") {
                setEmployerApiData(res?.data?.employers);
            }
        })
    }
    //=============Calling Employers Form The IAM service Function  Ends=====================//



    //=============Aggrement Check Book Function adn updated schema  Starts=====================//

    const aggrementListCheckBoxHandler = (e, context, idx) => {
        console.log(context, `context`)
        setSkuData([]);
        //singleRateCard[idx].checked = e.target.checked;
        if (context) {
            //alert("hi")
            for (let i = 0; i < singleRateCard?.length; i++) {
                if (singleRateCard[i].packageId === context?.packageId) {
                    alert("item Exists");
                    return;
                }
            }
            setChangeRateCardName(context?.rateCardName);


            skuSchemaData.push(context);
            setSkuSchemaData([...skuSchemaData]);


        }

        console.log(skuSchemaData, `singleRateCardsingleRateCard`)
        setSingleRateCard([...skuSchemaData]);
        return singleRateCard;
    }
    //=============Aggrement Check Book Function adn updated schema  Ends=====================//


    //=============Employer Options Data {getting reusable Function from ReusableFunctions Component } Starts=====================//
    const onChangeEmployerNameHandler = async (event: any) => {
        const employerOptions = optionHandler(event);
        setEmployerId(employerOptions[1])
        setEmployerName(employerOptions[0]);
        testRateCardsFromEmployer(event.target.value);
        getEmployerByEmployerId(employerOptions[1]);

    }
    console.log(employerId, employerName, `1123333`)
    //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Ends=====================//



    //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Starts=====================//
    const onChangeRateCardDataHandler = async (event: any) => {
        const rateCardOptions = optionHandler(event);
        setRateCardValue(rateCardOptions[1]);
        setRateCardText(rateCardOptions[0]);
        getSingleRateCardByFilter(rateCardOptions[1]);

    }
    //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Ends=====================//



    //=============RateCard Data From Eployer ID Function  Starts=====================//

    const testRateCardsFromEmployer = async (e: any) => {
        const rateCardsFormEmployer = await employerSettings.getEmployerSettings(e).then((response: any) => {
            setRateCardData(response?.data?.agreement);
        })
    }
    //=============RateCard Data From Eployer ID Function  Ends=====================//


    //=============== get All Rate Cards Call From Conetent Service Fro Conent Starts ===============//
    const getAllRateCardsData = async () => {
        const rateCardList = await contentService.getRateCard().then((response: any) => {
            setAllRateCards(response?.data?.rateCards);
        })
        return rateCardList;
    }
    //=============== get All Rate Cards Call From Conetent Service Fro Conent Ends ===============//


    //=============isActive Check box Functions Starts=====================//
    const isActiveHandler = async (event: any) => {
        setIsActive(event.target.checked);
    }
    //=============isActive Check box Functions Ends=====================//



    //=============Create Employer Functions Starts=====================//
    const createEmployerHandler = async () => {
        console.log(aggrementData, `aggrementData`)
        const aggrementSchema = {
            "agreementId": aggrementId,
            "clientId": appId,
            "agreementName": agrementName,

            "effectiveFrom": effectiveFrom,
            "effectiveTo": effectiveTo,
            "skus": singleRateCard,
            "employerInfo": {
                "employerId": employerId,
                "employerName": employerName
            },
            "instructionsForBilling": instructions,
            "supportingDocumentsRequired":active,

            "isActive": isActive,
            "documents": [
                {
                    "name": "Doc",
                    "url": doucmentUploadFileURL
                }
            ]
        }
        console.log(aggrementSchema, aggrementSchema.agreementId, `aggrementSchema`)
        if (!aggrementId) {
            const newEmployer = await conetnt.createEmployer([aggrementSchema]).then((response: any) => {
                if (response.status === 201) {
                    alert('Data Created Successfully...!');
                    router.push('/billing/employerAgreementsList');
                }
            })
        }
        else {

            // console.log(aggrementData[k], aggrementData[k]?.aggrementId,`aggrementData[k], aggrementData[k]?.aggrementId`)
            const updateEmployer = await conetnt.updateEmployerByAgrementId(aggrementSchema, aggrementSchema.agreementId).then((response: any) => {
                alert('Data Updated Successfully...!');
                router.push('/billing/employerAgreementsList');
            })
        }

    }

    //================== Add data In table Handler starts ================//
    const addDataTableHandler = async (imageUrl: any) => {
        let addSkuLoopArray: any = [];
        // for (let lop = 0; lop < singleRateCard.length; lop++) {
        //     if (singleRateCard[lop]) {
        //         let skuSchema =
        //         {
        //             "skuId": singleRateCard[lop]?.itemInfo?.skuId,
        //             "skuName": singleRateCard[lop]?.itemInfo?.skuName,
        //             "skuCode": singleRateCard[lop]?.itemInfo?.skuCode,
        //             "inclusions": singleRateCard[lop]?.itemInfo?.inclusions,
        //             "skuDescription": singleRateCard[lop]?.itemInfo?.skuDescription,
        //             "skuGroup": {
        //                 "skuGroupId": singleRateCard[lop]?.itemInfo?.skuGroup?.skuGroupId,
        //                 "skuGroupName": singleRateCard[lop]?.itemInfo?.skuGroup?.skuGroupName
        //             },
        //             "skuSubGroup": {
        //                 "skuSubGroupId": singleRateCard[lop]?.itemInfo?.skuSubGroup?.skuSubGroupId,
        //                 "skuSubGroupName": singleRateCard[lop]?.itemInfo?.skuSubGroup?.skuSubGroupName
        //             },
        //             "skuType": singleRateCard[lop]?.itemInfo?.skuType,
        //             "skuPrice": singleRateCard[lop]?.itemInfo?.skuPrice,
        //             "isActive": singleRateCard[lop]?.checked
        //         }
        //         console.log(skuSchema,`addSkuLoopArray`)
        //         addSkuLoopArray.push(skuSchema);

        //     }
        // }


        const agreementtableData: any = {
            effectiveFrom: effectiveFrom ? effectiveFrom : aggrementData?.[0]?.effectiveFrom,
            effectiveTo: effectiveTo ? effectiveTo : aggrementData?.[0]?.effectiveTo,
            agreementName: agrementName,
            aggrementId: aggrementId,

            skus: singleRateCard,
            employerInfo: {
                employerId: employerId,
                employerName: employerName
            },
            aggrementId: null,
            // sponsorshipPercent: sponsorShipPercent,
            //  documents: imageUrl,
            isActive: true,
            // instructionsForBilling: instructionsBilling
        }
        console.log(agreementtableData, `agreementtableData`)

        // aggrement data addded here
        aggrementData.push(agreementtableData);
        setaggrementData([...aggrementData]);
    }
    console.log(aggrementData, `agreementtableData`)
    //==================Get Agremets By Employer ID  Function Ends============//
    const [agreementDate$, setAgreementDate$] = useState();

    //==================Table Edit  Function Starts============//
    const tableEditHandler = async (e, context, idx) => {
        console.log(context, `context123`)
        e.preventDefault();
        setTrail(1)
        setEditIndex(idx);
        setAgrimentName(context?.agreementName);;
        setRateCardText(context?.rateCardInfo?.rateCardName);
        setRateCardValue(context?.rateCardInfo?.rateCardId);
        SetSponsorShipPercent(context?.sponsorshipPercent);
        setEffectiveFrom(context?.effectiveFrom);
        setEffectiveTo(context?.effectiveTo);
        setInstructionsBilling(context?.instructionsForBilling);
        getSingleRateCardByFilter(context?.rateCardInfo?.rateCardId, context);
        for (let j = 0; j < context?.skus.length; j++) {

            const rateCardSchema = {
                checked: context?.isActive,
                effectiveFrom: context?.effectiveFrom,
                effectiveTo: context?.effectiveTo,
                itemInfo: {
                    skuId: context?.skus[j]?.skuId,
                    skuName: context?.skus[j]?.skuName,
                    skuPrice: context?.skus[j]?.skuPrice,
                    skuCode: context?.skus[j]?.skuCode,
                    skuGroup: {
                        skuGroupId: context?.skus[j]?.skuGroup?.skuGroupId,
                        skuGroupName: context?.skus[j]?.skuGroup?.gskuGroupNameroupName
                    },
                    skuSubGroup: {
                        subGroupId: context?.skus[j]?.skuSubGroup?.skuSubGroupId,
                        subGroupName: context?.skus[j]?.skuSubGroup?.skuSubGroupName,
                    }
                },
                rateCardId: context?.rateCardInfo?.rateCardId,
                rateCardName: context?.rateCardInfo?.rateCardName,
            }

            editSingleRateCard.push(rateCardSchema);

        }

        setEditSingleRateCard([...editSingleRateCard]);

    }

//     const activehandler = (e:any) => {
//         console.log(e.target.checked)
// setIsActive(e.target.checked)
//     }
    //==================Table Edit  Function Ends============//

    //==================Add Data in table Handler Function Ends============//
    const onAgrementSubmitHandler = async (imageData: any) => {
        console.log(agreementtableData, aggrementData, `singleRtecrds`)
        addDataTableHandler(imageData)
        // console.log(aggrementData,`aggrementData`)
        // if (editIndex >= 0) {
        //     aggrementData[editIndex].sponsorshipPercent = sponsorShipPercent;
        //     aggrementData[editIndex].rateCardInfo.rateCardName = rateCardtext;
        //     aggrementData[editIndex].agreementName = agrementName;
        //     aggrementData[editIndex].instructionsForBilling = instructionsBilling;

        //     for (let k = 0; k < singleRateCard.length; k++) {
        //         if (singleRateCard[k].rateCardId === aggrementData[editIndex].rateCardInfo.rateCardId && singleRateCard[k]?.checked === true) {
        //             const agreevalidate = aggrementData[editIndex].skus.map((skus) => skus.skuId === singleRateCard[k]?.itemInfo?.skuId)
        //             if (agreevalidate === true) {
        //                 for (let j = 0; j < aggrementData[editIndex].skus.length; j++) {
        //                     if (aggrementData[editIndex].skus[j].skuId === singleRateCard[k]?.itemInfo?.skuId) {
        //                         aggrementData[editIndex].skus[j].skuId = singleRateCard[k].itemInfo?.skuId,
        //                             aggrementData[editIndex].skus[j].skuName = singleRateCard[k].itemInfo?.skuName,
        //                             aggrementData[editIndex].skus[j].skuCode = singleRateCard[k].itemInfo?.skuCode,
        //                             aggrementData[editIndex].skus[j].skuDescription = singleRateCard[k].itemInfo?.skuDescription,
        //                             aggrementData[editIndex].skus[j].skuPrice = singleRateCard[k].itemInfo?.skuPrice,
        //                             aggrementData[editIndex].skus[j].skuGroup = { "skuGroup": singleRateCard[k]?.itemInfo?.skuGroup?.skuGroupId, "skuGroup": singleRateCard[k]?.itemInfo?.skuGroup?.skuGroupName },
        //                             aggrementData[editIndex].skus[j].skuSubGroup = { "skuSubGroup": singleRateCard[k]?.itemInfo?.skuSubGroup?.skuSubGroupId, "skuSubGroup": singleRateCard[k]?.itemInfo?.skuSubGroup?.skuSubGroupName },
        //                             aggrementData[editIndex].skus[j].skuType = singleRateCard[k]?.skuType;
        //                         aggrementData[editIndex].skus[j].isActive = singleRateCard[k]?.checked;
        //                     }
        //                 }
        //             }
        //             else {
        //                 // to avoid duplicates
        //                 let aggrementDataValidate = false;
        //                 for (let l = 0; l < aggrementData[editIndex].skus.length; l++) {
        //                     if (aggrementData[editIndex].skus[l].skuId === singleRateCard[k].itemInfo?.skuId) {
        //                         aggrementDataValidate = true;
        //                     }
        //                 }
        //                 if (aggrementDataValidate === false) {
        //                     let skuschema = {
        //                         "skuId": singleRateCard[k].itemInfo?.skuId,
        //                         "skuName": singleRateCard[k].itemInfo?.skuName,
        //                         "skuCode": singleRateCard[k].itemInfo?.skuCode,
        //                         "skuDescription": singleRateCard[k]?.itemInfo?.skuDescription,
        //                         "inclusions": singleRateCard[k]?.itemInfo?.inclusions,
        //                         "skuType": singleRateCard[k]?.itemInfo?.skuType,
        //                         "skuPrice": singleRateCard[k].itemInfo?.skuPrice,
        //                         "skuGroup": { "skuGroup": singleRateCard[k]?.itemInfo?.skuGroup?.skuGroupId, "skuGroup": singleRateCard[k]?.itemInfo?.skuGroup?.skuGroupName },
        //                         "skuSubGroup": { "skuSubGroup": singleRateCard[k]?.itemInfo?.skuSubGroup?.skuSubGroupId, "skuSubGroup": singleRateCard[k]?.itemInfo?.skuSubGroup?.skuSubGroupName },
        //                         "isActive": singleRateCard[k]?.checked
        //                     }
        //                     aggrementData[editIndex].skus.push(skuschema);
        //                 }
        //             }
        //         }
        //         else {

        //             for (let l = 0; l < aggrementData[editIndex].skus.length; l++) {
        //                 if (aggrementData[editIndex].skus[l].skuId === singleRateCard[k].itemInfo?.skuId) {
        //                     aggrementData[editIndex].skus.splice(l, 1);
        //                 }

        //             }
        //         }
        //     }
        //     console.log(aggrementData,`aggrementData` )

        //     alert("Agreement Updated Success.!");

        // }
        // else {
        //     addDataTableHandler(imageData);
        // }
        //  setaggrementData([...aggrementData]);

    }


    //==================Get Agremets By Employer ID  Function Starts============//

    //==================Table Item Delete Handler Function Starts============//
    const tableDeleteHandler = async (context, idx) => {
        const deleteTableData = await conetnt.deleteEmployerByAgrementId(context?.aggrementId).then((res: any) => {
            alert("Item Deleted Successful...!")
            const splicedArray = aggrementData.splice(idx, 1);
            setEmployerTableData([...employerTableData])
        })
    }
    //==================Table Item Delete Handler Function Starts============//
    useEffect(() => {
        // skus()

        getAllRateCardsData();
        gettingemployerData();
        setAppId(loggedInUser?.appId);
        setSingleRateCard([])

        if (agreementId) {
            agreementData()
                ;
        }
    }, [agreementId])




    const searchItem = (e) => {
        const getSkuDataByText = async () => {
            if (e.target.value) {
                const data = await employerSettings.getPackageByText(e.target.value)
                console.log(data?.data?.Packages, "sku data on search");
                setSkuData(data?.data?.Packages);
            } else {
                setSkuData([]);
            }
        };
        getSkuDataByText();
        // setSkuData();
    };


    const deleteHandler = (item: any) => {

        const dt = singleRateCard;
        const fltr = dt.filter((e) => e?.packageId !== item?.packageId);
        console.log(item, "filtered items");
        setSingleRateCard(fltr)

    };

    return (
        <Fragment>
            <form id="EmployerSettings" name="testForm">
                {/* <button onClick={(e) => testValid(e)}>Test Valid </button> */}
                <div className='grid grid-cols-1  '>
                    <div className='flex flex-col rounded-lg overflow-hidden mx-5  bg-white  p-10'>
                        <h3 className="text-2xl leading-6 pb-3 font-medium text-gray-600 ">{mainHeading}</h3>
                        <div className='grid grid-cols-3 rounded-lg overflow-hidden  bg-white  pb-6 pt-10'>
                            <div className='flex'>
                                <div className="flex justify-start align-middle">
                                    <label htmlFor="empName" className="block self-center text-sm font-medium text-gray-700">
                                        Employer Name :
                                    </label>
                                </div>
                                <div>
                                    <select
                                        id="empName"
                                        onChange={(e: any) => onChangeEmployerNameHandler(e)}
                                        value={employerId ? employerId : employerId}
                                        defaultValue={employerId ? employerId : aggrementData?.[0]?.employerInfo?.employerId}
                                        name="employerName"
                                        placeholder='Employer Name'
                                        className={isFlag ? "pointer-events-none shadow-sm  focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-60 sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-60 sm:text-sm border-gray-300 rounded-md"} >
                                        <option value=" ">Select One </option>
                                        {employerApiData && employerApiData.map((context: any, idx: any) => (

                                            <option key={idx} value={context?.employerId} >{context?.employerName} </option>
                                        ))}
                                    </select>
                                </div>
                            </div>


                        </div>
                    </div>
                </div>

                {/*==============Test Design Agreement  Starts=============== */}
                <div className='rounded-lg align-middle  overflow-hidden m-5 my-5 bg-white  p-10'>
                    <h3 className="text-2xl leading-6 pb-3 font-medium text-gray-600 ">Agreements</h3>
                    <div className='grid grid-cols-3 gap-16 rounded-lg align-middle  overflow-hidden  my-5 bg-white'>
                        <div className="flex justify-start align-middle">
                            <div>
                                <div>
                                    <label htmlFor="agreementName" className='block text-sm font-medium self-center text-gray-700 my-3'>Agreement Name : </label>
                                </div>
                                <input
                                    type="text"
                                    name="aggrementName"
                                    id="aggrementName"
                                    defaultValue={agrementName}
                                    value={agrementName}
                                    onChange={(e: any) => setAgrimentName(e.target.value)}
                                    className={`${isFlag ? "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md pointer-events-none" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}`}
                                    placeholder="Agrement Name"
                                />
                            </div>
                        </div>
                        <div className="flex justify-start align-middle">
                            <div>
                                <div>
                                    <label htmlFor="empId" className='block text-sm font-medium self-center text-gray-700 my-3'>
                                        Effective From :
                                    </label>
                                </div>
                                <input
                                    type="date"
                                    name="effectiveDateFrom"
                                    id="effectiveDateFrom"
                                    defaultValue={effectiveFrom}
                                    onChange={(e: any) => setEffectiveFrom(e.target.value)}
                                    className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}
                                />
                            </div>
                        </div>
                        <div className="flex justify-start align-middle">
                            <div>
                                <div >
                                    <label htmlFor="empName" className='block text-sm font-medium self-center text-gray-700 my-3'>
                                        Effective To :
                                    </label>
                                </div>
                                <input
                                    type="date"
                                    name="effectiveDateTo"
                                    id="effectiveDateTo"
                                    defaultValue={effectiveTo}
                                    value={effectiveTo}
                                    onChange={(e: any) => setEffectiveTo(e.target.value)}
                                    className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}
                                />
                            </div>
                        </div>
                        <div className=' my-4'>
                            <div>
                                <div>
                                    <label htmlFor="percentage" className='block text-sm font-medium self-center text-gray-700 my-3'>Instructions for Billing : </label>
                                </div>
                                <div>
                                    <textarea
                                        defaultValue={instructions}
                                        onChange={(e) => setInstructions(e.target.value)}
                                        id="instructionsForBilling"
                                        placeholder="Instructions For Billing"
                                        className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"

                                    ></textarea>
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    type="checkbox"
                                    defaultChecked={active == true ? "checked" : ""}
                                     value={active == true ? "checked" : ""}
                                    onChange={(e) => setActive(e.target.checked)}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                />
                                <label
                                    htmlFor="remember-me"
                                    className="ml-2 block text-sm text-gray-900"
                                >
                                    Suporting Documents Required
                                </label>
                            </div>
                        </div>
                        {/* <div className='flex justify-start align-middle'>
                            <input type="file" className='self-center' disabled={isFlag} onChange={(e) => handleChangeFiles(e)} />

                        </div> */}
                    </div>
                </div>
                {/*==============Test Design Agreement  Ends=============== */}

                <div className='h-auto overscroll-contain'>
                    <div className='flex justify-start align-middle e'>  <label className='block ml-10 mb-5 self-center text-sm font-medium text-gray-700 uppercase'><span>search for Item/Package</span></label></div>
                    <input
                        type="search"
                        className="form-control ml-10 shadow-lg  relative flex-auto mb-2 min-w-0 block px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                        placeholder="Search Item/Package"
                        aria-label="Search"
                        aria-describedby="button-addon2"
                        //   disabled={isViewMode}
                        onChange={(e) => searchItem(e)}
                    />

                    <ul role="list overscroll-contain">
                        <div className="inline-block overscroll-contain min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <table className="min-w-full overscroll-contain divide-y divide-gray-300">
                                <tbody className="divide-y overscroll-contain divide-gray-200 bg-white">
                                    {skuData
                                        ? skuData.map((skus: any, idx: any) => {
                                            return (
                                                <li
                                                    key={skus?.skuId}
                                                    onClick={(e) => {
                                                        aggrementListCheckBoxHandler(e, skus, idx)
                                                        //  addItemBySearch(skus);
                                                    }}
                                                    className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200 hover:bg-slate-300 active:bg-slate-300 focus:outline-none focus:ring focus:ring-slate-700"
                                                >
                                                    <tr className="">
                                                        <td className="px-6 py-4 w-32 whitespace-nowrap text-sm text-gray-500">
                                                            <p>{skus?.packageName}</p>
                                                        </td>
                                                    </tr>
                                                </li>
                                            );
                                        })
                                        : null}
                                </tbody>
                            </table>
                        </div>
                    </ul>

                </div>
                {/****************** rate Card Items In Single Rate Card Table Starts ************************* */}
                <div className="px-4 sm:px-6 lg:px-8">
                    <div className="sm:flex sm:items-center">
                        <h3 className="text-2xl leading-6 pb-3 font-medium mx-3 text-gray-600 ">Rate Card Items</h3>
                    </div>
                    <div className="mt-8 flex flex-col">
                        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                            <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                    <table className="min-w-full divide-y divide-gray-300">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                    S.NO
                                                </th>
                                                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                    Package Name
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Package Price
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Package sponsorPercent
                                                </th>

                                                <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {singleRateCard ? singleRateCard.map((context: any, idx: number) => (
                                                <tr key={idx}>
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                        {idx + 1}
                                                    </td>
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                        {context?.packageName}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.packageAmount}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.sponsorshipPercent}</td>

                                                    <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                        <a
                                                            className="focus:outline-none text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-5 py-2.5 mr-2 mb-2 dark:bg-red-600 dark:hover:bg-red-700 dark:focus:ring-red-900" onClick={() => {
                                                                deleteHandler(context);
                                                            }}>delete</a>
                                                    </td>
                                                </tr>
                                            )) : <p className='p-5 mx-5 '>Rate Card Items will be Disply Here..!</p>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {/****************** rate Card Items In Single Rate Card Table Ends ************************* */}


                <div className=' grid grid-cols-2 mx-8 my-5'>
                    <div className="flex mt-4 sm:mt-0 sm:ml-16 sm:flex-none justify-start align-middle">
                        <div className="flex justify-start align-middle">
                            <label htmlFor="empName" className="block text-sm font-medium self-center text-gray-700">
                                isActive :
                            </label>
                            <div className="mt-1 flex">
                                <input
                                    type="checkbox"
                                    name="active"
                                    id="active"
                                    disabled={isFlag}
                                    // defaultChecked={true}
                                    checked={isActive}
                                    onChange={(e: any) => isActiveHandler(e)}
                                    className="p-2 self-center  block sm:text-sm  rounded-md"
                                />
                            </div>
                        </div>
                        <div className='mx-5 self-center'>
                            <button
                                type="button" onClick={createEmployerHandler}
                                className={isFlag ? " pointer-events-none rounded-md border border-transparent  bg-indigo-400 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto" : "inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"}
                            >
                                {agreementId ? "Update" : "Add"}
                            </button>
                        </div>
                    </div>
                </div>

                {/*================Add Agrement Table starts======================= */}
                {aggrementData.length > 0 ? (
                    <div className="px-4 sm:px-6 lg:px-8 my-3">
                        <div className="sm:flex sm:items-center">
                            <div className="sm:flex-auto">
                                <h1 className="text-xl font-semibold text-gray-700 ml-6">Agrement Details</h1>
                            </div>
                        </div>
                        <div className="mt-8 flex flex-col">
                            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                                <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                        <table className="min-w-full divide-y divide-gray-100" >
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        S.No
                                                    </th>
                                                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                        Agrement Name
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        RateCard Name
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        SponsorShipPercent
                                                    </th>
                                                    {/* <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Documents
                                                </th> */}

                                                    <th scope="col" colSpan={2} className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200 bg-white">
                                                {aggrementData.map((context: any, idx: any) => (
                                                    <tr key={idx}>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{idx + 1}</td>
                                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                            {context?.agreementName}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveFrom}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.effectiveTo}</td>
                                                        {/* <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        Test
                                                    </td> */}
                                                        <td className="relative whitespace-nowrap  py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6" disabled={isFlag}>

                                                            <div className='flex justify-center'>
                                                                <a href="#" className={isFlag ? "pointer-events-none text-indigo-400 hover:text-indigo-900 mx-2" : "text-indigo-600 hover:text-indigo-900  mx-2"} onClick={() => tableDeleteHandler(context, idx)}>
                                                                    Delete
                                                                </a>
                                                                <a href="#" className={isFlag ? "pointer-events-none text-indigo-400 hover:text-indigo-900 mx-2" : "text-indigo-600 hover:text-indigo-900 mx-2"} onClick={(e) => getSingleRateCardByFilter(context)}>
                                                                    Edit
                                                                </a>
                                                            </div>

                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
                {/*==============Add Agrement table Ends=============== */}
                {aggrementData.length > 0 ?
                    <div className='flex justify-end p-5 '>
                        <button onClick={createEmployerHandler} type="button" className={isFlag ? "pointer-events-none text-white w-40 bg-blue-400 hover:bg-blue-400 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 mr-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800" : "text-white w-40 bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 mr-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800"} >Submit</button>
                    </div>
                    : null}
            </form>
        </Fragment>
    )
}

export default EmployerSettings;


