import { useCallback, useEffect, useState } from "react";
import { Tabs } from "antd";

import ProcedureIcon from "../../public/icons/contract-sign.svg";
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
import procedureService from "../../services/procedures.service";
import NotAuthorized from "../NotAuthorized/notAuthorized";

import "antd/dist/antd.css";

const ProcedureDashboardComponent = () => {
  const userPreferences = useAppSelector((state: RootState) => state.preferences);
  const [departments, setDepartments] = useState<any[]>([]);

  // fetch departments
  useEffect(() => {
    (async () => {
      try {
        const departs: any = await procedureService.getDepartmentsList();
        const data = departs.data.data.departments.map((item: any) => ({
          label: item.departmentName,
          value: item.departmentId,
        }));
        setDepartments(data);
      } catch (err) {
        console.error("Error fetching departments", err);
      }
    })();
  }, []);

  const tabLists: any[] = [
    {
      key: "1",
      label: "All Tests",
      children: <AllTestsComponent departments={departments} />,
      accessName: "isProcedureAllTestsEnable",
    },
    {
      key: "2",
      label: "In Progress",
      children: <InProgressComponent departments={departments} />,
      accessName: "isProcedureInProgressEnable",
    },
    {
      key: "3",
      label: "Patient Arrived",
      children: <PatientArrivedComponent departments={departments} />,
      accessName: "isProcedurePatientArrivedEnable",
    },
    {
      key: "4",
      label: "Report Drafted",
      children: <ReportDraftedComponent departments={departments} />,
      accessName: "isProcedureReportDraftedEnable",
    },
    {
      key: "5",
      label: "Assigned to Doctor",
      children: <AssignedToDoctorComponent departments={departments} />,
      accessName: "isProcedureAssignedToDoctorEnable",
    },
    {
      key: "6",
      label: "Report Signed Off",
      children: <ReportSignedOffComponent departments={departments} />,
      accessName: "isProcedureReportSignedOffEnable",
    },
    {
      key: "7",
      label: "Addendum Reports",
      children: <AddendumComponent departments={departments} />,
      accessName: "isProcedureAddendumReportsEnable",
    },
    {
      key: "8",
      label: "Amendment Reports",
      children: <AmendmentComponent departments={departments} />,
      accessName: "isProcedureAmendmentReportsEnable",
    },
    {
      key: "9",
      label: "Rejected Reports",
      children: <RejectedReportsComponent departments={departments} />,
      accessName: "isProcedureRejectedReportsEnable",
    },
    // removed static Cancel Reports, will add dynamically
  ];

  const accessedTabs = useCallback(() => {
    if (!userPreferences) return [];

    // Rights check
    const preferences = userPreferences.find(
      (item: any) =>
        item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS
    );

    const tabPreferences =
      preferences?.preferenceInfo?.procedureDashBoard?.config || {};
    const cancelTabPreference =
      preferences?.preferenceInfo?.procedureActions?.config?.isProcedureCancelTestEnable;

    // filter based on config
    let tabsNew = tabLists.filter((item) => tabPreferences[item.accessName]);

    // add cancel tab dynamically if enabled
    if (cancelTabPreference) {
      tabsNew.push({
        key: "10",
        label: "Cancel Reports",
        children: <CancelReportsComponent departments={departments} />,
        accessName: "isProcedureCancelTestEnable",
      });
    }

    return tabsNew;
  }, [departments, userPreferences]);

  return (
    <>
      { accessedTabs().length > 0 ? <>
        <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
          <ProcedureIcon width={24} height={24} />
          Procedures Dashboard
        </div>
        <Tabs
          className="mt-2"
          animated
          tabPosition="top"
          type="card"
          items={accessedTabs()}
          destroyInactiveTabPane
        />
      </> : <NotAuthorized />}
    </>
  );
};

export default ProcedureDashboardComponent;
