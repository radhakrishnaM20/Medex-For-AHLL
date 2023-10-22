//@ts-nocheck
/* This example requires Tailwind CSS v2.0+ */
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
  // setCustomerType,
  // customerType,
  medexUser,
  setMedexUser,
}: any) {
  const [openDialogbox, setOpenDialogbox] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [titleDataValue, setTitleDataValue] = useState("");
  const [feedback, setFeedback] = useState([]);

  const close = () => {
    setShow(false);
  };

  let feedBackOptions = [
    {
      id: PatientTypeTags.GREEDY,
      title: PatientTypeTags.GREEDY,
      description: "greedy customer",
      src: "/customerType/greedy.png",
      isChecked: false,
      //   current: false, //true
    },
    {
      id: PatientTypeTags.ARROGANT,
      title: PatientTypeTags.ARROGANT,
      description: "Arrogant customer",
      src: "/customerType/arrogant.png",
      isChecked: false,
      //   current: false,
    },
    {
      id: PatientTypeTags.HAPPY,
      title: PatientTypeTags.HAPPY,
      description: "Happy customer",
      src: "/customerType/happy.png",
      isChecked: false,
      //   current: false,
    },
    {
      id: PatientTypeTags.RICH,
      title: PatientTypeTags.RICH,
      description: "Happy customer",
      src: "/customerType/rich.png",
      isChecked: false,
      //   current: false,
    },
  ];

  const [selectedFeedback, setSelectedFeedback] = useState([]);

  const checkboxHandler = (e, options) => {
    // alert(JSON.stringify(options));
    // console.log("feedback fde3", options, feedback);
    if (e.target.checked) {
      if (
        selectedFeedback?.filter((chkItems: any) => chkItems?.id === options.id)
          ?.length > 0
      ) {
        // console.log(selectedFeedback, options, "feedback fde2");
        selectedFeedback?.map((items: any) => {
          if (items?.id === options?.id) {
            items.isChecked = true;
          }
        });
      } else {
        // console.log(selectedFeedback, options, "feedback fde");
        options.isChecked = true;
        // setSelectedFeedback({ selectedFeedback:  options })
        if (selectedFeedback === null || selectedFeedback === undefined) {
          setSelectedFeedback((selectedFeedback) => [
            selectedFeedback,
            options,
          ]);
          // console.log(selectedFeedback, "feedback...");
        } else {
          selectedFeedback.push(options);
        }
        setSelectedFeedback({ ...selectedFeedback });
      }
      // console.log(selectedFeedback, "feedback");
      setSelectedFeedback([...selectedFeedback]);
    } else {
      selectedFeedback?.map((items: any) => {
        if (items?.id === options?.id) {
          items.isChecked = false;
        }
      });
      setSelectedFeedback([...selectedFeedback]);
    }
    feedback?.map((medexFeedback: any) => {
      if (medexFeedback?.id === options?.id) {
        medexFeedback.isChecked = e.target.checked;
      }
    });
    // console.log(feedback, selectedFeedback, "check result");

    setFeedback([...feedback]);
    // console.log(e.target.value, options, "checked value");

    medexUser.appUserInfo.fdeFeedback = selectedFeedback?.filter(
      (selItems: any) => selItems?.isChecked === true
    );
    setMedexUser(medexUser);
  };

  const submitHandler = async (e) => {
    setLoading(true)
    // console.log(medexUser, "selected feedback");
    await usersService.addUser(medexUser);
    // feedback.map((fedback: any) => {
    //   if (fedback?.isActive === true) {
    //     customerType.push(fedback);
    //   }
    // });
    // setCustomerType([...customerType]);
    setLoading(false)
    close();
    setOpenDialogbox(true);
    setTitleDataValue("Updated Feedback Successfully");
  };

  useEffect(() => {
    feedBackOptions?.map((feedback: any) => {
      let tempFeedback = medexUser?.appUserInfo?.fdeFeedback?.filter(
        (medexFeedback: any) => medexFeedback?.id === feedback?.id
      );
      feedback.isChecked = tempFeedback?.length > 0 ? true : false;
      // console.log(
      //   "checked val temp",
      //   medexUser?.appUserInfo?.fdeFeedback,
      //   tempFeedback,
      //   feedback
      // );
    });
    setFeedback(feedBackOptions);
    if (
      medexUser?.appUserInfo?.fdeFeedback != undefined &&
      medexUser?.appUserInfo?.fdeFeedback != null
    ) {
      setSelectedFeedback(medexUser?.appUserInfo?.fdeFeedback);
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
          onClose={() => {
            close();
          }}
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
                  <Dialog.Panel className="pointer-events-auto w-screen max-w-xl ">
                    <div className="flex h-full flex-col w-full overflow-y-scroll bg-white  shadow-xl">
                      <div className="bg-surface  py-6 px-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          <Dialog.Title className="text-lg font-medium text-gray-900 uppercase">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">
                               Feedback
                            </h3>
                          </Dialog.Title>
                          <div className="ml-3 flex h-7 items-center">
                            {/* <button
                              type="button"
                              className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                              onClick={() => close()}
                            >
                              <span className="sr-only">Close panel</span>
                              <XIcon className="h-6 w-6" aria-hidden="true" />
                            </button> */}
                            <button
                              type="button"
                              className="btn-close box-content w-6 h-6 p-1 text-gray-900 border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                              onClick={() => close()}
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
                      </div>
                      <div className="pl-5">
                        <fieldset className="space-y-5">
                          <legend className="sr-only">Notifications</legend>

                          <div className="relative flex items-start grid grid-rows-2">
                            {feedback?.map((options: any,idx:any) => (
                              <div key={options} className="relative flex items-start px-2 py-2">
                                <div className="flex h-5 items-center">
                                  <input
                                    value={options?.title}
                                    id={options?.id}
                                    aria-describedby="greedy-description"
                                    name={options?.title}
                                    type="checkbox"
                                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    onClick={(e) => checkboxHandler(e, options)}
                                    checked={options?.isChecked}
                                  />
                                </div>
                                <img
                                  className="h-6 w-auto px-1 ml-2"
                                  src={options.src}
                                  alt="AHLL"
                                />

                                <div className="ml-1 text-l">
                                  <label
                                    htmlFor="greedy"
                                    className="font-medium text-gray-700"
                                  >
                                    {options.title}
                                  </label>
                                </div>
                              </div>
                            ))}
                          </div>
                        </fieldset>
                        <button
                          value="submit"
                          onClick={(e) => {
                            submitHandler(e);
                          }}
                          className="mt-5 ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-3 py-1 text-md font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        >
                          Submit
                        </button>
                        {loading ? (
                        <div className="mb-8 ml-4">
                          <Loader />
                        </div>
                      ) : null}
                      </div>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
      <DailogBox
        open={openDialogbox}
        setOpen={setOpenDialogbox}
        titleDataValue={titleDataValue}
      />
    </div>
  );
}
