import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XIcon } from "@heroicons/react/outline";
import { PatientTypeTags } from "../../models/medexUser";
import usersService from "../../services/users.service";
import Loader from "../Billing/Loader";
import DailogBox from "../Registration/DailogBox";

export default function CustomerFeedbackSlider({
  show,
  setShow,
  medexUser,
  setMedexUser,
}: any) {
  const [openDialogbox, setOpenDialogbox] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [titleDataValue, setTitleDataValue] = useState<string>("");
  const [feedbackOptions, setFeedbackOptions] = useState<any[]>([]);
  const [selectedFeedback, setSelectedFeedback] = useState<any[]>([]);

  const close = () => {
    setShow(false);
  };

  // Initialize feedback options
  const initializeFeedbackOptions = () => {
    const options = [
      {
        id: PatientTypeTags.GREEDY,
        title: PatientTypeTags.GREEDY,
        description: "Greedy customer",
        src: "/customerType/greedy.png",
      },
      {
        id: PatientTypeTags.ARROGANT,
        title: PatientTypeTags.ARROGANT,
        description: "Arrogant customer",
        src: "/customerType/arrogant.png",
      },
      {
        id: PatientTypeTags.HAPPY,
        title: PatientTypeTags.HAPPY,
        description: "Happy customer",
        src: "/customerType/happy.png",
      },
      {
        id: PatientTypeTags.RICH,
        title: PatientTypeTags.RICH,
        description: "Rich customer",
        src: "/customerType/rich.png",
      },
    ];
    setFeedbackOptions(options);
  };

  // Handle checkbox changes
  const checkboxHandler = (e: any, option: any) => {
    const isChecked = e.target.checked;
    const updatedFeedback = isChecked
      ? [...selectedFeedback, option]
      : selectedFeedback.filter((item) => item.id !== option.id);

    setSelectedFeedback(updatedFeedback);

    // Update feedback for medexUser
    medexUser.appUserInfo.fdeFeedback = updatedFeedback;
    setMedexUser({ ...medexUser }); // Make sure to update state immutably
  };

  // Handle form submission
  const submitHandler = async () => {
    setLoading(true);
    try {
      await usersService.addUser(medexUser);
      setTitleDataValue("Updated Feedback Successfully");
      setOpenDialogbox(true);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setTitleDataValue("Failed to update feedback");
    } finally {
      setLoading(false);
      close();
    }
  };

  // Use effect to populate selected feedback when medexUser changes
  useEffect(() => {
    initializeFeedbackOptions();

    // Update selected feedback based on medexUser appUserInfo
    if (medexUser?.appUserInfo?.fdeFeedback) {
      setSelectedFeedback(medexUser.appUserInfo.fdeFeedback);
    }
  }, [medexUser]);

  return (
    <div>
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
          onClose={close}
        >
          <div className="fixed inset-0" />

          <div className="fixed inset-0 overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
              <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full rounded-lg pl-10">
                <Transition.Child
                  as={Fragment}
                  enter="transform transition ease-in-out duration-500 sm:duration-700"
                  enterFrom="translate-x-full"
                  enterTo="translate-x-0"
                  leave="transform transition ease-in-out duration-500 sm:duration-700"
                  leaveFrom="translate-x-0"
                  leaveTo="translate-x-full"
                >
                  <Dialog.Panel className="pointer-events-auto w-screen max-w-xl">
                    <div className="flex h-full flex-col w-full overflow-y-scroll bg-white shadow-xl">
                      <div className="bg-surface py-6 px-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                            Feedback
                          </Dialog.Title>
                          <button
                            type="button"
                            className="btn-close box-content w-6 h-6 p-1 text-gray-900 border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                            onClick={close}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-7 w-6"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="3"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div className="pl-5">
                        <fieldset className="space-y-5">
                          <div className="relative flex items-start grid grid-rows-2">
                            {feedbackOptions.map((option) => (
                              <div key={option.id} className="relative flex items-start px-2 py-2">
                                <div className="flex h-5 items-center">
                                  <input
                                    value={option.title}
                                    id={option.id}
                                    name={option.title}
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    onChange={(e) => checkboxHandler(e, option)}
                                    checked={selectedFeedback.some((item) => item.id === option.id)}
                                  />
                                </div>
                                <img
                                  className="h-6 w-auto px-1 ml-2"
                                  src={option.src}
                                  alt={option.title}
                                />
                                <div className="ml-1 text-l">
                                  <label htmlFor={option.title} className="font-medium text-gray-700">
                                    {option.title}
                                  </label>
                                </div>
                              </div>
                            ))}
                          </div>
                        </fieldset>

                        <button
                          type="button"
                          onClick={submitHandler}
                          className="mt-5 ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-3 py-1 text-md font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        >
                          Submit
                        </button>

                        {loading && (
                          <div className="mb-8 ml-4">
                            <Loader />
                          </div>
                        )}
                      </div>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Dialog Box for success or failure */}
      <DailogBox
        open={openDialogbox}
        setOpen={setOpenDialogbox}
        titleDataValue={titleDataValue}
      />
    </div>
  );
}
