import { FC, ReactNode } from 'react';
import { Modal, ModalProps } from 'antd';

interface CustomModalProps extends ModalProps {
  loading?: boolean; // Optional custom loading prop
  setOpen?: (open: boolean) => void; // Custom handler
  children?: ReactNode; // Content for the Modal
}

const ModalComponent: FC<CustomModalProps> = ({ open, loading, setOpen, children, ...rest }) => {

  return (
    <Modal
      open={open}
      confirmLoading={loading}
      onCancel={() => setOpen?.(false)}
      {...rest}
    >
      {children}
    </Modal>
  );
};

export default ModalComponent;
