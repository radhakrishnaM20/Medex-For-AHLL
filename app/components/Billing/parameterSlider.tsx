import React from "react";
import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import { MedexOrderStatus } from "../../models/MedexOrder";
import { Printer } from "heroicons-react";
import router, { useRouter } from "next/router";
function ParameterSlider({
    show,
    setShow,
    inclusions,
    tableItemData,
    setTableItemData,
    ApiData,
}: any) {
    const close = () => {
        setShow(false);
    };
    const [parameterInfo, setParametersInfo] = useState<any>({
        parameterType: "",
        parameterValue: ""
    })
    const [parameters, setParameters] = useState<any>([])
    const [getparameters, setGetparameters] = useState<any>([])


    if (inclusions?.parameters?.length > 0) {
        inclusions?.parameters.map((items: any) => {
            parameterInfo.parameterType = items
            parameters.push(parameterInfo)
        })
    }

    // const getparameters: any = []
    const getParametersFromInput = (value: any, keys: any) => {
        if (getparameters.length) {
         const parameterExistLength= getparameters?.filter((chkItems: any) => chkItems?.parameterType === keys)?.length;
         if(parameterExistLength>0){
            getparameters?.map((param: any) => {
                if (param?.parameterType === keys) {
                    param.parameterValue = value
                     alert(`${param?.parameterType}-${keys}`)
                }
            })
         }
         else {
            let parameterObj = {
                parameterType: keys,
                parameterValue: value
            }
            getparameters.push(parameterObj)
        }  
        } else {
            let parameterObj = {
                parameterType: keys,
                parameterValue: value
            }
            getparameters.push(parameterObj)
        }

        // else {
        //     let parameterObj = {
        //         parameterType: keys,
        //         parameterValue: value
        //     }
        //     getparameters.push(parameterObj)
        // }
        setGetparameters(getparameters)
        console.log(value, keys,getparameters, 'getting value from input')
    }


    const parameterFieilds = (e: any, keys: any) => {
        let parameterInfo: any = []
        // setParametersInfo({ ...parameterInfo, parameterType: keys, parameterValue: e.target.value })
        // parameters.push([...parameterInfo], parameterInfo)
        // setParameters(parameters)
        if (parameters.length > 0) {
            parameters.filter((items: any, idx: any) => {
                if (items.parameterType === keys) {
                    items.parameterValue = e.target.value
                    parameters[idx] = items

                }
            })
        }
        
        console.log(parameters, `parameterInfo`)




    }

    const submitHandler = () => {
        console.log(getparameters, `inclusions?.parameters`)
    }

    console.log(parameters, `inclusions123`)

    const fileHandler = async (event: any, info: any) => {
        console.log(info, "info data passing blob");
        const file = event.target.files;
        // setLoading(true);
        let reader = new FileReader();
        reader.readAsDataURL(file[0]);
        reader.onload = (e) => {
            const imageData = { file: e.target?.result };
            //   setEmployeeDocuments(imageData);
        };
        const formData = new FormData();
        formData.append("file", file[0]);
        // const photoid = nanoid();
        const data = {
            //   photoid: photoid,
            thumbnailWidth: 65,
            thumbnailHeight: 65,
            file: formData,
        };
        
        // const uploadResult = await blobService.uploadBlob(data);
        // const result = JSON.parse(JSON.stringify(uploadResult));
        // console.log(result.data.data, `blobyrll`);
        // blobUrl.push({
        //   url: result?.data?.data?.blobUrl,
        //   documentName: result?.data?.data?.extraInfo?.fileOriginalName,
        //   documentFor: info?.title,
        // });
        // setBlobUrl(blobUrl);
        // apiData.supportedDocuments = blobUrl;
        // setApiSchemaData(apiData);
        // setLoading(false);
    };
    return (
        <Transition.Root
            show={show}
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
        >
            <Dialog
                as="div"
                className="relative z-10"
                onClose={() => {
                    close();
                }}
            >
                <div className="fixed inset-0" />

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-fullrounded-lg pl-10">
                            <Transition.Child
                                as={Fragment}
                                enter="transform transition ease-in-out duration-500 sm:duration-700"
                                enterFrom="translate-x-full"
                                enterTo="translate-x-0"
                                leave="transform transition ease-in-out duration-500 sm:duration-700"
                                leaveFrom="translate-x-0"
                                leaveTo="translate-x-full"
                            >
                                <Dialog.Panel className="pointer-events-auto w-screen max-w-4xl ">
                                    <div className="flex h-full flex-col w-full overflow-y-scroll bg-white py-4  shadow-xl">
                                        <div className="bg-surface rounded-lg py-6 px-4 sm:px-6">
                                            <div className="flex items-center justify-between">
                                                <div className="ml-3 flex h-7 items-center">
                                                    <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                                                        {inclusions?.itemName} {" "}  parameters
                                                    </Dialog.Title>


                                                </div>
                                                <div>
                                                    <button
                                                        type="button"
                                                        className="ml-4  rounded-md bg-onPrimary text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                        onClick={() => close()}
                                                    >
                                                        <span className="sr-only">Close panel</span>
                                                        <XIcon className="h-6 w-6" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="relative mt-6 flex-1 px-4 sm:px-6">

                                            <div className="relative mt-6 flex-1 px-4 sm:px-6">
                                                <div>
                                                    <div>
                                                        <div className="w-full">
                                                            <table className="w-full divide-y  divide-gray-200">
                                                                <thead className="bg-gray-50">
                                                                    <tr>
                                                                        <th
                                                                            scope="col"
                                                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                                                                        >
                                                                            Parameters
                                                                        </th>
                                                                        <th
                                                                            scope="col"
                                                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                        >
                                                                            parameters fields
                                                                        </th>

                                                                        {/* <th
                                                                            scope="col"
                                                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                        >
                                                                            Documents
                                                                        </th> */}


                                                                    </tr>
                                                                </thead>
                                                                <tbody className="bg-white divide-y  divide-gray-200">

                                                                    {
                                                                        inclusions?.parameters?.map((keys: any, idx: any) => (
                                                                            <tr key={idx}>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">{keys}
                                                                                </td>
                                                                                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                                                                    <input
                                                                                    id="priceApproval-Remarks"
                                                                                    name="text"
                                                                                    type="text"

                                                                                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-onPrimary hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                                                                    placeholder={keys}
                                                                                    onChange={(e) =>
                                                                                        getParametersFromInput(e.target.value, keys)}
                                                                                // parameterFieilds(e, keys)
                                                                                // setParametersInfo({ ...parameterInfo, parameterType: keys, parameterValue: e.target.value })

                                                                                // }
                                                                                // onBlur={(e) => getParametersFromInput(e.target.value, keys)}

                                                                                /></td>
                                                                                {/* <td className="px-6 py-4 tems-center text-center whitespace-nowrap text-sm text-gray-500">
                                                                                    <input

                                                                                        type="file"

                                                                                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-onPrimary hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"

                                                                                        onChange={(e) =>
                                                                                            fileHandler(e, e)
                                                                                        }
                                                                                    />
                                                                                </td> */}
                                                                                <td>


                                                                                </td>
                                                                            </tr>
                                                                        ))
                                                                    }
                                                                </tbody>

                                                            </table>
                                                            <button
                                                                value="submit"
                                                                  onClick={(e) => {
                                                                    submitHandler();
                                                                  }}
                                                                className="mt-5 ml-6 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-md font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                                                                >
                                                                Submit
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}

export default ParameterSlider;
