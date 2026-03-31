// import { useCallback, useEffect, useState } from "react";
// import { Card, Segmented } from "antd";

// import LabSamplesDashboard from "../../components/Phlebo/LabSamplesDashboard";
// import SamplesTransferred from "../../components/Phlebo/SamplesTransferred";
// import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
// import SamplesCancelled from "../../components/Phlebo/SamplesCancelled";
// import SamplesCollected from "../../components/Phlebo/SamplesCollected";
// import phleboservice from "../../services/phlebo.service";

// import "antd/dist/antd.css";

// enum TabNames {
//   PENDING = "Pending",
//   COLLECTED = "Collected",
//   TRANSFERRED = "Transferred",
//   CANCELLED = "Cancelled",
// }

// const PhleboDashboard = () => {
//   const tabNamesList: { key: number; label: string; value: TabNames }[] = [
//     { key: 1, label: "Pending Samples", value: TabNames.PENDING },
//     { key: 2, label: "Collected Samples", value: TabNames.COLLECTED },
//     { key: 3, label: "Transferred Samples", value: TabNames.TRANSFERRED },
//     { key: 4, label: "Cancelled Samples", value: TabNames.CANCELLED },
//   ];
//   const [activeTab, setActiveTab] = useState<TabNames>(null);
//   const [departmentsList, setDepartmentsList] = useState<any[]>([]);
//   const [loadingDepartments, setLoadingDepartments] = useState(true);

//   useEffect(() => {
//     (async () => {
//       try {
//         setLoadingDepartments(true);
//         const result = await phleboservice.getLabDepartments();
//         let list = result?.data?.labDepartments || [];
//         list = list.filter((item: any) => item !== null);
//         list = list.map((item: string) => ({
//           label: item,
//           value: item,
//         }));
//         setDepartmentsList(list);
//       } finally {
//         setActiveTab(TabNames.PENDING);
//         setLoadingDepartments(false);
//       }
//     })();
//   }, []);

//   const renderActiveTab = useCallback(() => {
//     switch (activeTab) {
//       case TabNames.PENDING:
//         return <LabSamplesDashboard departmentsList={departmentsList} />;
//       case TabNames.COLLECTED:
//         return <SamplesCollected departmentsList={departmentsList} />;
//       case TabNames.TRANSFERRED:
//         return <SamplesTransferred departmentsList={departmentsList} />;
//       case TabNames.CANCELLED:
//         return <SamplesCancelled departmentsList={departmentsList} />;
//       default:
//         return <NotAuthorized />;
//     }
//   }, [activeTab]);

//   return (
//     <div className="p-2 flex flex-col gap-2">
//       <Segmented
//         value={activeTab}
//         options={tabNamesList}
//         block
//         onChange={(value) => setActiveTab(value as TabNames)}
//       />

//       <Card loading={loadingDepartments} bodyStyle={{ padding: "0" }} className="rounded-md shadow-md">
//         {renderActiveTab()}
//       </Card>
//     </div>
//   );
// };

// export default PhleboDashboard;


import { Card, Segmented } from "antd";
import "antd/dist/antd.css";
import { useEffect, useState } from "react";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import LabSamplesDashboard from "../../components/Phlebo/LabSamplesDashboard";
import SamplesCancelled from "../../components/Phlebo/SamplesCancelled";
import SamplesCollected from "../../components/Phlebo/SamplesCollected";
import SamplesTransferred from "../../components/Phlebo/SamplesTransferred";
import phleboservice from "../../services/phlebo.service";

enum TabNames {
  PENDING = "Pending",
  COLLECTED = "Collected",
  TRANSFERRED = "Transferred",
  CANCELLED = "Cancelled",
}

const TAB_OPTIONS: { key: number; label: string; value: TabNames }[] = [
  // Static options moved outside component to avoid recreating on each render.
  { key: 1, label: "Pending Samples", value: TabNames.PENDING },
  { key: 2, label: "Collected Samples", value: TabNames.COLLECTED },
  { key: 3, label: "Transferred Samples", value: TabNames.TRANSFERRED },
  { key: 4, label: "Cancelled Samples", value: TabNames.CANCELLED },
];

const PhleboDashboard = () => {
  const [activeTab, setActiveTab] = useState<TabNames>(null);
  const [departmentsList, setDepartmentsList] = useState<any[]>([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);

  useEffect(() => {
    // Guard async state updates if component unmounts before API completes.
    let isMounted = true;
    (async () => {
      try {
        if (isMounted) setLoadingDepartments(true);
        const result = await phleboservice.getLabDepartments();
        let list = result?.data?.labDepartments || [];
        list = list.filter((item: any) => item !== null);
        list = list.map((item: string) => ({
          label: item,
          value: item,
        }));
        if (isMounted) setDepartmentsList(list);
      } finally {
        if (isMounted) {
          setActiveTab(TabNames.PENDING);
          setLoadingDepartments(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  // Resolve visible panel each render; tab switches are rare and this branch is cheap without useMemo.
  let activeTabContent;
  switch (activeTab) {
    case TabNames.PENDING:
      activeTabContent = <LabSamplesDashboard departmentsList={departmentsList} />;
      break;
    case TabNames.COLLECTED:
      activeTabContent = <SamplesCollected departmentsList={departmentsList} />;
      break;
    case TabNames.TRANSFERRED:
      activeTabContent = <SamplesTransferred departmentsList={departmentsList} />;
      break;
    case TabNames.CANCELLED:
      activeTabContent = <SamplesCancelled departmentsList={departmentsList} />;
      break;
    default:
      activeTabContent = <NotAuthorized />;
  }

  return (
    <div className="p-2 flex flex-col gap-2">
      <Segmented
        value={activeTab}
        options={TAB_OPTIONS}
        block
        onChange={(value) => setActiveTab(value as TabNames)}
      />

      <Card loading={loadingDepartments} bodyStyle={{ padding: "0" }} className="rounded-md shadow-md">
        {activeTabContent}
      </Card>
    </div>
  );
};

export default PhleboDashboard;
