import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import skuservice from "../../services/sku.service";
import Select from "react-select";
import Fuse from 'fuse.js';
import AlertMesseages from "../Billing/AlertMesseages";
// import loggedInUser from "../../redux/slices/loggedInUser";
import { useAppSelector } from "../../redux/hooks";
import iamService from "../../services/iam.service";
import { useRouter } from "next/router";
import { PREFERENCE_TYPES } from "../../constants";


function SkuSubgroup() {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const router = useRouter();
    const [skuSubGroupList, setSkuSubGroupList] = useState([]);
    const [seletcedSubGroup, setSelectedSubgroup] = useState<any>();
    const [alertMessage, setAlertMessage] = useState("");
    const [getPreferencesList, setPreferanceList] = useState<any>([])
    const [filterSkuSubGroupList, setFilterSkuSubGroupList] = useState([]);
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [alreadyPresentElement, setAlreadyPresentElement] = useState([]);
    const [alreadyExistMapping, setAreadyExistMapping] = useState<any>([]);
    const [skuSubgroupDetails, setSkuSubgroupDetails] = useState<any>([]);
    const [selectedSkuSubgroupName, setSelectedSkuSubgroupName] = useState<any>([]);
    let schemaSkuSubgroup: any

    schemaSkuSubgroup = {
        skuSubGroup: {
            "skuSubGroupId": "",
            "skuSubGroupName": ""
        },
        "instruction": ""
    }

  



    const SkuSubGroup = async () => {
        const res = await skuservice.getSkuSeriveSubGroupdata();
        console.log(res?.data?.skuSubGroups, `getSkuSeriveGroupdata`);
        setSkuSubGroupList(res?.data?.skuSubGroups);

        let preferanceExist = await iamService.getPreferences()
        console.log("preferanceExist", preferanceExist?.data?.preferences)
        const objData = preferanceExist?.data?.preferences?.filter((subitem: any) =>
            subitem?.preferenceType === PREFERENCE_TYPES?.SUB_GROUP_CONFIG
        )
        console.log(objData, "objData");

        objData.filter((item: any) => {
            console.log("item-preferance", item?.preferenceInfo)
            console.log("ietetetetetetet", item?.preferenceInfo?.mappings)
            // setAreadyExistMapping(item?.preferenceInfo?.mappings);
            setAlreadyPresentElement(item?.preferenceInfo?.mappings)
        })

        setPreferanceList(() => objData)
        setFilterSkuSubGroupList(() => objData)

    }

    useEffect(() => {
        SkuSubGroup()
    }, [alreadyPresentElement.length, getPreferencesList.length])


    const filterSKUSubgroupName = (e: any) => {
        const searchTerm = e.target.value;
        if (searchTerm.length > 0) {
          const filteredData = getPreferencesList[0]?.preferenceInfo?.mappings.filter(
            (item: any) =>
              item?.skuSubGroup?.skuSubGroupName?.includes(searchTerm)
          );
          console.log("filteredData", filteredData);
           setSkuSubgroupDetails(filteredData);
        }
      };
      
    const getInstruction = (e: any, item: any, idx: any) => {
        let tempData = [...skuSubgroupDetails];
        tempData[idx].instructions = e.target.value;
        setSkuSubgroupDetails(() => tempData);
        console.log("tempddddddd", tempData)
        setSelectedSubgroup(tempData);

    }

    const handleSkuSubGroupName = (selectedSkuGroup: any) => {
        const item = skuSubgroupDetails.filter(
            (res: any) => res?.skuSubGroupId === selectedSkuGroup?.skuSubGroupId

        );
        console.log("item", item)
        if (item?.length > 0) {
            setAlertMessage("Item Already Exist..!");
            setAlertMessageStatus(true);
            return;
        }

        const itemExists = getPreferencesList[0]?.preferenceInfo?.mappings.some(
            (res: any) => res?.skuSubGroup?.skuSubGroupId === selectedSkuGroup?.skuSubGroupId
        );

        console.log("itemExists", itemExists);

        if (itemExists) {
            setAlertMessage("Item Already Exists..!");
            setAlertMessageStatus(true);
            return;
        }
        selectedSkuGroup['instructions'] = selectedSkuGroup?.instruction;
        setSkuSubgroupDetails((prev: any) => [selectedSkuGroup, ...prev])
    };

    const saveOrUpdateMapping = async () => {
        let mappingElement: any = [];

        let alreadyExistListOfItems = getPreferencesList;
        seletcedSubGroup.map((item: any) => {
            let tempSKUSubgroupSelected = {
                skuSubGroup: {
                    skuSubGroupId: item?.skuSubGroupId,
                    skuSubGroupName: item?.skuSubGroupName
                },
                instruction: item?.instructions
            };
            mappingElement.push(tempSKUSubgroupSelected);
            console.log("tempSKUSubgroupSelected", mappingElement);
        });
        let skuSubgroupConFigSchema: any;

        if (!alreadyExistListOfItems[0]?.preferenceId) {
            skuSubgroupConFigSchema = {
                preferenceType: "SUB_GROUP_CONFIG",
                sourceType: "facility",
                sourceId: loggedInUser?.facilities?.[0]?.facilityId,
                preferenceInfo: {
                    mappings: mappingElement
                },
            };

        } else {
            let concatArray = alreadyPresentElement.concat(mappingElement);
            skuSubgroupConFigSchema = {
                preferenceType: "SUB_GROUP_CONFIG",
                sourceType: "facility",
                sourceId: loggedInUser?.facilities?.[0]?.facilityId,
                preferenceInfo: {
                    mappings: concatArray
                },
                preferenceId: alreadyExistListOfItems[0]?.preferenceId
            };
        }
        const apiRes = await iamService.addPreferencesForSkuSubGroup(skuSubgroupConFigSchema);
        if (apiRes?.data?.code === 1) {
            setAlertMessage("SKU Subgroup Configuration Added Successfully");
            setAlertMessageStatus(true);
        } else {
            setAlertMessage("Unable to Add SKU Subgroup Configuration");
            setAlertMessageStatus(true);
        }
        window.location.reload();
    };

    const deleteMapping = ()=>{

    }

    return (
        <div className="-mt-16 h-screen">
            <div className="flex flex-wrap -mx-3 mb-6">

                <div className="w-full px-3 p-5">
                    <br />
                    <h1 className="py-4 pb-4 pt-0 text-xl bg-surface mt-5 text-center font-sm text-mt-50">
                        Sku Sub Group Configration
                    </h1>
                    <div className="md:flex md:items-center mb-6 mt-5">
                        <div className="md:w-1/3">
                            <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
                                SKU Subgroup
                            </label>
                        </div>
                        <Controller
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    options={skuSubGroupList}
                                    onChange={(e) => handleSkuSubGroupName(e)}
                                    getOptionLabel={(option: any) => option.skuSubGroupName}
                                    getOptionValue={(option) => option.skuSubGroupId}
                                    // value={seletcedSubGroup}
                                    hideSelectedOptions={true}
                                    closeMenuOnSelect={false}
                                    name="skuSubGroup"
                                    placeholder="Select Sku Subgroup "
                                    className="md:w-1/2 "

                                />
                            )}
                            name="skuSubgroup"
                            control={control}
                            rules={{ required: false }}
                        />
                        {errors.corporateName &&
                            errors.corporateName.type === "required" && (
                                <p role="alert" className="text-red-500 text-xs italic">
                                    Sku Subgroup is required
                                </p>
                            )}
                    </div>
                    <hr></hr>
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                        <label className="ml-1 mt-5 block text-secondary-700 text-sm font-bold mb-2">
                            Filter By SKU Subgroup Name
                        </label>
                        <input
                            placeholder="Search SKU Subgroup"
                            // value={patientName}
                            className="max-w-sm w-52 mb-10 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => filterSKUSubgroupName(e)}
                            type="text"
                        />
                    </div>
                    <div className="ml-20">
                        {
                            getPreferencesList?.map((items: any) =>
                            (

                                items?.preferenceInfo?.mappings?.map((maps: any, idx: any) => {
                                    return (
                                        <div key={idx}>
                                            <div>
                                                {
                                                    // maps?.instruction
                                                    <div className="flex flex-wrap -mx-3 mb-6">
                                                        <div className="w-full md:w-1/3 px-3 mb-6 md:mb-0">
                                                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                                                                SKU Subgroup Name
                                                            </label>
                                                            <Controller
                                                                render={({ field }) => (
                                                                    <input
                                                                        // {...field}
                                                                        className="appearance-none block w-full bg-gray-200 text-gray-700 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
                                                                        id="skusubgroup"
                                                                        name="skusubgroup"
                                                                        type="text"
                                                                        placeholder="SKU Subgroup Name"
                                                                        value={maps?.skuSubGroup?.skuSubGroupName}
                                                                    />
                                                                )}
                                                                name="skusubgroup"
                                                                control={control}
                                                                rules={{ required: true }}
                                                            />
                                                        </div>

                                                        <div className="w-full md:w-1/3 px-3">
                                                            <div key={skuSubgroupDetails?.skuSubGroup?.skuSubGroupId}>
                                                                <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                                                                    Instruction
                                                                </label>

                                                                <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                                                    value={maps?.instruction}
                                                                    name="instruction"
                                                                    required
                                                                >

                                                                </input>
                                                            </div>
                                                        </div>
                                                        {/* <div className="w-full md:w-1/3 px-3">
                                                            <div key={skuSubgroupDetails?.skuSubGroup?.skuSubGroupId}>
                                                                <label className="ml-8 block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                                                                    Action
                                                                </label>

                                                                <button
                                                                    className="mb-10 mr-50  text-red-700 ml-3  hover:text-white border border-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2 dark:border-red-500 dark:text-red-500 dark:hover:text-white dark:hover:bg-red-600 dark:focus:ring-red-800"
                                                                    onClick={() => deleteMapping()}
 
                                                                >
                                                                    Delete
                                                                </button>

                                                            </div>
                                                        </div> */}

                                                    </div>

                                                }
                                            </div>
                                        </div>

                                    )
                                })
                            )
                            )
                        }
                    </div>

                    <div className="ml-20">
                        {
                            skuSubgroupDetails?.map((item: any, idx: any) => (
                                <div className="flex flex-wrap -mx-3 mb-6">
                                    <div className="w-full md:w-1/3 px-3 mb-6 md:mb-0">
                                        <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                                            SKU Subgroup Name
                                        </label>
                                        <Controller
                                            render={({ field }) => (
                                                <input
                                                    // {...field}
                                                    className="appearance-none block w-full bg-gray-200 text-gray-700 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
                                                    id="skusubgroup"
                                                    name="skusubgroup"
                                                    type="text"
                                                    placeholder="SKU Subgroup Name"
                                                    onChange={() => setSelectedSkuSubgroupName(item)}
                                                    value={item?.skuSubGroupName}
                                                />
                                            )}
                                            name="skusubgroup"
                                            control={control}
                                            rules={{ required: true }}
                                        />
                                        {errors.skusubgroup && errors.skusubgroup.type === "required" && (
                                            <p role="alert" className="text-red-500 text-xs italic">
                                                SKU Subgroup Name is required
                                            </p>
                                        )}
                                    </div>

                                    <div className="w-full md:w-1/3 px-3">
                                        <div key={skuSubgroupDetails?.skuSubGroup?.skuSubGroupId}>
                                            <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2">
                                                Instruction
                                            </label>

                                            <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                                onChange={(e) => getInstruction(e, item, idx)}
                                                name="instruction"
                                            >

                                            </input>
                                        </div>
                                    </div>

                                </div>))
                        }
                        {console.log("getPreferencesList", getPreferencesList)}
                        {
                            getPreferencesList.length > 0 ?
                                <div className="flex justify-center ml-80 mt-2  mb-10">
                                    <hr></hr>
                                    <button
                                        className="mb-10 mr-50  text-blue-700 ml-3  hover:text-white border border-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800"
                                        onClick={() => saveOrUpdateMapping()}
                                    >
                                        Update Changes
                                    </button>

                                </div>
                                :
                                <div className="flex justify-center ml-80	 mt-2 mb-10">
                                    <hr></hr>
                                    <button
                                        className="mb-10 mr-50  text-blue-700 ml-3  hover:text-white border border-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800"
                                        onClick={() => saveOrUpdateMapping()}
                                    >
                                        Save Changes
                                    </button>

                                </div>
                        }
                    </div>
                </div>

            </div>
            <AlertMesseages
                open={alertMessageStatus}
                setOpen={setAlertMessageStatus}
                message={alertMessage}
            />
        </div>
    );
}

export default SkuSubgroup;



