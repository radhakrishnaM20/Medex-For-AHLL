import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import skuservice from "../../services/sku.service";
import Select from "react-select";
import Fuse from 'fuse.js';
import AlertMesseages from "../Billing/AlertMesseages";

function SkuSubgroup({ selectedSubGroupId, selectedSubGroupName, seletcedSubGroupsetSelectedSubGroupName, setSelectedSubGroupId }: any) {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();
    const [skuSubGroupList, setSkuSubGroupList] = useState([]);
    const [seletcedSubGroup, setSelectedSubgroup] = useState<any>();
    const [alertMessage, setAlertMessage] = useState("");
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [instructionValue, setInstructionValue] = useState<any>({})
    const [skuSubgroupData, setSkuSubgroupData] = useState<any>()
    const [schemaData, setSchemaData] = useState<any>({});
    // const [selectedSubGroupName, setSelectedSubGroupName] = useState("")
    // const [selectedSubGroupId, setSelectedSubGroupId] = useState("");
    const [skuSubgroupDetails, setSkuSubgroupDetails] = useState<any>([]);
    const [selectedSkuSubgroupName, setSelectedSkuSubgroupName] = useState<any>([]);
console.log("selectedSkuSubgroupName",selectedSkuSubgroupName)
    let schemaSkuSubgroup: any
    let tempSchemaData: any;
    let skuSubGroup: any;
    let instruction: any;
    let ArrayListOfSkus: any = []
    schemaSkuSubgroup = {
        skuSubGroup: {
            "skuSubGroupId": "",
            "skuSubGroupName": ""
        },
        "instruction": ""
    }

    const declaringSchema = () => {
        skuSubGroup = {
            skuSubGroupId: "",
            skuSubGroupName: ""
        },
            instruction = " "


        tempSchemaData = {
            skuSubGroup: skuSubGroup,
            instruction: instruction

        }

        setSchemaData(tempSchemaData)
    }

    const SkuSubGroup = async () => {
        const res = await skuservice.getSkuSeriveSubGroupdata();
        console.log(res?.data?.skuSubGroups, `getSkuSeriveGroupdata`);
        setSkuSubGroupList(res?.data?.skuSubGroups);
    }

    const filterOrderByName = (e: any) => {
        if (e.target.value.length > 0) {
            console.log(skuSubGroupList, "radiooooooo");
            const usingFuse = new Fuse(skuSubGroupList, {
                useExtendedSearch: true,
                keys: [
                    "skuSubGroupName"
                ],
            });

            let result = usingFuse
                .search(`^${e.target.value}`)
                .map((search) => search.item);

            setSkuSubgroupDetails(result);
        }
        // paginate(1);
    };


    const getInstruction = (e: any, item: any, idx: any) => {
        let tempData=[...skuSubgroupDetails];
        tempData[idx].instructions=e.target.value;
        setSkuSubgroupDetails(()=>tempData);
    }
    




    // ArrayListOfSkus.push(arrayList)
    console.log("fudgfuafgasiuyfgaiufa",skuSubgroupDetails)

    const handleSkuSubGroupName = (selectedSkuGroup: any) => {

        console.log(selectedSkuGroup, "selectedAgreement");

        const item = skuSubgroupDetails.filter(
            (res: any) => res?.skuSubGroupId === selectedSkuGroup?.skuSubGroupId

        );
        console.log("item", item)
        if (item?.length>0) {
            setAlertMessage("Item Already Exist..!");
            setAlertMessageStatus(true);
            return;
        }
        selectedSkuGroup['instructions']=selectedSkuGroup?.instruction;
        setSkuSubgroupDetails((prev: any) => [selectedSkuGroup, ...prev])
    };
    useEffect(() => {
        SkuSubGroup()
    }, [])
    useEffect(() => {
        // SkuSubGroup();
        declaringSchema();
        // skuSubgroupSelected()
    }, [skuSubgroupDetails])


    return (
        <div className="-mt-16 h-screen">
            <div className="flex flex-wrap -mx-3 mb-6">

                <div className="w-full px-3 p-5">
                    <br />
                    <h1 className="py-4 pb-4 pt-0 text-xl bg-surface mt-5 text-center font-sm text-mt-2">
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
                                    value={seletcedSubGroup}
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

                    {
                        skuSubgroupDetails.length ? <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                            <label className="ml-1 mt-5 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Customer
                            </label>
                            <input
                                placeholder="Search SKU Subgroup"
                                // value={patientName}
                                className="max-w-sm w-52 mb-10 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                onChange={(e) => filterOrderByName(e)}
                                type="text"
                            />
                        </div> : ''
                    }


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
                        {
                            skuSubgroupDetails.length ?
                                <div  className="flex justify-end mt-2 mr-2">
                                    <button
                                        className="mt-10  text-blue-700 ml-3  mr-15 hover:text-white border border-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2 dark:border-blue-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-600 dark:focus:ring-blue-800"
                                    //   onClick={() => router.push("./createCamp")}
                                    >
                                        Save
                                    </button>
                                </div> : ''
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



