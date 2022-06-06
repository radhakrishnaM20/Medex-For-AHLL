//@ts-nocheck
import { Fragment, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import itemMaster from "../../services/content.service";
import { optionHandler } from './ReUsableFunctions';
import conetnt from '../../services/employer.service';
import { useAppSelector } from "../../redux/hooks";
import { useRouter } from 'next/router';
import iamService from '../../services/iam.service';
import blobService from '../../services/blob.service';
import { nanoid } from 'nanoid';
import employerSettings from '../../services/employer.service';
import contentService from "../../services/content.service";

const EmployerSettings = () => {

    //=============Variable section Starts=====================//
    const mainHeading = 'Employer Options';
    let settingDataInTable: any = [];
    const createingNewEmployer: any = [];
    const uploadDocumentArray: any = [];
    // let skuSchemaData: any = [];
    const [skuSchemaData, setSkuSchemaData] = useState([]);
    //=============Variable section Ends=====================//


    //==============getting Agrement Id From The Employer List Through agrementId Router Function Starts================//
    const router = useRouter();
    const employerQueryId = router.query.employerId;
    let isFlag: boolean = router.query.flagStatus;
    //==============getting Agrement Id From The Employer List Through agrementId Router Function Ends================//


    //=============Logged in User for AppUser id (appID) section  Starts=====================//
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    //=============Logged in User for AppUser id (appID) section  Ends=====================//



    //=============State Setting Starts=====================//
    const [employerApiData, setEmployerApiData] = useState([]);
    const [alterFlag, setAlterFlag] = useState(false);
    const [rateCardData, setRateCardData] = useState([]);
    const [allRateCards, setAllRateCards] = useState([]);
    const [rateCardValue, setRateCardValue] = useState();
    const [rateCardtext, setRateCardText] = useState();
    const [employerId, setEmployerId] = useState();
    const [employerName, setEmployerName] = useState();
    const [isActive, setIsActive] = useState(false);
    const [effectiveFrom, setEffectiveFrom] = useState();
    const [effectiveTo, setEffectiveTo] = useState();
    const [appId, setAppId] = useState();
    const [agrementId, setAgrimentId] = useState();
    const [agrementName, setAgrimentName] = useState();
    const [sponsorShipPercent, SetSponsorShipPercent] = useState();
    const [employerTableData, setEmployerTableData] = useState([]);
    const [aggrementData, setaggrementData] = useState([]);
    const [doucmentUploadFile, setDocumentuploadFile] = useState([]);
    const [doucmentUploadFileURL, setDocumentuploadFileURL] = useState();
    const [singleRateCard, setSingleRateCard] = useState([]);
    const [trail, setTrail] = useState(0)
    const [editIndex, setEditIndex] = useState(-1)
    const [cardItemsArray, setCardItemArray] = useState([]);
    const [instructionsBilling, setInstructionsBilling] = useState([]);
    const [changeRatecardId, setChangeRateCardId] = useState();
    const [changeRatecardName, setChangeRateCardName] = useState();

    //=============State Setting Ends=====================//

    const handleChangeFiles = (event: any) => {
        setDocumentuploadFile(event.target.files[0]);
        console.log(event.target.files[0], "Image File");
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
        console.log(imageData, "Image Data URL")
        setDocumentuploadFileURL(imageData);
        console.log(imageData, "image Data ");
        onAgrementSubmitHandler(imageData)
    }

    //=============Document Upload Function  Ends=====================//


    //=============getEmployerByAgrementId Function  Starts=====================//

    const getEmployerByAgrementId = async () => {
        const employerDataByAgrementId = await conetnt.getEmployerByEmployerId(employerQueryId).then((res: any) => {
            console.log(res, "Checking Employe Id in Aggrement....");
            uploadDocumentArray.push(doucmentUploadFileURL);
            setaggrementData(res?.data?.agreement);
            setAgrimentName(res?.data?.agreement?.agreementName);
            setRateCardValue(res?.data?.agreement?.rateCardInfo?.rateCardId);
            setRateCardText(res?.data?.agreement?.rateCardInfo?.rateCardName);
            SetSponsorShipPercent(res?.data?.agreement?.sponsorShipPercent);
            setEffectiveFrom(res?.data?.agreement?.effectiveFrom);
            setEffectiveTo(res?.data?.agreement?.effectiveTo);
            setEmployerId(res?.data?.agreement?.employerInfo?.employerId);
            setEmployerName(res?.data?.agreement?.employerInfo?.employerName);
            setIsActive(res?.data?.agreement?.isActive);
            setAgrimentId(res?.data?.agreement?.agreementId);
            setDocumentuploadFileURL(doucmentUploadFileURL);
        });

    }
    //=============getEmployerByAgrementId Function  Starts=====================//
    console.log(aggrementData, "Agreement Data in Global")

    //=============Calling Employers Form The IAM service Function  Starts=====================//
    const gettingemployerData = async () => {
        const employerApidData = await iamService.getEmployers().then((res) => {
            if (res.status === 200 && res.statusText === "OK") {
                setEmployerApiData(res?.data?.employers);
                console.log(res, "Response For Employer Data ")
            }
        })
    }
    //=============Calling Employers Form The IAM service Function  Ends=====================//



    //=============Alternate Card  Starts=====================//
    const showAlterCardHandler = (event: any) => {
        event.preventDefault();
        setAlterFlag(!alterFlag);
    }
    //=============Alternate Card  Ends=====================//


    //=============RateCard Api Data  Starts=====================//
    const getRateCardData = async () => {
        const apiData = await itemMaster.getRateCard();
        setRateCardData(apiData?.data?.rateCard);
    };
    //=============RateCard Api Data  Ends=====================//



    //=============Aggrement Check Book Function adn updated schema  Starts=====================//
    const [chechBoxStatus, setCheckBoxStatus] = useState(false);

    const aggrementListCheckBoxHandler = (e, context, idx) => {
        // singleRateCard[idx].checked = e.target.checked;
        console.log(context,`1111`)
        console.log(e.target.checked, idx ,"unchecked item value");
        
        // setSingleRateCard(singleRateCard);
        if (e.target.checked) {
            console.log(context, "CheckBox Handler");
            setChangeRateCardName(context?.rateCardName);

            let skuSchema =
            {
                "skuId": context?.item?.itemId,
                "skuName": context?.item?.itemName,
                "skuCode": "",
                "skuDescription": instructionsBilling,
                "skuGroup": {
                    "skuGroupId": context?.item?.serviceGroup?.serviceGroupId,
                    "skuGroupName": context?.item?.serviceGroup?.serviceGroupName
                },
                "skuSubGroup": {
                    "skuSubGroupId": context?.item?.serviceSubGroup?.serviceSubGroupId,
                    "skuSubGroupName": context?.item?.serviceSubGroup?.serviceSubGroupName
                },
                "skuType": "",
                "skuPrice": context?.item?.itemPrice,
                "isActive": e.target.checked
            }

            skuSchemaData.push(skuSchema);
            setSkuSchemaData(skuSchemaData);
            console.log(skuSchema, "SKU Schema ")
        }

        else {
            //skuSchemaData.pop(context?.item?.itemId);
            
        }
    }

    const mainSchema = {
        "clientId": appId,
        "agreementName": agrementName,
        "sponsorshipPercent": sponsorShipPercent,
        "effectiveFrom": effectiveFrom,
        "effectiveTo": effectiveTo,
        "skus": skuSchemaData,
        "employerInfo": {
            "employerId": employerId,
            "employerName": employerName
        },
        "rateCardInfo": {
            "rateCardId": rateCardValue,
            "rateCardName": rateCardtext
        },
        "instructionsForBilling": instructionsBilling,
        "isActive": true,
        "documents": [
            {
                "name": "Doc",
                "url": doucmentUploadFileURL
            }
        ]
    }
    //=============Aggrement Check Book Function adn updated schema  Ends=====================//



    //=============Employer Options Data {getting reusable Function from ReusableFunctions Component } Starts=====================//
    const onChangeEmployerNameHandler = async (event: any) => {
        const employerOptions = optionHandler(event);
        setEmployerId(employerOptions[1])
        setEmployerName(employerOptions[0]);
        console.log(employerOptions[1], employerOptions[0], "Employer handler")
        testRateCardsFromEmployer(event.target.value);
        getAgrementsByEmployerId(employerOptions[1]);

    }
    //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Ends=====================//


    //=============RateCard Data From Eployer ID Function  Starts=====================//

    const testRateCardsFromEmployer = async (e: any) => {
        const rateCardsFormEmployer = await employerSettings.getEmployerSettings(e).then((response: any) => {
            console.log(response?.data?.agreement, "Dataaaa");
            setRateCardData(response?.data?.agreement);
        })
    }
    //=============RateCard Data From Eployer ID Function  Ends=====================//


    //=============Insturactions Billing Function  Starts=====================//

    const insturactionsHandler = (e: any) => {
        setInstructionsBilling(e.target.value);
    }
    //=============Insturactions Billing Function  Ends=====================//

    //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Starts=====================//
    const onChangeRateCardDataHandler = async (event: any) => {
        const rateCardOptions = optionHandler(event);
        setRateCardValue(rateCardOptions[1]);
        setRateCardText(rateCardOptions[0]);
        getSingleRateCardByFilter(rateCardOptions[1]);
        console.log(rateCardOptions[1], rateCardOptions[0], "rate Card Options")
    }
    //=============RateCard Options Data {getting reusable Function from ReusableFunctions Component } Ends=====================//



    //=============== get All Rate Cards Call From Conetent Service Fro Conent Starts ===============//
    const getAllRateCardsData = async () => {
        const rateCardList = await contentService.getRateCard().then((response: any) => {
            setAllRateCards(response?.data?.rateCard);
            console.log(response, "All Rate Cards");
        })
        return rateCardList;
    }
    //=============== get All Rate Cards Call From Conetent Service Fro Conent Ends ===============//
    const [isTrue, setIsTrue] = useState(false)
    const getSingleRateCardByFilter = async (rateCardId, context) => {

        let testArray:any = []
        const singleRateCardData = await contentService.getRateCardByFilter({ rateCardId: rateCardId }).then((response: any) => {
                    
            for (var i = 0; i < response?.data?.rateCard?.length; i++) {
                const rateCardSchema = {
                    checked: false,
                    effectiveFrom: response?.data?.rateCard?.[i]?.effectiveFrom,
                    effectiveTo: response?.data?.rateCard?.[i]?.effectiveTo,
                    item: {
                        itemId: response?.data?.rateCard?.[i]?.item?.itemId,
                        itemName: response?.data?.rateCard?.[i]?.item?.itemName,
                        itemPrice: response?.data?.rateCard?.[i]?.item?.itemPrice,
                        serviceGroup: {
                            serviceGroupId: response?.data?.rateCard?.[i]?.item?.serviceGroup?.serviceGroupId,
                            serviceGroupName: response?.data?.rateCard?.[i]?.item?.serviceGroup?.serviceGroupName
                        },
                        serviceSubGroup: {
                            serviceSubGroupId: response?.data?.rateCard?.[i]?.item?.serviceSubGroup?.serviceSubGroupId,
                            serviceSubGroupName: response?.data?.rateCard?.[i]?.item?.serviceSubGroup?.serviceSubGroupName,
                        }
                    },
                    rateCardId: response?.data?.rateCard?.[i]?.rateCardId,
                    rateCardName: response?.data?.rateCard?.[i]?.rateCardName,
                }
                console.log(rateCardSchema, "rateCard Schema ")
                testArray.push(rateCardSchema);

            }
            setSingleRateCard(testArray);
            console.log(response?.data?.rateCard, "List In Rate Card")
            setChangeRateCardId(rateCardId);
            console.log(response?.data?.rateCard?.[0]?.rateCardName, "ratecardname");
            setChangeRateCardName(response?.data?.rateCard?.[0]?.rateCardName);
        })
        
        console.log(testArray, `testArray`)

        for (let lop = 0; lop < context?.skus.length; lop++) {
            for (let i = 0; i < testArray.length; i++) {
                if (context?.skus?.[lop]?.skuId === testArray?.[i]?.item?.itemId) {
                    
                
                    testArray[i].checked = true;
                    
                
                }
                
                
            }
        }
        
    }
        console.log(singleRateCard, `testArray222`)

    //=============isActive Check box Functions Starts=====================//
    const isActiveHandler = async (event: any) => {
        setIsActive(event.target.checked);
    }
    //=============isActive Check box Functions Ends=====================//


    //=============Create Employer Functions Starts=====================//
    const createEmployerHandler = async () => {
        console.log(skuSchemaData, "aggrementData?.[0]?.employerInfo?.employerId");
        const aggrementSchema = {
            "clientId": appId,
            "agreementName": agrementName,
            "sponsorshipPercent": sponsorShipPercent,
            "effectiveFrom": effectiveFrom,
            "effectiveTo": effectiveTo,
            "skus": skuSchemaData,
            "employerInfo": {
                "employerId": aggrementData?.[0]?.employerInfo?.employerId ? aggrementData?.[0]?.employerInfo?.employerId : employerId,
                "employerName": aggrementData?.[0]?.employerInfo?.employerId ? aggrementData?.[0]?.employerInfo?.employerName : employerName
            },
            "rateCardInfo": {
                "rateCardId": aggrementData?.[0]?.rateCardInfo?.rateCardId,
                "rateCardName": aggrementData?.[0]?.rateCardInfo?.rateCardName
            },
            "instructionsForBilling": instructionsBilling,
            "isActive": true,
            "documents": [
                {
                    "name": "Doc",
                    "url": doucmentUploadFileURL
                }
            ]
        }
        console.log(aggrementSchema, "aggrementSchema");

        const newEmployer = await conetnt.createEmployer([aggrementSchema]).then((response: any) => {
            if (response.status === 201) {
                console.log(response, "created...");
                alert('Data Created Successfully...!');
                router.push('/billing/employersList');
            }
        })
        // for (let k = 0; k < employerTableData.length; k++) {
        //     const employerSchema = {
        //         employerId: employerId,
        //         employerName: employerName,
        //         contactInfo: {
        //             phoneNo: contactPhoneNumber,
        //             email: contactEmail,
        //             Name: contactName
        //         },
        //         aggrementDetails: {
        //             aggrementId: employerTableData[k]?.aggrementId ? employerTableData[k]?.aggrementId : null,
        //             aggrementName: employerTableData[k]?.agrementName,
        //             rateCardInfo: {
        //                 rateCardId: employerTableData[k]?.rateCardId,
        //                 rateCardName: employerTableData[k]?.rateCardName,
        //             },
        //             sponsorShipPercent: employerTableData[k]?.sponsorShipPercent,
        //             Uploadeddocuments: employerTableData[k]?.doucmentUploadFileURL
        //         },
        //         corporateAddress: corporateAddress,
        //         isActive: isActive,
        //         effectiveFrom: effectiveFrom,
        //         effectiveTo: effectiveTo,
        //         appId: appId,
        //     }
        //     createingNewEmployer.push(employerSchema);
        //     console.log(data, "Form Data Using react Hook Form");
        // }
        // formValidationsHanlder();
        // console.log("createingNewEmployer", createingNewEmployer);
        // for (let k = 0; k < createingNewEmployer.length; k++) {
        //     if (createingNewEmployer[k]?.aggrementId === undefined || createingNewEmployer[k]?.aggrementId === null) {
        //         const newEmployer = await conetnt.createEmployer([createingNewEmployer[k]]).then((response: any) => {
        //             if (response.status === 201) {
        //                 console.log(response, "created...");
        //                 alert('Data Created Successfully...!');
        //                 router.push('/billing/employersList');
        //             }
        //         })
        //     }
        //     else {
        //         const updateEmployer = await conetnt.updateEmployerByAgrementId(createingNewEmployer[k], createingNewEmployer[k]?.aggrementDetails?.aggrementId).then((response: any) => {
        //             console.log(createingNewEmployer[k], createingNewEmployer[k]?.aggrementDetails?.aggrementId, "updated...");
        //             alert('Data Updated Successfully...!');
        //         })
        //     }
        // }
    }

    //================== Add data In table Handler starts ================//
    const addDataTableHandler = async (imageUrl: any) => {
        const tableData: any = {
            agreementName: agrementName,
            rateCardId: changeRatecardId,//rateCardValue,
            rateCardName: changeRatecardName,
            aggrementId: null,
            sponsorshipPercent: sponsorShipPercent,
            documents: imageUrl,
            isActive: true,
            instructionsForBilling: instructionsBilling
        }

        const agreementtableData: any = {
            agreementName: agrementName,
            rateCardInfo: {
                rateCardId: changeRatecardId,//rateCardValue,
                rateCardName: changeRatecardName
            },
            aggrementId: null,
            sponsorshipPercent: sponsorShipPercent,
            documents: imageUrl,
            isActive: true,
            instructionsForBilling: instructionsBilling
        }
        //@ts-ignore
        employerTableData.push(tableData);
        setEmployerTableData([...employerTableData]);
        console.log(employerTableData, "Test Emp Table Data")
        console.log(changeRatecardId, "ratecardvalue");
        console.log(changeRatecardName, "ratecardName");
        console.log(tableData, "TableData");
        aggrementData.push(agreementtableData);
        setaggrementData([...aggrementData]);
        console.log(aggrementData, "Aggre TableData");

    }

    // console.log()
    const getAgrementsByEmployerId = async (employerId) => {
        const aggrementsData = await conetnt.getEmployerByEmployerId(employerId).then((res: any) => {
            console.log(res, "Get AgreementBy Agreement Id ")
            if (res.data.status === "Success") {
                for (let j = 0; j < res?.data?.agreement.length; j++) {
                    const tableData: any = {
                        agreementName: res?.data?.agreement?.[j]?.agreementName,
                        rateCardId: res?.data?.agreement?.[j]?.rateCardInfo?.rateCardId,
                        rateCardName: res?.data?.agreement?.[j]?.rateCardInfo?.rateCardName,
                        aggrementId: res?.data?.agreement?.[j]?.aggrementId,
                        sponsorshipPercent: res?.data?.agreement?.[j]?.sponsorShipPercent,
                        documentFile: res?.data?.agreement?.[j]?.documentFile,
                        isActive: res?.data?.agreement?.[j]?.isActive
                    }
                    //@ts-ignore
                    employerTableData.push(tableData);
                }
                setEmployerTableData([...employerTableData]);
            }
            console.log(employerTableData, "Table Data ");
        })
        // return aggrementsData;
    }
    //==================Get Agremets By Employer ID  Function Ends============//

    const [checkTableData, setCheckedTableData] = useState([]);
    //==================Table Edit  Function Starts============//
    const tableEditHandler = async (e, context, idx) => {
        e.preventDefault();
        // for (let lop = 0; lop < context?.skus.length; lop++) {
        //     for (let i = 0; i < singleRateCard.length; i++) {
        //         if (context?.skus?.[lop]?.skuId === singleRateCard?.[i]?.item?.itemId) {
        //             alert("123")
        //             console.log(true, "true");
        //             singleRateCard[i].checked = true;
        //             setIsTrue(true)
        //         }
        //     }
        // }
        console.log(context, "edit Function");
        console.log(singleRateCard, `single`)
        setTrail(1)
        setEditIndex(idx);
        setAgrimentName(context?.agreementName);
        setRateCardValue(context?.rateCardInfo?.rateCardId);
        SetSponsorShipPercent(context?.sponsorshipPercent);
        
       // getSingleRateCardByFilter(context?.rateCardInfo?.rateCardId, context?.rateCardInfo?.rateCardName);
        getSingleRateCardByFilter(context?.rateCardInfo?.rateCardId, context);
        //setSingleRateCard([singleRateCard]);
    }
    // console.log(singleRateCard, "Checked Table Data ")
    //==================Table Edit  Function Ends============//



    //==================Add Data in table Handler Function Ends============//
    const onAgrementSubmitHandler = async (imageData: any) => {
        if (editIndex >= 0) {
            employerTableData[editIndex].isActive = true;
            employerTableData[editIndex].agreementName = agrementName;
            employerTableData[editIndex].rateCardId = rateCardValue;
            employerTableData[editIndex].sponsorshipPercent = sponsorShipPercent;
            employerTableData[editIndex].documents = imageData;
            setEmployerTableData([...employerTableData]);
            console.log(employerTableData, "Emp tab Data ")
        }
        else {
            addDataTableHandler(imageData);
        }

    }
    //==================Get Agremets By Employer ID  Function Starts============//

    //==================Table Item Delete Handler Function Starts============//
    const tableDeleteHandler = async (context, idx) => {
        const deleteTableData = await conetnt.deleteEmployerByAgrementId(context?.aggrementId).then((res: any) => {
            alert("Item Deleted Successful...!")
            const splicedArray = employerTableData.splice(idx, 1);
            setEmployerTableData([...employerTableData])
        })
    }
    //==================Table Item Delete Handler Function Starts============//

    useEffect(() => {
        getAllRateCardsData();
        gettingemployerData();
        setAppId(loggedInUser?.appId);
        if (employerQueryId == undefined || employerQueryId === null) {
            // setAgrimentName("");
            // setRateCardValue("");
            // SetSponsorShipPercent("");
            // setDocumentuploadFile("")
        }
        else {
            getEmployerByAgrementId();
        }
        // getAgrementsByEmployerId();
    }, [loggedInUser?.appId, employerId, rateCardValue, singleRateCard])

    //onSubmit={handleSubmit(createEmployerHandler)}
    return (
        <Fragment>
            <form >
                <div className='grid grid-cols-1  '>
                    <div className='flex flex-col rounded-lg overflow-hidden mx-5  bg-white  p-10'>
                        <h3 className="text-2xl leading-6 pb-3 font-medium text-gray-600 ">{mainHeading}</h3>
                        <div className='grid grid-cols-3 rounded-lg overflow-hidden mx-5  bg-white  p-10'>
                            <div className='flex'>
                                <div className="flex justify-start align-middle mx-3">
                                    <label htmlFor="empName" className="block self-center text-sm font-medium text-gray-700">
                                        Employer Name :
                                    </label>
                                </div>
                                <div>
                                    <select
                                        id="empName"
                                        // disabled={isFlag}
                                        onChange={(e: any) => onChangeEmployerNameHandler(e)}
                                        value={aggrementData ? aggrementData?.[0]?.employerInfo?.employerId : employerId}
                                        defaultValue={employerId ? employerId : aggrementData?.[0]?.employerInfo?.employerId}
                                        name="employerName"
                                        placeholder='Employer Name'
                                        className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-60 sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-60 sm:text-sm border-gray-300 rounded-md"} >
                                        <option value=" ">Select One </option>
                                        {employerApiData && employerApiData.map((context: any, idx: any) => (

                                            <option key={idx} value={context?.employerId} >{context?.employerName} </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-start align-middle">
                                <div className="flex justify-start mx-3 mt-1">
                                    <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                        Effective From :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="date"
                                        name="effectiveDateFrom"
                                        // disabled={isFlag}
                                        id="effectiveDateFrom"
                                        defaultValue={aggrementData ? aggrementData?.[0]?.effectiveFrom : ""}
                                        onChange={(e: any) => setEffectiveFrom(e.target.value)}
                                        className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-start align-middle ">
                                <div className="flex justify-start mx-3">
                                    <label htmlFor="empName" className="block text-sm font-medium self-center text-gray-700">
                                        Effective To :
                                    </label>
                                </div>
                                <div className="mt-1">
                                    <input
                                        type="date"
                                        // disabled={isFlag}
                                        name="effectiveDateTo"
                                        id="effectiveDateTo"
                                        defaultValue={aggrementData ? aggrementData?.[0]?.effectiveTo : ""}
                                        onChange={(e: any) => setEffectiveTo(e.target.value)}
                                        className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {/*==============Rate Cards Starts=============== */}

                <div className='grid grid-cols-1 '>
                    <div className='flex justify-between rounded-lg align-middle  overflow-hidden m-5 my-5 bg-white  p-10'>
                        <div className='flex justify-start  '>
                            <div>
                                <select
                                    id="location"
                                    name="location"
                                    // disabled={isFlag}
                                    defaultValue={rateCardValue}
                                    value={rateCardValue}
                                    // defaultValue={aggrementData ? aggrementData?.[0]?.aggrementDetails?.rateCardInfo?.rateCardId : rateCardValue}
                                    // value={trail > 0 ? rateCardValue : ""}
                                    onChange={(event: any) => onChangeRateCardDataHandler(event)}
                                    className={`${isFlag ? "pointer-events-none block  w-full pl-5 self-center  text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md" : "block  w-full pl-5 self-center  text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"}`}
                                >
                                    <option >Select RateCard</option>
                                    {allRateCards.length ? allRateCards.map((contest: any, idx: any) => (
                                        <option key={idx} value={contest?.rateCardId}>{contest?.rateCardName}</option>
                                    )) : <option >No Data</option>
                                    }
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-start align-middle mx-5">
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="aggrementName"
                                    id="aggrementName"
                                    // disabled={isFlag}
                                    defaultValue={agrementName}
                                    value={agrementName}
                                    // defaultValue={aggrementData ? aggrementData?.[0]?.aggrementDetails?.aggrementName : agrementName}
                                    // value={agrementName ? agrementName : aggrementData?.[0]?.aggrementDetails?.aggrementName}
                                    onChange={(e: any) => setAgrimentName(e.target.value)}
                                    className={`${isFlag ? "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md pointer-events-none" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}`}
                                    placeholder="Agrement Name"
                                />
                            </div>
                        </div>

                        <div className='flex justify-start align-middle  mx-5'>
                            <div className="">
                                <input
                                    type="text"
                                    name="sponserPercentage"
                                    id="sponserPercentage"
                                    // disabled={isFlag}
                                    // defaultValue={aggrementData ? aggrementData?.[0]?.aggrementDetails?.sponsorShipPercent : ""}
                                    defaultValue={sponsorShipPercent}
                                    value={sponsorShipPercent}
                                    onChange={(e: any) => SetSponsorShipPercent(e.target.value)}
                                    className={`${isFlag ? "shadow-sm  focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md pointer-events-none" : "shadow-sm  focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md"}`}
                                    placeholder="Percentage"
                                />
                            </div>
                        </div>
                        <div className='flex justify-start align-middle'>
                            <input type="file" className='self-center' disabled={isFlag} onChange={(e) => handleChangeFiles(e)} />

                        </div>
                    </div>
                </div>

                {/*==============Rate Cards Starts=============== */}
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
                                                    Item Name
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Price
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    service Group
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    service Sub Group
                                                </th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Quantity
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
                                                        {context?.item?.itemName}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.item?.itemPrice}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.item?.serviceGroup?.serviceGroupName}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.item?.serviceSubGroup?.serviceSubGroupName}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{1}</td>
                                                    <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                                                        <div className="flex  justify-center align-middle">
                                                            <input
                                                                
                                                                type="checkbox"
                                                                checked={context?.checked}
                                                                onChange={(e) => {
                                                                    
                                                                    aggrementListCheckBoxHandler(e, context, idx)
                                                                }}
                                                                className="h-4 w-4  border-gray-300 rounded text-indigo-600 focus:ring-indigo-500"
                                                            />
                                                        </div>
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
                    <div>
                        <textarea
                            onChange={(e) => insturactionsHandler(e)}
                            className={`${isFlag ? "pointer-events-none form-control block focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none  w-full  m-0 px-3 py-1.5 text-base font-normal text-gray-700 bg-gray-100 bg-clip-padding border border-solid border-gray-300 rounded transition  ease-in-out" : "form-control block focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none  w-full  m-0 px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition  ease-in-out"}`}
                            id="instructionsFroBilling"
                            rows="3"
                            dis
                            defaultValue={aggrementData?.[0]?.instructionsForBilling}
                            placeholder="Instructions For Billing"
                        ></textarea>
                    </div>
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
                                    defaultChecked={true}
                                    checked={aggrementData ? aggrementData?.[0]?.isActive : ""}
                                    onChange={(e: any) => isActiveHandler(e)}
                                    className="p-2 self-center  block sm:text-sm  rounded-md"
                                />
                            </div>
                        </div>
                        <div className='mx-5 self-center'>
                            <button
                                type="button" onClick={onAgrementSubmitHandler}
                                // disabled={isFlag}
                                className={isFlag ? " pointer-events-none rounded-md border border-transparent  bg-indigo-400 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto" : "inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"}
                            >
                                {trail > 0 ? "Update" : "Add"}
                            </button>
                        </div>
                    </div>
                </div>

                {/*================Add Agrement Table starts======================= */}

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
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                    Documents
                                                </th>

                                                <th scope="col" colSpan={2} className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 bg-white">
                                            {aggrementData.length > 0 ? aggrementData.map((context: any, idx: any) => (
                                                <tr key={idx}>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{idx + 1}</td>
                                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                        {context?.agreementName}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.rateCardInfo?.rateCardName}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{context?.sponsorshipPercent}</td>
                                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                        {/* <input type="file" onChange={(e) => handleChangeFiles(e)} /> */}
                                                        Test
                                                    </td>
                                                    <td className="relative whitespace-nowrap  py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6" disabled={isFlag}>

                                                        <div className='flex justify-center'>
                                                            <a href="#" className={isFlag ? "pointer-events-none text-indigo-400 hover:text-indigo-900 mx-2" : "text-indigo-600 hover:text-indigo-900  mx-2"} onClick={() => tableDeleteHandler(context, idx)}>
                                                                Delete
                                                            </a>
                                                            <a href="#" className={isFlag ? "pointer-events-none text-indigo-400 hover:text-indigo-900 mx-2" : "text-indigo-600 hover:text-indigo-900 mx-2"} onClick={(e) => tableEditHandler(e, context, idx)}>
                                                                Edit
                                                            </a>
                                                        </div>

                                                    </td>
                                                </tr>
                                            )) : <div className='grid grid-cols-1 text-center my-5 '><p>No Data Found</p></div>}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {/*==============Add Agrement table Ends=============== */}


                {/*==============Contact Cards Starts=============== */}


                {/* <div className='grid grid-cols-1 '>
                    <div className='flex  rounded-lg  overflow-hidden m-5 bg-white  p-10'>
                        <div className='flex  mr-10'>
                            <h3 className=' mr-5 text-2xl text-gray-600  self-center '>Contact Details :</h3>
                        </div>
                        <div className="flex justify-start align-middle my-5 ">
                            <div className="flex justify-start mx-3 mt-1">
                                <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                    Phone Number :
                                </label>
                            </div>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="phoneNumber"
                                    id="phoneNumber"
                                    // disabled={isFlag}
                                    defaultValue={aggrementData ? aggrementData?.[0]?.contactInfo?.phoneNo : ""}
                                    onChange={(e: any) => setContactPhoneNumber(e.target.value)}
                                    className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}
                                    placeholder="Phone Number"
                                />
                            </div>
                        </div>
                        <div className="flex justify-start align-middle my-5">
                            <div className="flex justify-start mx-3 mt-1">
                                <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                    Contact Name :
                                </label>
                            </div>
                            <div className="mt-1">
                                <input
                                    type="text"
                                    name="contactName"
                                    id="contactName"
                                    // disabled={isFlag}
                                    defaultValue={aggrementData ? aggrementData?.[0]?.contactInfo?.Name : ""}
                                    onChange={(e: any) => setContactName(e.target.value)}
                                    className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}
                                    placeholder="Name"
                                />
                                <p className='p-1 mb-1 text-sm text-red-700 rounded-lg dark:text-red-800'>{errorMessage}</p>
                            </div>
                        </div>
                        <div className="flex justify-start align-middle my-5">
                            <div className="flex justify-start mx-3 mt-1">
                                <label htmlFor="empId" className="block text-sm font-medium self-center text-gray-700">
                                    Email Address :
                                </label>
                            </div>
                            <div className="mt-1">
                                <input
                                    type="email"
                                    name="contactEmail"
                                    id="contactEmail"
                                    // disabled={isFlag}
                                    defaultValue={aggrementData ? aggrementData?.[0]?.contactInfo?.email : ""}
                                    onChange={(e: any) => setContactEmail(e.target.value)}
                                    className={isFlag ? "pointer-events-none shadow-sm focus:ring-indigo-500 bg-gray-50 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" : "shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"}
                                    placeholder="Email "
                                />
                            </div>
                        </div>

                    </div>
                </div> */}
                {/*==============Contact Cards Ends=============== */}

                <div className='flex justify-end p-5 '>
                    <button onClick={createEmployerHandler} type="button" className={isFlag ? "pointer-events-none text-white w-40 bg-blue-400 hover:bg-blue-400 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 mr-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800" : "text-white w-40 bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 mr-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800"} >Submit</button>
                </div>

            </form>
        </Fragment>
    )
}
export default EmployerSettings;

export async function getServerSideProps() {
    const getEmployersList = await conetnt.getEmployersList();

}