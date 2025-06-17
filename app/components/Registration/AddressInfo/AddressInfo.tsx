import { useEffect, useState } from "react";
import { Checkbox, Collapse, Form, Input, Skeleton } from "antd";

import DebounceSelect from "../../../common/DebounceSearch/DebounceSearch";
import iamService from "../../../services/iam.service";

const { Panel } = Collapse;
const AddressInfo = (props: any) => {
  const { form, loading } = props;
  const [showPAddress, setShowPAddress] = useState<boolean>(false);
  const checkPAddress: boolean = Form.useWatch(
    "isCurrentAddressPermanent",
    form
  );
  const [activeCodes, setActiveCodes] = useState<any>({
    tempCodes: [],
    codes: [],
  });

  useEffect(() => {
    setShowPAddress(checkPAddress);
  }, [checkPAddress]);

  async function fetchOptions(data: string, type: string): Promise<any[]> {
    try {
      if (data.length > 5) {
        let result: any = await iamService.getPostalLocations(data);
        let codes: any = result.data.postal_locations;
        setActiveCodes((prevState: any) => ({ ...prevState, [type]: codes }));
        codes = codes.map((item: any) => {
          return {
            key: item._id,
            label: item.pincode,
            value: item.localityName,
          };
        });
        return codes;
      } else {
        setActiveCodes((prevState: any) => ({ ...prevState, [type]: [] }));
        return [];
      }
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }

  function handlePinCodeClear(type: string) {
    if (type === "tempCodes") {
      const fieldsToClear = [
        "tempArea",
        "tempCity",
        "tempState",
        "tempCountry",
      ];
      fieldsToClear.forEach((field) => form.setFieldValue(field, ""));
    } else {
      const fieldsToClear = ["area", "city", "state", "country"];
      fieldsToClear.forEach((field) => form.setFieldValue(field, ""));
    }
  }

  function handlePinCodeSelect(type: string, e: any) {
    if (type === "codes") {
      let item: any = activeCodes[type].find(
        (child: any) => child._id === e.key
      );
      const fieldsToSet: string[] = [
        "pincode",
        "area",
        "city",
        "state",
        "country",
      ];
      const keysNames: string[] = [
        "pincode",
        "localityName",
        "district",
        "state",
        "country",
      ];
      fieldsToSet.forEach((field: any, index: number) =>
        form.setFieldValue(field, item[keysNames[index]])
      );
    } else {
      let item: any = activeCodes[type].find(
        (child: any) => child._id === e.key
      );
      const fieldsToSet: string[] = [
        "tempPincode",
        "tempArea",
        "tempCity",
        "tempState",
        "tempCountry",
      ];
      const keysNames: string[] = [
        "pincode",
        "localityName",
        "district",
        "state",
        "country",
      ];
      fieldsToSet.forEach((field: any, index: number) =>
        form.setFieldValue(field, item[keysNames[index]])
      );
    }
  }

  function renderPinValue(item: any, type: string) {
    if (item) {
      let filter = activeCodes?.[type].find(
        (child: any) => child.localityName === item.value
      );
      return (
        <div className="flex flex-col space-y-2">
          <span className="text-base font-semibold text-gray-800">
            {filter.pincode}
          </span>
          <span className="text-sm text-gray-600">
            <strong>Area:</strong> {filter.localityName}
          </span>
          <span className="text-sm text-gray-600">
            <strong>City:</strong> {filter.district}
          </span>
          <span className="text-sm text-gray-600">
            <strong>State:</strong> {filter.state}
          </span>
        </div>
      );
    }
    return <></>;
  }

  return (
    <Collapse defaultActiveKey={["1"]} className="mb-4">
      <Panel header="Address Details" key="1">
          <div className="text-base text-gray-700 border-b">Present Address</div>
          <div className="grid grid-cols-3 gap-4">
            <Form.Item
              name={"tempLocation"}
              label={"Location"}
              rules={[
                {
                  pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/,
                  message: "Location is not valid",
                },
              ]}
            >
              {loading ? (
                <Skeleton.Input active className="w-full" />
              ) : (
                <Input
                  placeholder="Enter Location"
                  className="rounded-md border-gray-300 h-8"
                />
              )}
            </Form.Item>
            <Form.Item
              name={"tempPincode"}
              label={"Pincode"}
              required={true}
              rules={[{ required: true, message: "Pincode is required" }]}
            >
              {loading ? (
                <Skeleton.Input active className="w-full" />
              ) : (
                <DebounceSelect
                  placeholder={"Search and Select the Pincode"}
                  debounceTimeout={500}
                  className="w-full"
                  fetchOptions={(e: string) => fetchOptions(e, "tempCodes")}
                  onSelect={(e: any) => handlePinCodeSelect("tempCodes", e)}
                  optionRender={(e: any) => renderPinValue(e, "tempCodes")}
                  onClear={() => handlePinCodeClear("tempCodes")}
                />
              )}
            </Form.Item>
            <Form.Item
              name={"tempArea"}
              label={"Area"}
              required={true}
              rules={[{ required: true, message: "Area is required" }]}
            >
              {loading ? (
                <Skeleton.Input active className="w-full" />
              ) : (
                <Input
                  placeholder="Enter Area Name"
                  className="rounded-md border-gray-300 h-8"
                />
              )}
            </Form.Item>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Form.Item
              name={"tempCity"}
              label={"City/ Village/ District"}
              required={true}
              rules={[
                {
                  required: true,
                  message: "City/ Village/ District is required",
                },
              ]}
            >
              {loading ? (
                <Skeleton.Input active className="w-full" />
              ) : (
                <Input
                  placeholder="Enter City Name"
                  className="rounded-md border-gray-300 h-8"
                />
              )}
            </Form.Item>
            <Form.Item
              name={"tempState"}
              label={"State/ Province"}
              required={true}
              rules={[
                { required: true, message: "State/ Province is required" },
              ]}
            >
              {loading ? (
                <Skeleton.Input active className="w-full" />
              ) : (
                <Input
                  placeholder="Enter State Name"
                  className="rounded-md border-gray-300 h-8"
                />
              )}
            </Form.Item>
            <Form.Item
              name={"tempCountry"}
              label={"Country"}
              required={true}
              rules={[{ required: true, message: "Country is required" }]}
            >
              {loading ? (
                <Skeleton.Input active className="w-full" />
              ) : (
                <Input
                  placeholder="Enter Country Name"
                  className="rounded-md border-gray-300 h-8"
                />
              )}
            </Form.Item>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div></div>
            <div></div>
            <Form.Item
              valuePropName="checked"
              className=""
              name={"isCurrentAddressPermanent"}
            >
              <Checkbox>Permanent Address Same As Present Address</Checkbox>
            </Form.Item>
          </div>
          {!showPAddress ? (
            <>
              <div className="text-base text-gray-700 border-b">Permanent Address</div>
              <div className="grid grid-cols-3 gap-4">
                <Form.Item
                  label={"Location"}
                  name={"location"}
                  rules={[
                    {
                      pattern: /^[A-Za-z]+([A-Za-z/-]*[A-Za-z]+)*$/,
                      message: "Location is not valid",
                    },
                  ]}
                >
                  {loading ? (
                    <Skeleton.Input active className="w-full" />
                  ) : (
                    <Input
                      placeholder="Enter Location"
                      className="rounded-md border-gray-300 h-8"
                    />
                  )}
                </Form.Item>
                <Form.Item
                  label={"Pincode"}
                  name={"pincode"}
                  required={true}
                  rules={[{ required: true, message: "Pincode is required" }]}
                >
                  <DebounceSelect
                    placeholder={"Search and Select the Pincode"}
                    debounceTimeout={500}
                    className="w-full"
                    fetchOptions={(e: string) => fetchOptions(e, "codes")}
                    onSelect={(e: any) => handlePinCodeSelect("codes", e)}
                    optionRender={(e: any) => renderPinValue(e, "codes")}
                    onClear={() => handlePinCodeClear("codes")}
                  />
                </Form.Item>
                <Form.Item
                  label={"Area"}
                  required={true}
                  name={"area"}
                  rules={[{ required: true, message: "Area is required" }]}
                >
                  {loading ? (
                    <Skeleton.Input active className="w-full" />
                  ) : (
                    <Input
                      placeholder="Enter Area Name"
                      className="rounded-md border-gray-300 h-8"
                    />
                  )}
                </Form.Item>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Form.Item
                  label={"City/ Village/ District"}
                  name={"city"}
                  required={true}
                  rules={[
                    {
                      required: true,
                      message: "City/ Village/ District is required",
                    },
                  ]}
                >
                  {loading ? (
                    <Skeleton.Input active className="w-full" />
                  ) : (
                    <Input
                      placeholder="Enter City Name"
                      className="rounded-md border-gray-300 h-8"
                    />
                  )}
                </Form.Item>
                <Form.Item
                  label={"State/ Province"}
                  name={"state"}
                  required={true}
                  rules={[
                    { required: true, message: "State/ Province is required" },
                  ]}
                >
                  {loading ? (
                    <Skeleton.Input active className="w-full" />
                  ) : (
                    <Input
                      placeholder="Enter State Name"
                      className="rounded-md border-gray-300 h-8"
                    />
                  )}
                </Form.Item>
                <Form.Item
                  label={"Country"}
                  name={"country"}
                  required={true}
                  rules={[{ required: true, message: "Country is required" }]}
                >
                  {loading ? (
                    <Skeleton.Input active className="w-full" />
                  ) : (
                    <Input
                      placeholder="Enter Country Name"
                      className="rounded-md border-gray-300 h-8"
                    />
                  )}
                </Form.Item>
              </div>
            </>
          ) : (
            <></>
          )}
      </Panel>
    </Collapse>
  );
};

export default AddressInfo;
