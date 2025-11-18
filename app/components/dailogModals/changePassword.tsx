import { message, Modal } from "antd";
import iamService from "../../services/iam.service";

const ChangePasswordDialogModalComponent = (props: any) => {
  const { showModal, setShowModal } = props;

  async function resetPassword() {
    try {
      const result = await iamService.resetPassword();
      if (result) {
        setShowModal(false);
        localStorage.clear();
        window.location.replace(result.data);
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    }
  };

  return (
    <Modal okText="Yes" cancelText="No" onOk={() => resetPassword()} cancelButtonProps={{ className: "rounded-md font-semibold text-gray-900 border-gray-300" }} okButtonProps={{ className: "rounded-md bg-green-600 border-green-600 font-semibold" }} open={showModal} onCancel={() => setShowModal(false)} title="Password Reset">
      <h1>Are you sure you want to Reset the Password?</h1>
      <p>This action cannot be undone.</p>
    </Modal>
  )
};

export default ChangePasswordDialogModalComponent;
