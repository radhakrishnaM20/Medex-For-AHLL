import { useState } from "react";
import axios from "axios";
import { message, Modal } from "antd";
import NProgress from "nprogress";

import { useAppSelector } from "../../redux/hooks";
import { HTTP_METHODS } from "../../constants";
import configService from "../../config";

import "antd/dist/antd.css";

function ChangePasswordDialogModalComponent({ showModal, setShowModal }: any) {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const sendPasswordResetLink = async (event: any) => {
    event.preventDefault();
    let email = event.target.elements.email?.value;
    if (loggedInUser?.email !== email) {
      return message.error("Entered email is not matched with yours.", 2);
    }
    const data = {
      client_id: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID,
      email: loggedInUser?.email,
      connection: configService.getAuth0Connection(),
    };
    try {
      NProgress.start();
      const changePasswordResponse = await axios({
        method: HTTP_METHODS.POST,
        url: `https://${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}/dbconnections/change_password`,
        data,
      });
      NProgress.done();
      if (changePasswordResponse.status === 200) {
        message.success(changePasswordResponse?.data, 2);
        setIsEmailSent(true);
      }
    } catch (err) {
      NProgress.done();
      message.error(`Error while sending link to email address.`, 2);
    }
  };
  return (
    <Modal
      open={showModal}
      title={`Change Password`}
      onCancel={() => setShowModal(false)}
      footer={null}
    >
      <div>
        <h1 className="text-base italic m-0">
          {!isEmailSent
            ? "We will send you a reset link to the mail. 🔐"
            : "Reset link sent to your email address. 🔐"}
        </h1>
        {!isEmailSent && (
          <form className="mt-2 sm:flex" onSubmit={sendPasswordResetLink}>
            <label htmlFor="email-address" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full px-2 py-1 placeholder-gray-500 border-[#0081a0] rounded-md"
              style={{ background: "rgb(232 232 232)" }}
              placeholder="Enter your email"
              value={loggedInUser?.email}
              disabled={true}
            />
            <div className="mt-3 rounded-md shadow sm:mt-0 sm:ml-3 sm:flex-shrink-0">
              <button
                type="submit"
                className="rounded-md bg-[#fdba31] border-[#fdba31] text-white font-semibold flex justify-center items-center w-16 p-2"
              >
                Send
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}

export default ChangePasswordDialogModalComponent;
