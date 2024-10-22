import React, { useEffect, useState } from "react";
import ordersService from "../../services/orders.service";

const TemplateInfo = ({
  templateList,
  selectedMapTestId,
  selectedMapDepartmentId,
}: any) => {
  const [templates, setTemplates] = useState<any>([]);
  const [selectedTestMap, setSelectedTestMap] = useState<any>([]);
  const [accordionState, setAccordionState] = useState(false);

  // console.log(templateList, "templateList");
  // console.log(selectedTestMap, "templateList selected test");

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
      // console.log(error);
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
    // console.log("templateList before", selectedTestMap);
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

  const AccordionClick = (idx : any) => {
    setAccordionState(true);
    if (accordionState) {
      const myDiv = document.getElementById(`accordion-arrow-icon-body-${idx}`);
      myDiv?.classList.remove("hidden");
    } else {
      const myDiv = document.getElementById(`accordion-arrow-icon-body-${idx}`);
      myDiv?.classList.add("hidden");
    }
    setAccordionState(!accordionState);
  };

  return (
    <div>
      <h2 className="font-semibold text-lg font-serif">Test Name:-</h2>
      <div className="flex text-s font-serif pb-5">
        {selectedTestMap?.testName}
      </div>
      <h2 className="font-semibold text-lg font-serif">Templates:-</h2>
      <div>
        {templates?.map((temp: any, idx: number) => (
          <div className=" text-s font-serif" id="accordion-arrow-icon">
            <div className="">
              <h2 id="accordion-arrow-icon-heading-1">
                <button
                  type="button"
                  onClick={() => AccordionClick(idx)}
                  className="flex items-center justify-between w-full p-5 font-medium text-left text-gray-900 bg-gray-100 border border-b-0 border-gray-200 rounded-t-xl focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-800 dark:border-gray-700 dark:text-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800"
                  data-accordion-target={`accordion-arrow-icon-body-${idx}`}
                  aria-expanded="true"
                  aria-controls={`accordion-arrow-icon-body-${idx}`}
                >
                  <span className="capitalize">{temp?.templateName}</span>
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
                </button>
              </h2>
              <div
                id={`accordion-arrow-icon-body-${idx}`}
                className="hidden"
                aria-labelledby={`accordion-arrow-icon-body-${idx}`}
              >
                <div className="p-5 border border-b-0 border-gray-200 dark:border-gray-700 dark:bg-gray-900">
                  <p className="mb-2 text-gray-500 dark:text-gray-400">
                  <div dangerouslySetInnerHTML={{__html :temp?.templateContent}} className='text-xs mt-10'></div>
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
        <script src="https://unpkg.com/flowbite@1.3.3/dist/flowbite.js"></script>
      </div>
    </div>
  );
};

export default TemplateInfo;
