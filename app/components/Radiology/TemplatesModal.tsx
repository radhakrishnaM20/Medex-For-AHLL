import { useEffect, useState } from "react";
import { Modal } from "antd";
import moment from "moment";
import { toast } from "react-toastify";

import radiologyService from "../../services/radiology.service";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import { RootState } from "../../redux/store";
import TemplateEdit from "./TemplateEdit";

import "antd/dist/antd.css";

const TemplatesModal = ({
  open,
  setOpen,
  templateInfo,
  setTemplateInfo,
  setApiBody,
  apiBody,
  radiologyUpdatedData,
  lastObjAddendum,
  setLastObjAddendum,
  setRadiologyData,
  setReversedReportNotes,
  setDisableSaveButton,
  disableSaveButton,
}: any) => {
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [dataTemplate, setDataTemplate] = useState<any>(
    templateInfo?.templateContent
      ? templateInfo?.templateContent
      : apiBody?.templateInfo?.templateContent
  );
  const [newDataTemplate, setNewDataTemplate] = useState<any>(null);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>(null);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const getAhllAppScopes = () => {
    if (userPreferences?.length > 0) {
      let preferneces: any = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  const updateNotesHandler = async () => {
    if (
      apiBody?.conductingDoctorInfo?.conductedById === "" ||
      apiBody?.conductingDoctorInfo?.conductedById === null ||
      apiBody?.conductingDoctorInfo?.conductedById === undefined
    ) {
      apiBody.status = radiologyUpdatedData?.status;
    }
    setOpen(false);
    const selectedTemplate = apiBody?.reportNotes
      ? apiBody?.reportNotes?.[0]
      : {};
    if (Object.keys(selectedTemplate).length > 0) {
    }
    const reportNotesSchema: any = {
      noteId: selectedTemplate?.noteId,
      notes: templateInfo,
      createdBy: selectedTemplate?.createdBy,
      createdAt: selectedTemplate?.createdAt,
      updatedBy: loggedInUser?.user_metadata?.fullName,
      updatedAt: moment(new Date()).add(5, "hours").add(30, "minutes").unix(),
    };

    apiBody?.reportNotes?.push(reportNotesSchema);
    let radiologyData = apiBody;
    await radiologyService
      .addRadiologyReport({ radiologyData })
      .then((response: any) => {
        const message = "Updated Successfully";
        toast.success(message);
      })
      .catch((err) => {
        const message = `Error Updating report status`;
        toast.error(message);
      });
    await radiologyService
      .radiologyTestByReportId(radiologyData?.reportId)
      .then((res: any) => {
        setRadiologyData({ ...res });
        let reportNotes = res?.reportNotes;
        setReversedReportNotes([...reportNotes]?.reverse());
      });
  };

  function renderTitle() {
    if (radiologyUpdatedData?.status === "Completed") {
      return "View Template";
    }
    if (
      oneHubUserPreferences?.preferenceInfo?.radiologyActions?.config
        ?.isRadiologyEditTemplateEnable
    ) {
      return "Edit Radiology Template";
    }
    return null;
  }

  return (
    <Modal
      destroyOnClose={false}
      open={open}
      onOk={() => updateNotesHandler()}
      okText="Save"
      okButtonProps={{
        className: "rounded-md",
        disabled:
          disableSaveButton ||
          !oneHubUserPreferences?.preferenceInfo.radiologyActions.config
            .isRadiologySaveTemplateEnable,
      }}
      cancelButtonProps={{ className: "rounded-md" }}
      width="60%"
      bodyStyle={{
        overflow: "visible",
      }}
      onCancel={() => setOpen(false)}
      title={renderTitle()}
    >
      <div style={{ maxHeight: "450px", overflowY: "auto" }}>
        <TemplateEdit
          templateContent={templateInfo}
          setTemplateContent={setTemplateInfo}
          lastObjAddendum={lastObjAddendum}
          setDataTemplate={setDataTemplate}
          setNewDataTemplate={setNewDataTemplate}
          newDataTemplate={newDataTemplate}
          dataTemplate={
            templateInfo?.templateContent
              ? templateInfo?.templateContent
              : templateInfo
          }
        />
      </div>
    </Modal>
  );
};

export default TemplatesModal;