import { useEffect, useState } from "react";
import { Button, Input, message, Modal, Tooltip } from "antd";
import moment from "moment";

import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import cardiologyService from "../../services/cardiology.service";
import ratecardService from "../../services/ratecards.service";
import { useFormatLabel } from "../../hooks/useFormatLabel";
import { ahllServiceTypes } from "../../models/MedexOrder";

import "antd/dist/antd.css";

const { TextArea } = Input;

const DoctorSelection = (props: any) => {
  const {
    open,
    setOpen,
    reportInfo,
    setReportInfo,
    setStateEvents,
    setLoading,
    rateCards,
  } = props;
  const [doctorValue, setDoctorValue] = useState<any>({
    doctorName: null,
    remarks: null,
  });
  const { snakeToTitle } = useFormatLabel();

  useEffect(() => {
    if (open.type === "edit") {
      let doctorInfo = reportInfo?.conductingDoctorInfo;
      setDoctorValue({
        doctorName: {
          key: doctorInfo.conductedById,
          label: doctorInfo.conductedByName,
          value: doctorInfo.conductedById,
        },
      });
    }
  }, [open]);

  async function handleDoctorSearch(val: any) {
    if (val.trim().length > 2) {
      const result: any = await ratecardService.getDoctorsFromRatecardByText(
        rateCards,
        val,
        ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION
      );
      let doctorList: any = [];
      result?.data?.ratecards?.map((doctorCard: any) => {
        doctorCard?.doctorTariffs?.map((doctor: any) => {
          doctorList.push(doctor);
        });
      });
      doctorList = doctorList.filter((doc: any) => {
       return doc.serviceType === ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION;
      });
      let uniqueDoctors = Array.from(
        new Map(doctorList.map((doc: any) => [doc.doctorId, doc])).values()
      );
      uniqueDoctors = uniqueDoctors.map((item: any) => ({
        ...item,
        key: item?.doctorDisplayId,
        label: item?.doctorName,
        title: item?.doctorName,
        value: item?.doctorId,
      }));
      return uniqueDoctors;
    }
    return [];
  }

  async function handleDoctorSelection() {
    setLoading(true);
    let payload: any = {
      ...reportInfo,
      status: "assigned_to_doctor",
      conductingDoctorInfo: {
        conductedByName: doctorValue?.doctorName.label?.props?.title,
        conductedById: doctorValue?.doctorName.value,
        conductedAt: moment().unix(),
      },
      technicianNotes: doctorValue?.remarks,
    };
    let result = await cardiologyService.addCardiologyReport({
      cardiologyData: payload,
    });
    if (result.data?.success) {
      message.success("Template updated successfully.", 2);
      setDoctorValue({ doctorName: null, remarks: null });
      const reportsResponse = await cardiologyService.cardiologyTestByReportId(
        reportInfo.reportId
      );
      setReportInfo(reportsResponse);
      const getStatusList = await cardiologyService.nextEvents(
        reportsResponse.status
      );
      const statusList = getStatusList.data.nextEvents.map((item: any) => ({
        key: item,
        label: snakeToTitle(item),
        value: item,
      }));
      setStateEvents(statusList);
      setOpen({ open: false, type: "select" });
    } else {
      message.error("Failed to update Template.", 2);
    }
    setLoading(false);
  }

  function customOptionRender(val: any) {
    if (val) {
      return (
        <Tooltip key={val?.key} title={val?.label}>
          <div className="flex flex-col gap-1">
            <span className="text-md font-semibold">{val?.label}</span>
            <span className="text-md font-normal italic">
              {val?.specialityInfo.specialityName || "--"}
            </span>
          </div>
        </Tooltip>
      );
    }
    return <div key={"empty"}>No Items Found</div>;
  }

  return (
    <Modal
      footer={[
        <Button
          key="back"
          onClick={() => {
            setOpen({ open: false, type: "select" });
            setDoctorValue({ doctorName: null, remarks: null });
          }}
          className="shadow-md rounded-md font-semibold"
        >
          Cancel
        </Button>,
        <Button
          key="submit"
          onClick={() => handleDoctorSelection()}
          disabled={doctorValue?.doctorName === null}
          className="rounded-md bg-blue-500 text-white font-semibold border-blue-500"
        >
          Submit
        </Button>,
      ]}
      title={open.type === "select" ? "Doctor Info" : "Edit Doctor Info"}
      open={open.open}
      onCancel={() => {
        setOpen({ open: false, type: "select" });
        setDoctorValue({ doctorName: null, remarks: null });
      }}
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="conductingDoctor"
            className="text-md text-gray-600 font-semibold"
          >
            Conducting Doctor<span className="text-red-700">&nbsp;*</span>
          </label>
          <DebounceSelect
            allowClear
            optionRender={customOptionRender}
            onChange={(val: any) =>
              setDoctorValue((prev: any) => ({
                ...prev,
                doctorName: val || null,
              }))
            }
            noFoundContent={"No Doctors Found."}
            value={doctorValue?.doctorName || null}
            className="w-96"
            id="conductingDoctor"
            placeholder="Search and Select the Conducting Doctor"
            fetchOptions={handleDoctorSearch}
          />
        </div>
        {open.type === "select" && (
          <div className="flex flex-col gap-1">
            <label
              htmlFor="remarks"
              className="text-md text-gray-600 font-semibold"
            >
              Remarks
            </label>
            <TextArea
              onChange={(e: any) =>
                setDoctorValue((prev: any) => ({
                  ...prev,
                  remarks: e.target.value || null,
                }))
              }
              value={doctorValue?.remarks}
              className="w-96 resize-none h-32 rounded-md"
              placeholder="Enter Technical Remarks(if any)"
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default DoctorSelection;
