/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import ordersService from "../../services/orders.service";
import EditTemplate from "./EditTemplate";
import MedexCombobox from "../../utilities/combobox";
import AlertMesseages from "../Billing/AlertMesseages";

export default function EditTemplateModal({
  open,
  setOpen,
  templateInfo,
  setTemplateInfo,
  getTemplate,
}: any) {
  const cancelButtonRef = useRef(null);
  const [data1, setData1] = useState<any>("");
  const [selectedFacilityList, setSelectedFacilityList] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const[editedTemplateName,setEditedTemplateName] = useState("");

  const submitHandler = async () => {
    let facilities: any = selectedFacilityList.filter((item: any) => item !== "1");
    facilities = facilities.map((item: any) => { return { facilityId: item } });
    let tempInfo: any = {
      templateId: templateInfo?.templateId,
      departmentInfo: templateInfo?.departmentInfo,
      templateName: editedTemplateName ? editedTemplateName :templateInfo?.templateName,
      templateContent: data1,
      facilities: [...facilities],
      changeLog: [],
      isActive: true,
    };

    await ordersService.createTemplate(tempInfo).then((res: any) => {
      // console.log("creating template", res, tempInfo);
    });

    getTemplate();

    setOpen(false);
    setAlertMessage("Updated Template succefully...");
    setShowAlert(true);
    setIsChecked(false);

    // departmentName = "none"
    // setData1("")
    // setTemplateName("")
  };

  return (
    <div>
      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={setOpen}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-secondary-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed z-10 inset-0 overflow-y-auto">
            <div className="flex items-end sm:items-center justify-center p-4 text-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel
                  className="relative bg-onPrimary rounded-lg text-left overflow-hidden shadow-xl transform 
              transition-all sm:my-8 sm:max-w-5xl lg:w-full"
                >
                  <div className="bg-onPrimary px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center sm:mt-0 sm:ml-2 sm:text-left">
                        <Dialog.Title
                          as="h3"
                          className="text-lg leading-6 font-medium text-gray-900"
                        >
                          Edit Template
                        </Dialog.Title>
                      </div>
                    </div>
                  </div>

                  <EditTemplate
                    templateInfo={templateInfo}
                    setTemplateInfo={setTemplateInfo}
                    data1={data1}
                    setData1={setData1}
                    selectedFacilityList={selectedFacilityList}
                    setSelectedFacilityList={setSelectedFacilityList}
                    setShowAlert={setShowAlert}
                    setAlertMessage={setAlertMessage}
                    isChecked={isChecked}
                    setIsChecked={setIsChecked}
                    editedTemplateName={editedTemplateName}
                    setEditedTemplateName={setEditedTemplateName}
                  />
                  

                  <div className="bg-secondary-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <div>
                      <button
                        onClick={() => submitHandler()}
                        className="w-full inline-flex justify-center rounded-md border border-transparent 
                    shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white hover:bg-primary-600 
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400 sm:ml-3 sm:w-auto 
                    sm:text-sm"
                      >
                        Update
                      </button>
                    </div>
                    <button
                      type="button"
                      className="w-full inline-flex justify-center rounded-md border border-transparent 
                    shadow-sm px-4 py-2 bg-primary-500 text-base font-medium text-white 
                    hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 
                    focus:ring-primary-400 sm:ml-3 sm:w-auto sm:text-sm"
                      onClick={() => setOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <div>
        <AlertMesseages
          message={alertMessage}
          open={showAlert}
          setOpen={setShowAlert}
        />
      </div>
    </div>
  );
}
