import { useCallback, useEffect, useState } from "react";
import { Card, Segmented } from "antd";

import LabSamplesDashboard from "../../components/Phlebo/LabSamplesDashboard";
import SamplesTransferred from "../../components/Phlebo/SamplesTransferred";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import SamplesCancelled from "../../components/Phlebo/SamplesCancelled";
import SamplesCollected from "../../components/Phlebo/SamplesCollected";
import phleboservice from "../../services/phlebo.service";

import "antd/dist/antd.css";

enum TabNames {
  PENDING = "Pending",
  COLLECTED = "Collected",
  TRANSFERRED = "Transferred",
  CANCELLED = "Cancelled",
}

const PhleboDashboard = () => {
  const tabNamesList: { key: number; label: string; value: TabNames }[] = [
    { key: 1, label: "Pending Samples", value: TabNames.PENDING },
    { key: 2, label: "Collected Samples", value: TabNames.COLLECTED },
    { key: 3, label: "Transferred Samples", value: TabNames.TRANSFERRED },
    { key: 4, label: "Cancelled Samples", value: TabNames.CANCELLED },
  ];
  const [activeTab, setActiveTab] = useState<TabNames>(TabNames.PENDING);
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const result = await phleboservice.getLabDepartments();
      let list = result?.data?.labDepartments || [];
      list = list.map((item: any) => ({
        label: item.department,
        value: item.department,
      }));
      setDepartmentsList(list);
    })();
  }, []);

  const renderActiveTab = useCallback(() => {
    switch (activeTab) {
      case TabNames.PENDING:
        return <LabSamplesDashboard departmentsList={departmentsList} />;
      case TabNames.COLLECTED:
        return <SamplesCollected departmentsList={departmentsList} />;
      case TabNames.TRANSFERRED:
        return <SamplesTransferred departmentsList={departmentsList} />;
      case TabNames.CANCELLED:
        return <SamplesCancelled departmentsList={departmentsList} />;
      default:
        return <NotAuthorized />;
    }
  }, [activeTab]);

  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-1 items-center text-[#0081a0]">
        <img
          src="/icons/blood-test-svgrepo.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        Phlebotomy Dashboard
      </div>
      <div className="p-2 flex flex-col gap-2">
        <Segmented
          value={activeTab}
          options={tabNamesList}
          block
          onChange={(value) => setActiveTab(value as TabNames)}
        />
        <Card bodyStyle={{ padding: "0" }} className="rounded-md shadow-md">
          {renderActiveTab()}
        </Card>
      </div>
    </>
  );
};

export default PhleboDashboard;
