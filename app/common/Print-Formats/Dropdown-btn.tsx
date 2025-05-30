import React from "react";
import { Dropdown } from "antd";
import { DownOutlined } from "@ant-design/icons";

// Available formats
const formatOptions = [
  { key: "1", label: "A4 Portrait", value: "A4 portrait" },
  // { key: "2", label: "A4 Landscape", value: "A4 landscape" },
  // { key: "3", label: "A5 Portrait", value: "A5 portrait" },
  { key: "4", label: "A5 Landscape", value: "A5 landscape" },
];

const PrintInvoiceButton = (props: any) => {
  const { predefinedFormat, orderId, authToken, facilityId } = props;

  const handleRoute = (format: any) => {
    const path = formatToRoute(format);
    window.open(path);
  };

  const formatToRoute = (format: string) => {
    // Create route like /print-invoice/a4-portrait
    const params: any = new URLSearchParams();
    // Append parameters only if they exist
    if (orderId) params.append("orderId", orderId);
    if (authToken) params.append("authToken", authToken);
    if (facilityId) params.append("facilityId", facilityId);
    if (format) params.append("format", encodeURIComponent(format));
    // Build the request URL with query parameters
    const queryString = params.toString() ? `?${params.toString()}` : "";
    return `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/invoicePdf${queryString}`;
  };

  const formatMenu = {
    items: formatOptions.map((format: any) => ({
      key: format.key,
      label: format.label,
      value: format.value,
    })),
    onClick: ({ key }: any) => {
      let find: any = formatOptions.find((item: any) => item.key === key);
      handleRoute(find.value);
    },
  };

  return (
    <Dropdown.Button
      menu={formatMenu}
      className="custom-print rounded-md"
      onClick={() => handleRoute(predefinedFormat)} // Main button click
      type="primary"
      icon={<DownOutlined />}
    >
      Print Invoice
    </Dropdown.Button>
  );
};

export default PrintInvoiceButton;
