import type { NextPage } from 'next'
import { Fragment, useEffect, useRef, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react'
import ToggleSwitch from '../toggleSwitch/toggleSwitch';
import { useAppSelector } from '../../redux/hooks';
import contentService from '../../services/content.service';
import { toast } from 'react-toastify';

class Constants {
    static DIAGNOSTICS = "diagnostics"
}


const LabTests: NextPage = () => {
    const loggedInUser: any = useAppSelector(state => state.loggedInUserInfo)

    const [serviceType, setServiceType] = useState<any>(null);
    const [diagnostics, setDiagnostics] = useState<any>();
    const [itemsMasters, setItemMasters] = useState<any>()
    const [searchTerm, setSearchTerm] = useState("");
    const [deleteOrActivateDialog, setDeleteOrActivateDialog] = useState(false);
    const [editOrAddTestDialog, setEditOrAddTestDialog] = useState(false)
    const cancelButtonRef = useRef(null)
    const [selectedDiagnostic, setSelectedDiagnostic] = useState<any>();
    const [itemCode, setItemCode] = useState<any>("");
    const [active, setActive] = useState<any>();
    const [selectedTest, setSelectedTest] = useState<any>({
        itemId: "",
        serviceType: {
            serviceTypeId: "",
            serviceTypeName: ""
        },
        itemDetails: {
            itemDetailsId: "",
            itemDetailsName: "",
            itemDetailsSpecification: ""
        },
        location: {
            locationId: "",
            locationName: ""
        },
        price: "",
        itemCode: "",
        active: null,
    });



    useEffect(() => {
        (async () => {
            if (!loggedInUser?.decodedTokenInfo?.facility?.facilityId)
                return

            if (!editOrAddTestDialog && !deleteOrActivateDialog) {
                try {
                    const itemDetails: any = await contentService.listAllItems(loggedInUser?.decodedTokenInfo?.facility?.facilityId)
                    setItemMasters(itemDetails?.data ?? {})
                    console.log("ItemMastesrs", itemDetails?.data?.ahllItems)
                } catch (e) {
                    const message = `Error Fetching details`;
                    console.error(e);
                    toast.error(message);
                }
            }
            else if (editOrAddTestDialog) {
                Promise.all([
                    contentService.getServiceType(),
                    contentService.getDiagnostics()
                ]).then(([serviceTypesResponse, diagnosticsResponse]: any) => {
                    console.log('service types response', serviceTypesResponse)
                    console.log('diagnostics response', diagnosticsResponse)
                    const diagnosticService = serviceTypesResponse?.data?.serviceTypes?.find((service: any) => service?.serviceType === Constants.DIAGNOSTICS)
                    setServiceType({
                        serviceTypeId: diagnosticService?.serviceTypeId,
                        serviceTypeName: diagnosticService?.serviceType
                    });
                    setDiagnostics(diagnosticsResponse?.data?.diagnostics ?? []);
                }).catch(err => {
                    const message = `Error Fetching com orders`;
                    console.log(message, err);
                    toast.error(message);
                });
            }
        })();
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, editOrAddTestDialog, deleteOrActivateDialog]);


    function activateTest() {
        console.log("Activation Test", selectedTest)
        setDeleteOrActivateDialog(false);
    }

    function deleteTest() {
        console.log("DeleteTest", selectedTest)
        setDeleteOrActivateDialog(false)
    }

    async function setSelectedTestValues(test: any) {
        delete test?._id
        delete test?.createdBy
        delete test?.createdDate
        delete test?.metaInfo

        setSelectedTest(test)
    }

    function changeActiveStatus(itemId: string) {
        itemsMasters?.ahllItems.map((item: any) => {
            if (item?.itemId === itemId) {
                item.active = !item?.active;
            }
        })
    }

    function addTest() {
        console.log("ttttt")
        console.log({serviceType, selectedDiagnostic, itemCode, active})
    }

    return (
        <div>
            <div className=''>
                <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-5 sticky top-24 z-10">
                    <div className="px-4 py-5 sm:px-6 grid grid-cols-2">
                        <div>
                            <label htmlFor="search" className="block text-sm font-medium text-gray-700">
                                Search Test:
                            </label>
                            <div className="mt-1 relative flex items-center">
                                <input
                                    type="text"
                                    name="search"
                                    id="search"
                                    placeholder='Enter Test Name'
                                    value={searchTerm}
                                    onChange={(e: any) => { setSearchTerm(e.target.value) }}
                                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-8/12 pr-12 sm:text-sm border-gray-300 rounded-md"
                                />
                            </div>
                        </div>

                        <div className='flex items-center justify-end'>
                            <button className='inline-flex items-center  justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none'
                                onClick={() => {
                                    setEditOrAddTestDialog(true)
                                    setSelectedTest({ isTestEditing: false })
                                }}
                            >Add Test</button>
                        </div>
                    </div>
                </div>
                <div className='grid grid-cols-2 gap-10 ml-3 mr-3'>
                    {
                        itemsMasters?.ahllItems?.filter((test: any) => {
                            if (searchTerm == "" && test?.serviceType?.serviceTypeName === "diagnostics") {
                                return test
                            } else if (test?.itemDetails?.itemDetailsName?.toLowerCase()?.includes(searchTerm?.toLowerCase()) && test?.serviceType?.serviceTypeName === "diagnostics") {
                                return test
                            }
                        }).map((test: any, index: any) => (
                            <div key={index} className='bg-white rounded-xl shadow-md shadow-gray-400'>
                                <dl className=" ">
                                    <div className='flex items-center p-2 -mt-0  -mr-0.5 justify-end space-x-2 '>
                                        {/* <div>
                                            <dd className="mt-1 text-sm text-white sm:mt-0">{test?.active ? <p className='bg-green-500 rounded-full px-2 py-1'>Active</p> : <p className='bg-red-500 rounded-full px-2 py-1'>Inactive</p>}</dd>
                                        </div> */}
                                        <div className='p-1 -mr-2 -mt-1 z-0'>
                                            <ToggleSwitch
                                                id={test?.itemId}
                                                checked={test?.active}
                                                onChange={async () => {
                                                    setSelectedTestValues({ ...test, isTestDeleting: false });
                                                    changeActiveStatus(test?.itemId);
                                                    await new Promise(resolve => setTimeout(resolve, 400));
                                                    setDeleteOrActivateDialog(true);
                                                }}
                                                optionLabels={["Active", "Inactive"]}
                                            />
                                        </div>
                                        <div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedTestValues({ ...test, isTestEditing: true });
                                                    setEditOrAddTestDialog(true);
                                                }}
                                                className="mr-1 bg-white  rounded-lg hover:pt-0.5  focus:outline-none "
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                                </svg>
                                            </button>
                                        </div>
                                        <div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedTestValues({ ...test, isTestDeleting: true });
                                                    setDeleteOrActivateDialog(true);
                                                }}
                                                className="mr-1 bg-white rounded-lg hover:pt-0.5 focus:outline-none "
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </dl>
                                <dl className="flex space-x-2 ml-4">
                                    <div className='flex items-center space-x-4 sm:col-span-4'>
                                        <svg className="h-6 w-6 text-red-500" width="24" height="24" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
                                            <path stroke="none" d="M0 0h24v24H0z" />
                                            <path d="M16 4l3 3l-12.35 12.35a1.5 1.5 0 0 1 -3 -3l12.35 -12.35" />
                                            <line x1="10" y1="10" x2="16" y2="10" />
                                            <path d="M19 15l1.5 1.6a2 2 0 1 1 -3 0l1.5 -1.6" />
                                        </svg>
                                        <dd className="text-2xl font-medium text-gray-900 sm:mt-0 ">{test?.itemDetails?.itemDetailsName || "NA"}</dd>
                                    </div>
                                </dl>
                                <dl className="flex space-x-2 ml-4 mt-4">
                                    <dt className="text-sm font-medium">Price:</dt>
                                    <dd className="text-sm text-gray-900 sm:mt-0">{test?.price || "NA"}</dd>
                                </dl>
                                <dl className="flex space-x-2 ml-4 mt-2">
                                    <dt className="text-sm font-medium">Test Code:</dt>
                                    <dd className="text-sm text-gray-900 sm:mt-0">{test?.itemCode || "NA"}</dd>
                                </dl>
                                <dl className="flex space-x-2 ml-4 mb-4 mt-2">
                                    <dt className="text-sm font-medium">Specification:</dt>
                                    <dd className="text-sm text-gray-900 sm:mt-0 "><p>{test?.itemDetails?.itemDetailsSpecification || "NA"}</p></dd>
                                </dl>
                            </div>
                        ))
                    }
                </div>
            </div>
            <div>
                <Transition.Root show={deleteOrActivateDialog} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0 overflow-y-auto" initialFocus={cancelButtonRef}
                        onClose={() => {
                            setDeleteOrActivateDialog(false);
                            !selectedTest?.isTestDeleting ? changeActiveStatus(selectedTest?.itemId) : null
                        }}
                    >
                        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0"
                                enterTo="opacity-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                            </Transition.Child>

                            {/* This element is to trick the browser into centering the modal contents. */}
                            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                                &#8203;
                            </span>
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                enterTo="opacity-100 translate-y-0 sm:scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            >
                                <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                                    <div className="flex items-start justify-between p-3 border-b border-solid border-blueGray-200 rounded-t">
                                        <div className='flex'>
                                            <div
                                                className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 ${selectedTest?.isTestDeleting || selectedTest?.active ? 'bg-red-100' : 'bg-green-200'}  rounded-full sm:mx-0 sm:h-10 sm:w-10`}
                                            >
                                                {
                                                    selectedTest?.isTestDeleting
                                                        ?
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                        :
                                                        selectedTest?.active
                                                            ?
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                                            </svg>
                                                            :
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                            </svg>
                                                }
                                            </div>
                                            <h5 className="text-xl flex items-center ml-1 justify-center font-medium leading-normal text-gray-800">
                                                {selectedTest?.isTestDeleting ? "Delete Test" : selectedTest?.active ? "Deactivate Test" : "Activate Test"}
                                            </h5>
                                        </div>

                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 mt-1 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setDeleteOrActivateDialog(false);
                                                !selectedTest?.isTestDeleting ? changeActiveStatus(selectedTest?.itemId) : null
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                        Are you sure you want to {selectedTest?.isTestDeleting ? 'delete' : selectedTest?.active ? 'deactivate' : 'activate'} test <b>{selectedTest?.itemDetails?.itemDetailsName}</b>?
                                    </div>
                                    <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
                                        {
                                            selectedTest?.isTestDeleting
                                                ?
                                                <button
                                                    type="button"
                                                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                                                    onClick={() => deleteTest()}
                                                >
                                                    Delete
                                                </button>
                                                :
                                                selectedTest?.active
                                                    ?
                                                    <button
                                                        type="button"
                                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                                                        onClick={() => activateTest()}
                                                    >
                                                        Deactivate
                                                    </button>
                                                    : <button
                                                        type="button"
                                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm"
                                                        onClick={() => activateTest()}
                                                    >
                                                        Activate
                                                    </button>
                                        }

                                        <button
                                            type="button"
                                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                            onClick={() => {
                                                setDeleteOrActivateDialog(false)
                                                !selectedTest?.isTestDeleting ? changeActiveStatus(selectedTest?.itemId) : null
                                            }}
                                            ref={cancelButtonRef}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root >
            </div >
            <div>
                <Transition.Root show={editOrAddTestDialog} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0 overflow-y-auto" initialFocus={cancelButtonRef} onClose={() => setEditOrAddTestDialog(false)}>
                        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0"
                                enterTo="opacity-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                            </Transition.Child>

                            {/* This element is to trick the browser into centering the modal contents. */}
                            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                                &#8203;
                            </span>
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                enterTo="opacity-100 translate-y-0 sm:scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            >
                                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle w-4/12 ">
                                    <form className=" flex flex-col items-center justify-center  space-y-8 divide-y divide-gray-200 ">
                                        <div className="space-y-8 divide-y divide-gray-200 w-full">
                                            <div className="">
                                                <div className=" sm:ml-10 sm:mt-6 sm:mr-8 sm:mb-2">
                                                    <div className="flex justify-center items-center ">
                                                        <h3 className="text-2xl leading-6 font-medium text-gray-900">{selectedTest?.isTestEditing ? "Update Lab Test" : "New Lab Test"}</h3>
                                                    </div>

                                                </div>
                                                {/* <hr className="border border-gray-400 ml-10 mr-10" /> */}
                                                <div className="mt-6 w-full gap-y-6 gap-x-4 sm:grid-cols-4 sm:mr-10 sm:ml-10 sm:mb-10 space-y-3">
                                                    <div>
                                                        <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                                                            Service Type
                                                        </label>
                                                        <select
                                                            disabled
                                                            id="location"
                                                            name="location"
                                                            className="mt-1 w-10/12 block pl-3 pr-10 py-2 text-base capitalize text-gray-400 border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                                            defaultValue="Canada"
                                                        >
                                                            <option key={serviceType?.serviceTypeId} value="">{serviceType?.serviceTypeName ?? "NA"}</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                                                            Test Name<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <select
                                                            id="location"
                                                            name="location"
                                                            className="mt-1 w-10/12 block pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                                            onChange={(e) => setSelectedDiagnostic(e.target.value)}
                                                        >
                                                            <option>Please Select</option>
                                                            {diagnostics?.map((diagnostic: any) => (
                                                                <option key={diagnostic?.diagnosticsId} value={diagnostic}>{diagnostic["Test Name"]}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="sm:col-span-4">
                                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                                            Test Code<span className="text-red-700 text-base">*</span>
                                                        </label>
                                                        <input
                                                            id="itemcode"
                                                            name="itemcode"
                                                            type="text"
                                                            autoComplete="itemcode"
                                                            value={itemCode}
                                                            onChange={(e) => setItemCode(e.target.value)}
                                                            className="shadow-sm w-10/12 mt-1 focus:ring-indigo-500 focus:border-indigo-500 block sm:text-sm border-gray-300 rounded-md"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                                                            Location
                                                        </label>
                                                        <select
                                                            disabled
                                                            id="location"
                                                            name="location"
                                                            className="mt-1 block w-10/12 pl-3 pr-10 py-2 text-base capitalize text-gray-400 border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                                        >
                                                            <option key={loggedInUser?.decodedTokenInfo?.facility?.facilityId}>{loggedInUser?.decodedTokenInfo?.facility?.facilityName ?? "NA"}</option>
                                                        </select>
                                                    </div>
                                                    <div className="space-y-4 pt-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-6">
                                                        <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                                                            Status:
                                                        </label>
                                                        <div className="flex items-center">
                                                            <input
                                                                id="1"
                                                                name="notification-method"
                                                                type="radio"
                                                                defaultChecked
                                                                // onLoad={() => setActive(true)}
                                                                onClick={() => setActive(true)}
                                                                className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                                            />
                                                            <label htmlFor="1" className="ml-3 block text-sm font-medium text-gray-700">
                                                                Active
                                                            </label>
                                                        </div>
                                                        <div className="flex items-center">
                                                            <input
                                                                id="2"
                                                                name="notification-method"
                                                                type="radio"
                                                                onClick={() => setActive(false)}
                                                                className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                                            />
                                                            <label htmlFor="2" className="ml-3 block text-sm font-medium text-gray-700">
                                                                Inactive
                                                            </label>
                                                        </div>
                                                    </div>
                                                    {/* <div className="w-10/12 pt-6 flex space-x-3 ">
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditOrAddTestDialog(false)}
                                                            className="inline-flex items-center w-3/12 px-4 py-2 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="inline-flex items-center w-10/12 justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                        >
                                                            Add
                                                        </button>
                                                    </div> */}
                                                    <div className="w-10/12 pt-6 flex space-x-3 ">
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditOrAddTestDialog(false)}
                                                            className="inline-flex items-center justify-center w-1/2 px-4 py-2 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => addTest()}
                                                            className="inline-flex items-center w-1/2 justify-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                        >
                                                            Add
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root>
            </div>
        </div >
    )
}

export default LabTests
