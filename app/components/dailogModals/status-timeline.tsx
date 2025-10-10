import React from "react";
import { Timeline } from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
} from "@ant-design/icons";
import moment from "moment";

const StatusTimeline = ({ statusesArray }: any) => {
  // Combine all statuses first
  const allTimelineItems: any[] = [];

  // Helper to push events to timeline array
  const pushEvents = (events: any[], color: string, IconComponent: any) => {
    events?.forEach((event: any) => {
      allTimelineItems.push({
        updatedAt: event.updatedAt,
        color,
        dot: <IconComponent style={{ color }} />,
        status: event.status,
        subStatus: event.subStatus,
      });
    });
  };
  // Push events for all statuses
  pushEvents(statusesArray?.created, "#1677ff", CheckCircleOutlined);
  pushEvents(statusesArray?.inProgress, "#1677ff", CheckCircleOutlined);
  pushEvents(statusesArray?.fulfilled, "#52c41a", CheckCircleOutlined);
  pushEvents(statusesArray?.cancelled, "#f5222d", CloseCircleOutlined);
  pushEvents(statusesArray?.refund, "#faad14", StopOutlined);

  // Sort by updatedAt timestamp (ascending)
  allTimelineItems.sort((a, b) => a.updatedAt - b.updatedAt);

  // Map to AntD Timeline format
  const timelineItems = allTimelineItems.map((item) => ({
    color: item.color,
    dot: item.dot,
    label: item.updatedAt ? moment.unix(item.updatedAt).format("lll") : "",
    children: (
      <div>
        <p className="font-semibold capitalize">{item.status}</p>
        {item.subStatus && (
          <p className="text-gray-500 text-sm">
            {item.subStatus}, {moment.unix(item.updatedAt).format("lll")}
          </p>
        )}
      </div>
    ),
  }));

  return (
    <div className="flex justify-center w-full">
      <Timeline mode="left" className="custom-timeline w-full">
        {timelineItems.map((item, index) => (
          <Timeline.Item
            key={index}
            dot={item.dot}
            label={item.label}
            color={item.color}
            className={item.label ? "completed" : "pending"}
          >
            {item.children}
          </Timeline.Item>
        ))}
      </Timeline>
    </div>
  );
};

export default StatusTimeline;
