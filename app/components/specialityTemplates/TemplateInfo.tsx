import React, { useEffect, useState } from "react";
import ordersService from "../../services/orders.service";
import {
  Accordion,
  AccordionHeader,
  AccordionBody,
} from "@material-tailwind/react";

const TemplateInfo = ({
  templateList,
  selectedMapTestId,
  selectedMapDepartmentId,
}: any) => {
  const [templates, setTemplates] = useState<any>([]);
  const [selectedTestMap, setSelectedTestMap] = useState<any>([]);
  const [open, setOpen] = React.useState(1);


  console.log(templateList, "templateList");
  console.log(selectedTestMap, "templateList selected test");

  const getSelectedTestMapAndTemplates = async () => {
    try {
      const response = await ordersService.getTemplateForTestMap(
        selectedMapTestId,
        selectedMapDepartmentId
      );
      setSelectedTestMap(response?.data?.temlateForTest);

      const res = await ordersService.getTemplateFromTemplateId(
        response?.data?.temlateForTest?.templateIds
      );
      setTemplates(res?.data?.templates);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getSelectedTestMapAndTemplates();
  }, [selectedMapTestId]);

  const removeTemplateFromTestMap = async (template: any, idx: number) => {
    selectedTestMap?.templateIds?.splice(
      selectedTestMap?.templateIds?.findIndex(
        (r: any) => r === template?.templateId
      ),
      1
    );
    console.log("templateList before", selectedTestMap);
    ordersService
      .assignTemplatesToTest({
        departmentInfo: selectedTestMap?.departmentInfo,
        testId: selectedTestMap?.testId,
        templateIds: selectedTestMap?.templateIds,
      })
      .then((res) => {
        getSelectedTestMapAndTemplates();
      });
  };
  

  return (
    <div>
      <h2 className="font-semibold text-lg font-serif">Test Name:-</h2>
      <div className="flex text-s font-serif pb-5">
        {selectedTestMap?.testName}
      </div>
      <h2 className="font-semibold text-lg font-serif">Templates:-</h2>
      <div>
        <Accordion
          nonce={undefined}
          onResize={undefined}
          onResizeCapture={undefined}
          open={open === 1}
        >
          {templates?.map((temp: any, idx: number) => (
            <div className="flex text-s font-serif">
              <div className="flex">
                {temp?.templateName}
                  <div
                    className="flex relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                    data-tip="Delete Template"
                    onClick={() => removeTemplateFromTestMap(temp, idx)}
                  >
                    <a
                      href="#"
                      className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                      title="Delete"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="#ff0000"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </a>
                  </div>
             
              </div>
            </div>
          ))}
        </Accordion>
      </div>
    </div>
  );
};

export default TemplateInfo;
