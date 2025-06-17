import { useState } from "react";
import { UploadIcon } from "@heroicons/react/outline";
import {
  Button,
  Collapse,
  Form,
  Input,
  message,
  Select,
  Upload,
  UploadProps,
} from "antd";

import DebounceSelect from "../../../common/DebounceSearch/DebounceSearch";
import sponsorsService from "../../../services/sponsors.service";
import configService from "../../../config";
import { nanoid } from "nanoid";

const { Panel } = Collapse;
const SponsorInfo = (props: any) => {
  const { form } = props;
  const [sponsorsList, setSponsorsList] = useState<any[]>([]);
  const blobConfig = configService.blob();

  const uploadProps: UploadProps = {
    name: "file",
    action: `${blobConfig.url}/${blobConfig.path.uploadBlob}?id=${nanoid()}&thumbnailWidth=${65}&thumbnailHeight=${65}`,
    method: "POST",
    headers: {
      authorization: `Bearer ${localStorage.getItem("exchangeToken")}`,
    },
    accept: '.jpg,.jpeg,.png,.pdf',
    onChange(info) {
      if (info.file.status !== "uploading") {
        console.log(info.file, info.fileList);
      }
      if (info.file.status === "done") {
        message.success(`${info.file.name} file uploaded successfully`);
      } else if (info.file.status === "error") {
        message.error(`${info.file.name} file upload failed.`);
      }
    },
  };

  async function fetchOptions(data: string): Promise<any[]> {
    try {
      if (data.length >= 3) {
        let result: any = await sponsorsService.getEmployersByName(data);
        setSponsorsList(result.data.employers);
        let sponsers: any = result.data.employers;
        sponsers = sponsers.map((item: any) => ({ key: item.employerId, label: item.employerName, value: item.employerId }));
        return sponsers;
      } else {
        setSponsorsList([]);
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  function handleSponsorSelect(data: any) {
    form.setFieldValue("sponsorName", data.label);
  }

  function clearSponsorData() {

  }

  function optionRenderer(item: any) {
    if (item) {
      return <>{item.label}</>
    };
    return <></>
  }

  return (
    <Collapse defaultActiveKey={["1"]} className="mb-4">
      <Panel header="Sponsor Details" key="1">
        <div className="grid grid-cols-3 gap-4">
          <Form.Item label={"Employee Sponsor/ TPA"} name={"sponsorName"}>
            <DebounceSelect
              placeholder={"Search and Select the Sponsor"}
              debounceTimeout={500}
              fetchOptions={(e: string) => fetchOptions(e)}
              optionRender={optionRenderer}
              onSelect={handleSponsorSelect}
              onClear={() => clearSponsorData()}
            />
          </Form.Item>
          <Form.Item label={"Insurance"} name={"insurance"}>
            <Select
              placeholder="Select Insurance"
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
          <Form.Item label={"Employee Id/ Reference Id"} name={"employeeId"}>
            <Input
              placeholder="Enter Employee Id"
              className="rounded-md border-gray-300 h-8"
            />
          </Form.Item>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Form.Item label={"Add Documents"} name={"docuemnts"} valuePropName="fileList">
            <Upload {...uploadProps} className="w-full">
              <Button
                className="w-full"
                icon={<UploadIcon width={20} height={20} />}
              >
                Click to Upload
              </Button>
            </Upload>
          </Form.Item>
          <div></div>
          <div></div>
        </div>
      </Panel>
    </Collapse>
  );
};

export default SponsorInfo;
