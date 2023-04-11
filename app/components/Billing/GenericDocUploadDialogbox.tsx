import { Dialog, Transition } from "@headlessui/react";

import { Fragment, useState } from "react";
// import EmiDialog from "./EmiDialog";
import moment from "moment";
import GenericDocUpload from "./GenericDocUpload";
import GenericDocumentsUpload from "./GenericDocumentsUpload";
import ordersService from "../../services/orders.service";
// import AlertMesseages from "../Camp/SingleRegistration";
import DailogBox from "./DailogBox";

const GenericDocUploadDialogbox = ({
    showUploadDialog,
    setShowUploadDialog,
    ApiData,
    setApiSchemaData,
    updateOrderInfo,
}: any) => {

    const [genericDocs, setGenericDocs] = useState([]); 
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [titleDataValue, setTitleDatavalue] = useState("");
    const [open, setOpen] = useState(false);
    const [route, setRoute] = useState("");
    const submitHandler = () => {
        console.log(genericDocs, "check docs")
        if(genericDocs.length <= 0){
            console.log(genericDocs.length, "check length")
            setShowAlert(true)
            setAlertMessage("Please select documents.")
        }
        // const docs: any = [];
        //  genericDocs.map((doc: any) => {
        //     ApiData.genericDocumentsUpload.push({
        //         url: doc?.url,
        //         documentName: doc?.documentName,
        //     }) 
        // });

        // if(ApiData?.genericDocumentsUpload?.length > 0 ){
        //     docs?.map((doc: any)=> {
        //         ApiData?.genericDocumentsUpload?.push(doc)
        //     } )
        // }
        // else {
        //     ApiData.genericDocumentsUpload = docs;
        // }
        ApiData.genericDocumentsUpload = genericDocs;
        console.log(ApiData, "check docs2" )
        setApiSchemaData(ApiData)
        setShowUploadDialog(false)
        updateOrderInfo()
        setGenericDocs([])
        setTitleDatavalue("Updated Successfully");
        setOpen(true);
    }
    

    
    
    // ApiData.sponsorInfo = sponsorSchema
    return (
        <>
         <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
          routingPath={route}
        />
      </div>
        <Transition.Root show={showUploadDialog} as={Fragment}>
            <Dialog as="div" className="relative z-10" onClose={setShowUploadDialog}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                </Transition.Child>

                <div className="fixed z-10 inset-0 overflow-y-auto">
                    <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            
                            <Dialog.Panel className="w-96 overflow-y-scroll relative bg-white rounded-lg pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-full">
                                <div className="bg-surface w-full py-4 pl-5">Upload Documents</div>
                                <div>
                                    <div className="mt-3 text-center sm:mt-5">
                                        <Dialog.Title
                                            as="h3"
                                            className="text-lg leading-6 font-medium text-gray-900"
                                        >
                                            <div>
                                             <GenericDocumentsUpload
                                             genericDocs = {genericDocs}
                                             setGenericDocs = {setGenericDocs}
                                             ApiData={ApiData}
                                             setApiSchemaData={setApiSchemaData}
                                             />
                                            </div>
                                        </Dialog.Title>
                                    </div>
                                </div>
                                <div className="mt-5 ml-5 sm:mt-6 mr-5">
                                    <button
                                        type="button"
                                        className=
                                            "w-full mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        onClick={() => submitHandler() }
                                    >
                                        Submit
                                    </button>
                                </div>
                               

                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>

                
            </Dialog>
           
        </Transition.Root>
        <DailogBox
            open={showAlert}
            setOpen={setShowAlert}
            titleDataValue={alertMessage}
            />
        </>
    );
};
export default GenericDocUploadDialogbox;

// export default GenericDocUploadDialogbox