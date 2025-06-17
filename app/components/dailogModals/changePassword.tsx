import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import NProgress from "nprogress";
import { Button, Input, Modal } from "antd";

import { useAppSelector } from "../../redux/hooks";
import { HTTP_METHODS } from "../../constants";
import configService from "../../config";

function ChangePasswordDialogModalComponent({ showModal, setShowModal }: any) {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const sendPasswordResetLink = async () => {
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
        toast.success(changePasswordResponse?.data);
        setIsEmailSent(true);
      }
    } catch (err) {
      NProgress.done();
      const message = "Error while sending link to email address";
      toast.error(message);
    }
  };
  return (
    <Modal title="Change Password" open={showModal} onCancel={() => setShowModal(false)} footer={null}>
      <div className="mx-auto p-2 border border-gray-300 rounded-md flex flex-col gap-2 text-center">
        <h1 className="text-lg m-0">
          {!isEmailSent
            ? "We will send you a reset link. 🔐"
            : "Reset link sent to your email address. 🔐"}
        </h1>
        {!isEmailSent && (<div className="flex gap-1">
            <label htmlFor="email-address" className="sr-only">
              Email address
            </label>
            <Input
              name="email"
              id="email-address"
              type="email"
              autoComplete="email"
              required
              className="rounded-md h-max font-semibold"
              placeholder="Enter your email"
              value={loggedInUser?.email}
              disabled={true}
            />
            <Button onClick={() => sendPasswordResetLink()} className="h-10 text-white font-semibold bg-blue-500 border-blue-500">Send</Button>
            </div>
        )}
      </div>
    </Modal>
  );
}

export default ChangePasswordDialogModalComponent;
