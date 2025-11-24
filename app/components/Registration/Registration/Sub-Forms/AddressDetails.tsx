import { useState } from "react";
import { Checkbox, CheckboxProps, Form, Input, Typography } from "antd";

import DebounceSelect from "../../../../common/DebounceSelect/DebounceSelect";
import iamService from "../../../../services/iam.service";
import { useWatch } from "antd/lib/form/Form";

const { Title } = Typography;

const AddressDetails = (props: any) => {
  const { scopes, loading, form } = props;
  const [pincodesList, setPincodesList] = useState<any[]>([]);

  async function fetchPinCodes(val: any) {
    if (val.length >= 3) {
      const pincodes: any = await iamService.getPostalLocations(val);
      setPincodesList([...pincodes?.data?.postal_locations]);
      return [
        ...pincodes?.data?.postal_locations.map((item: any) => ({
          ...item,
          value: item._id,
        })),
      ];
    } else {
      setPincodesList([]);
      return [];
    }
  }

  function renderEachItem(val: any) {
    if (val) {
      return (
        <div className="flex flex-col gap-1">
          <span className="text-md font-semibold">
            {val.localityName || "--"} - {val.pincode}
          </span>
          <span className="text-xs italic">
            {val.district || "--"}, {val.state || "--"}, {val.country || "--"}
          </span>
        </div>
      );
    }
    return "--";
  }
  let check: boolean = useWatch("isCurrentAddressPermanent", form);

  function handlePincodeSelection(val: any) {
    if (val) {
      const selectedAddress: any = pincodesList.find(
        (item: any) => item._id === val.value
      );
      form.setFieldsValue({
        tempPincode: selectedAddress.pincode,
        tempArea: selectedAddress.localityName,
        tempCity: selectedAddress.district,
        tempState: selectedAddress.state,
        tempCountry: selectedAddress.country,
      });
      if (check) {
        form.setFieldsValue({
          pincode: selectedAddress.pincode,
          area: selectedAddress.localityName,
          city: selectedAddress.district,
          state: selectedAddress.state,
          country: selectedAddress.country,
        });
      }
    } else {
      form.setFieldsValue({
        tempPincode: null,
        tempArea: null,
        tempCity: null,
        tempState: null,
        tempCountry: null,
      });
      if (check) {
        form.setFieldsValue({
          pincode: null,
          area: null,
          city: null,
          state: null,
          country: null,
        });
      }
    }
  }

  function handlePermPincodeSelection(val: any) {
    if (val) {
      const selectedAddress: any = pincodesList.find(
        (item: any) => item._id === val.value
      );
      form.setFieldsValue({
        pincode: selectedAddress.pincode,
        area: selectedAddress.localityName,
        city: selectedAddress.district,
        state: selectedAddress.state,
        country: selectedAddress.country,
      });
    } else {
      form.setFieldsValue({
        pincode: null,
        area: null,
        city: null,
        state: null,
        country: null,
      });
    }
  }

  function handleAddressSelection(e: any) {
    const isChecked = e.target.checked;

    if (isChecked) {
      // Get current temp address field values
      const tempAddress = form.getFieldsValue([
        "tempPincode",
        "tempArea",
        "tempCity",
        "tempState",
        "tempCountry",
      ]);

      // Set them into permanent address fields
      form.setFieldsValue({
        isCurrentAddressPermanent: true,
        pincode: tempAddress.tempPincode,
        area: tempAddress.tempArea,
        city: tempAddress.tempCity,
        state: tempAddress.tempState,
        country: tempAddress.tempCountry,
      });
    } else {
      // Clear permanent address fields
      form.setFieldsValue({
        isCurrentAddressPermanent: false,
        pincode: null,
        area: null,
        city: null,
        state: null,
        country: null,
      });
    }
  }

  return (
    <>
      <Title className="text-base border-b pb-1">
        Address for Communication<span className="text-red-500"> *</span>
      </Title>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="location" className="text-md font-normal">
            Location
          </label>
          <Form.Item name={"tempLocation"}>
            <Input
              className="rounded-md w-full"
              maxLength={64}
              id="location"
              placeholder="Enter Location"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="pincode" className="text-md font-normal">
            Pincode<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"tempPincode"}
            rules={[{ required: true, message: "Pincode is required" }]}
          >
            {/* <Input className="rounded-md w-full" id="pincode" placeholder="Search and Select Pincode" /> */}
            <DebounceSelect
              optionRender={renderEachItem}
              allowClear
              onChange={(e: any) => handlePincodeSelection(e)}
              noFoundContent={"No Pincodes Found"}
              className="w-full"
              placeholder="Search and Select Pincode"
              fetchOptions={fetchPinCodes}
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="area" className="text-md font-normal">
            Area<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"tempArea"}
            rules={[{ required: true, message: "Area is required" }]}
          >
            <Input
              className="rounded-md w-full"
              id="area"
              maxLength={32}
              placeholder="Enter Area"
            />
          </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="city" className="text-md font-normal">
            City / Village / District<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"tempCity"}
            rules={[{ required: true, message: "City is required" }]}
          >
            <Input
              className="rounded-md w-full"
              maxLength={32}
              id="city"
              placeholder="Enter City / Village / District"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="state" className="text-md font-normal">
            State / Province<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"tempState"}
            rules={[{ required: true, message: "State is required" }]}
          >
            <Input
              className="rounded-md w-full"
              maxLength={32}
              id="state"
              placeholder="Enter State / Province"
            />
          </Form.Item>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="country" className="text-md font-normal">
            Country<span className="text-red-500"> *</span>
          </label>
          <Form.Item
            name={"tempCountry"}
            rules={[{ required: true, message: "Country is required" }]}
          >
            <Input
              className="rounded-md w-full"
              maxLength={32}
              id="country"
              placeholder="Enter Country"
            />
          </Form.Item>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <Form.Item valuePropName="checked" name={"isCurrentAddressPermanent"}>
            <Checkbox onChange={(e: any) => handleAddressSelection(e)}>
              Permanent Address is same as Communication Address
            </Checkbox>
          </Form.Item>
        </div>
      </div>
      {!form.getFieldValue("isCurrentAddressPermanent") && (
        <>
          <Title className="text-base border-b pb-1">
            Permanent Address<span className="text-red-500"> *</span>
          </Title>
          <div className="grid grid-cols-3 gap-6">
            <div className="flex flex-col gap-1">
              <label htmlFor="location" className="text-md font-normal">
                Location
              </label>
              <Form.Item name={"location"}>
                <Input
                  className="rounded-md w-full"
                  maxLength={64}
                  id="location"
                  placeholder="Enter Location"
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="pincode" className="text-md font-normal">
                Pincode<span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"pincode"}
                rules={[{ required: true, message: "Pincode is required" }]}
              >
                <DebounceSelect
                  optionRender={renderEachItem}
                  allowClear
                  onChange={(e: any) => handlePermPincodeSelection(e)}
                  noFoundContent={"No Pincodes Found"}
                  className="w-full"
                  placeholder="Search and Select Pincode"
                  fetchOptions={fetchPinCodes}
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="area" className="text-md font-normal">
                Area<span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"area"}
                rules={[{ required: true, message: "Area is required" }]}
              >
                <Input
                  className="rounded-md w-full"
                  maxLength={32}
                  id="area"
                  placeholder="Enter Area"
                />
              </Form.Item>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div className="flex flex-col gap-1">
              <label htmlFor="city" className="text-md font-normal">
                City / Village / District
                <span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"city"}
                rules={[{ required: true, message: "City is required" }]}
              >
                <Input
                  className="rounded-md w-full"
                  id="city"
                  maxLength={32}
                  placeholder="Enter City / Village / District"
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="state" className="text-md font-normal">
                State / Province<span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"state"}
                rules={[{ required: true, message: "State is required" }]}
              >
                <Input
                  className="rounded-md w-full"
                  maxLength={32}
                  id="state"
                  placeholder="Enter State / Province"
                />
              </Form.Item>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="country" className="text-md font-normal">
                Country<span className="text-red-500"> *</span>
              </label>
              <Form.Item
                name={"country"}
                rules={[{ required: true, message: "Country is required" }]}
              >
                <Input
                  className="rounded-md w-full"
                  maxLength={32}
                  id="country"
                  placeholder="Enter Country"
                />
              </Form.Item>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default AddressDetails;
