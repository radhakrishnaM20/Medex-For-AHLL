import { forwardRef, useImperativeHandle, useState } from "react";
import { AutoComplete } from "antd";

import iamService from "../../../../../services/iam.service";

import "antd/dist/antd.css";

type AddressFieldsType = {
  label: string;
  value: string;
};

const PinCodeComponent = forwardRef((props: any, ref: any) => {
  const { setValue } = props;
  // component variables
  const [pincode, setPincode] = useState<string>("");
  const [locationData, setLocationData] = useState<any[]>([]);
  const [pincodeData, setPincodeData] = useState<any[]>([]);
  const addressFields: AddressFieldsType[] = [
    { label: "pincode", value: "pincode" },
    { label: "area", value: "localityName" },
    { label: "city", value: "district" },
    { label: "state", value: "state" },
    { label: "country", value: "country" },
  ];

  // Expose the setValue function to the parent component
  useImperativeHandle(ref, () => ({
    updateValue(newValue: string) {
      setPincode(newValue);
    },
  }));

  const setAddressInfo = (data: any): void => {
    addressFields.forEach((field: any) => {
      setValue(field.label, "");
    });
    let findlocation = pincodeData.find(
      (item: any) => item.localityName === data
    );
    addressFields.forEach((field: any) => {
      setValue(field.label, findlocation[field.value]);
    });
  };

  async function getAddressByPincode(e: any): Promise<void> {
    setPincode(e);
    await iamService.getPostalLocations(e).then((response: any) => {
      let data = response?.data?.postal_locations;
      setPincodeData(data ?? []);
      if (data.length > 0) {
        data = data.map((item: any) => ({
          label: `${item.localityName} - ${item.district}`,
          value: `${item.localityName}`,
        }));
      }
      setLocationData(data ?? []);
    });
  }

  function handleClear() {
    addressFields.forEach((field: any) => {
      setValue(field.label, "");
    });
  }

  return (
    <AutoComplete
      options={locationData}
      className="w-full"
      value={pincode}
      style={{ width: 200 }}
      onSearch={(text) => getAddressByPincode(text)}
      placeholder="Enter Pincode"
      onSelect={(value) => setAddressInfo(value)}
      allowClear={true}
      onClear={handleClear}
    />
  );
});

export default PinCodeComponent;
