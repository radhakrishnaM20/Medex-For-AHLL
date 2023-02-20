import { Fragment, useRef, useState } from "react";
import { Transition, Dialog } from "@headlessui/react";
import { useAppSelector } from "../../redux/hooks";
import axios from "axios";
import { HTTP_METHODS } from "../../constants";
import { toast } from "react-toastify";
import NProgress from "nprogress";
import configService from "../../config";

function ChangePasswordDialogModalComponent({ showModal, setShowModal }: any) {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const cancelButtonRef = useRef(null);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const onClose = () => {
    console.log("dialog modal closed");
  };

  const sendPasswordResetLink = async (event: any) => {
    event.preventDefault();
    let email = event.target.elements.email?.value;
    // console.log({email});
    if (loggedInUser?.email !== email) {
      return toast.error("Sorry! Entered email is not matched with yours.");
    }
    const data = {
      client_id: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
      email: loggedInUser?.email,
      connection: configService.getAuth0Connection(),
    };
    // console.log('change password method called',data)
    try {
      NProgress.start();
      const changePasswordResponse = await axios({
        method: HTTP_METHODS.POST,
        url: `https://${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}/dbconnections/change_password`,
        data,
      });
      NProgress.done();
      console.log({ changePasswordResponse });
      if (changePasswordResponse.status === 200) {
        // We've just sent you an email to reset your password.
        toast.success(changePasswordResponse?.data);
        setIsEmailSent(true);
      }
    } catch (err) {
      NProgress.done();
      const message = "Error while sending link to email address";
      console.log(message, err);
      toast.error(message);
    }
  };
  return (
    <Transition.Root show={showModal} as={Fragment}>
      <Dialog
        as="div"
        className=""
        style={{ width: "200px" }}
        initialFocus={cancelButtonRef}
        onClose={onClose}
      >
        {/* "flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0" */}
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
          <span
            className="hidden sm:inline-block sm:align-middle sm:h-screen"
            aria-hidden="true"
          >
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
            <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none">
              <div className="relative w-1/4 my-6 mx-auto max-w-3xl">
                {/*content*/}
                <div className="border-0 rounded-lg shadow-lg relative flex flex-col w-full bg-white outline-none focus:outline-none">
                  {/*header*/}
                  <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t bg-surface">
                    <h5 className="text-xl font-medium leading-normal text-gray-800">
                      Change Password
                    </h5>
                    <button
                      type="button"
                      className="btn-close box-content w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                      onClick={() => setShowModal(false)}
                    >
                      {" "}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                  {/*body*/}
                  <div className="mx-auto py-1 px-1 sm:px-4 lg:py-8 lg:px-8">
                    {/* className=' font-medium text-primary mt-2 mb-6' */}
                    <h1 className="text-primary mt-2 mb-6">
                      {!isEmailSent
                        ? "We will send you reset link. 🔐"
                        : "Reset link sent to your email address. 🔐"}
                    </h1>
                    {!isEmailSent && (
                      <form
                        className="mt-8 sm:flex"
                        onSubmit={sendPasswordResetLink}
                      >
                        <label htmlFor="email-address" className="sr-only">
                          Email address
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          className="w-full px-2 py-1 placeholder-gray-500 focus:ring-indigo-500 focus:border-indigo-500 sm:max-w-xs border-indigo-300 rounded-md"
                          style={{ background: "#e6e1e1" }}
                          placeholder="Enter your email"
                          value={loggedInUser?.email}
                          disabled={true}
                        />
                        <div className="mt-3 rounded-md shadow sm:mt-0 sm:ml-3 sm:flex-shrink-0">
                          <button
                            type="submit"
                            className="w-full flex items-center justify-center px-5 py-2 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            Send
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                  {/*footer*/}
                </div>
              </div>
            </div>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

export default ChangePasswordDialogModalComponent;
