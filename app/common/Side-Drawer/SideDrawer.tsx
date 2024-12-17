import React, { ReactNode } from "react";
import { Drawer, DrawerProps } from "antd";

interface SideDrawerProps extends DrawerProps {
  loading?: boolean; // Add custom props if necessary
  setOpen?: (open: boolean) => void; // Example for custom logic handling
  children?: ReactNode;
}

const SideDrawerComponent: React.FC<SideDrawerProps> = ({ open, loading, setOpen, children, ...rest }) => {

  return (
    <Drawer
      closable
      destroyOnClose
      placement="right"
      open={open}
      loading={loading}
      onClose={() => setOpen?.(false)}
      {...rest}
    >
      {children}
    </Drawer>
  );
};

export default SideDrawerComponent;
