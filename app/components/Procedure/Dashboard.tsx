import { useEffect, useState } from "react";
import { Tabs } from "antd";

import ProcedureIcon from "../../public/icons/contract-svgrepo-com.svg";
import AllTestsComponent from "./AllTests";
import InProgressComponent from "./InProgress";
import PatientArrivedComponent from "./PatientArrived";
import ReportDraftedComponent from "./ReportDrafted";
import AssignedToDoctorComponent from "./AssignedToDoctor";
import ReportSignedOffComponent from "./ReportSignOff";
import AddendumComponent from "./AddendumReports";
import AmendmentComponent from "./AmendmentReports";
import RejectedReportsComponent from "./RejectedReports";
import CancelReportsComponent from "./CancelReports";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { PREFERENCE_TYPES } from "../../constants";

import "antd/dist/antd.css";

const tabLists: any[] = [
  { key: "1", label: "All Tests", children: <AllTestsComponent />, accessName: "isProcedureAllTestsEnable" },
  { key: "2", label: "In Progress", children: <InProgressComponent />, accessName: "isProcedureInProgressEnable" },
  { key: "3", label: "Patient Arrived", children: <PatientArrivedComponent /> , accessName: "isProcedurePatientArrivedEnable"},
  { key: "4", label: "Report Drafted", children: <ReportDraftedComponent />, accessName: "isProcedureReportDraftedEnable" },
  { key: "5", label: "Assigned to Doctor", children: <AssignedToDoctorComponent />, accessName: "isProcedureAssignedToDoctorEnable" },
  { key: "6", label: "Report Signed Off", children: <ReportSignedOffComponent />, accessName: "isProcedureReportSignedOffEnable" },
  { key: "7", label: "Addendum Reports", children: <AddendumComponent />, accessName: "isProcedureAddendumReportsEnable" },
  { key: "8", label: "Amendment Reports", children: <AmendmentComponent />, accessName: "isProcedureAmendmentReportsEnable" },
  { key: "9", label: "Rejected Reports", children: <RejectedReportsComponent />, accessName: "isProcedureRejectedReportsEnable" },
  { key: "10", label: "Cancel Reports", children: <CancelReportsComponent />, accessName: "isProcedureCancelTestEnable" },
];
const ProcedureDashboardComponent = () => {
    const getScopes = useAppSelector((state: RootState) => state.preferences);
    const [accessedTabs, setAccessedTabs] = useState<any[]>(tabLists);

    useEffect(() => {
      let preferences = getScopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
      let cancelTabPreference = preferences?.preferenceInfo?.procedureActions?.config?.isProcedureCancelTestEnable;
      let tabPreferences = preferences?.preferenceInfo?.procedureDashBoard?.config;
      let tabsNew = tabLists.filter((item: any) => tabPreferences[item.accessName]);
      if (cancelTabPreference) {
        tabsNew.push({ key: "10", label: "Cancel Reports", children: <CancelReportsComponent />, accessName: "isProcedureCancelTestEnable" });
      }
      setAccessedTabs(tabsNew);
    },[]);



  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-green-50 shadow-md flex gap-2 items-center text-green-900">
        <ProcedureIcon width={20} height={20} />
        Procedures Dashboard
      </div>
      <Tabs
        className="my-2"
        animated={true}
        tabPosition={"top"}
        type="card"
        items={accessedTabs}
        destroyInactiveTabPane
      />
    </>
  );
};

export default ProcedureDashboardComponent;
