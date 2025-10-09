import React from "react";
import { Timeline } from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
} from "@ant-design/icons";
import moment from "moment";

const StatusTimeline = ({ statusesArray }: any) => {
  // Helper to format timestamp
  const formatDate = (ts: number) => (ts ? moment.unix(ts).format("lll") : "");

  // Combine all statuses in visual order
  const timelineItems: any[] = [];

  // 1️⃣ Created section
  if (statusesArray?.created?.length > 0) {
    statusesArray.created.forEach((event: any) => {
      timelineItems.push({
        color: "blue",
        dot: <CheckCircleOutlined style={{ color: "#1677ff" }} />,
        label: formatDate(event.updatedAt),
        children: (
          <div>
            <p className="font-semibold capitalize">{event.status}</p>
            {event.subStatus && (
              <p className="text-gray-500 text-sm">
                {event.subStatus}, {formatDate(event.updatedAt)}
              </p>
            )}
          </div>
        ),
      });
    });
  } else {
    timelineItems.push({
      color: "gray",
      dot: <ClockCircleOutlined />,
      children: <p className="text-gray-400">Created</p>,
    });
  }

  // 2️⃣ In Progress section
  if (statusesArray?.inProgress?.length > 0) {
    statusesArray.inProgress.forEach((event: any) => {
      timelineItems.push({
        color: "blue",
        dot: <CheckCircleOutlined style={{ color: "#1677ff" }} />,
        label: formatDate(event.updatedAt),
        children: (
          <div>
            <p className="font-semibold capitalize">{event.status}</p>
            {event.subStatus && (
              <p className="text-gray-500 text-sm">
                {event.subStatus}, {formatDate(event.updatedAt)}
              </p>
            )}
          </div>
        ),
      });
    });
  } else if (statusesArray?.cancelled?.length === 0) {
    timelineItems.push({
      color: "gray",
      dot: <ClockCircleOutlined />,
      children: <p className="text-gray-400">In Progress</p>,
    });
  }

  // 3️⃣ Fulfilled section
  if (statusesArray?.fulfilled?.length > 0) {
    statusesArray.fulfilled.forEach((event: any) => {
      timelineItems.push({
        color: "green",
        dot: <CheckCircleOutlined style={{ color: "#52c41a" }} />,
        label: formatDate(event.updatedAt),
        children: (
          <div>
            <p className="font-semibold capitalize">{event.status}</p>
            {event.subStatus && (
              <p className="text-gray-500 text-sm">
                {event.subStatus}, {formatDate(event.updatedAt)}
              </p>
            )}
          </div>
        ),
      });
    });
  } else if (statusesArray?.cancelled?.length === 0) {
    timelineItems.push({
      color: "gray",
      dot: <ClockCircleOutlined />,
      children: <p className="text-gray-400">Fulfilled</p>,
    });
  }

  // 4️⃣ Cancelled section
  if (statusesArray?.cancelled?.length > 0) {
    statusesArray.cancelled.forEach((event: any) => {
      timelineItems.push({
        color: "red",
        dot: <CloseCircleOutlined style={{ color: "#f5222d" }} />,
        label: formatDate(event.updatedAt),
        children: (
          <div>
            <p className="font-semibold capitalize">{event.status}</p>
            {event.subStatus && (
              <p className="text-gray-500 text-sm">
                {event.subStatus}, {formatDate(event.updatedAt)}
              </p>
            )}
          </div>
        ),
      });
    });
  }

  // 5️⃣ Refund section (optional)
  if (statusesArray?.refund?.length > 0) {
    statusesArray.refund.forEach((event: any) => {
      timelineItems.push({
        color: "orange",
        dot: <StopOutlined style={{ color: "#faad14" }} />,
        label: formatDate(event.updatedAt),
        children: (
          <div>
            <p className="font-semibold capitalize">{event.status}</p>
            {event.subStatus && (
              <p className="text-gray-500 text-sm">
                {event.subStatus}, {formatDate(event.updatedAt)}
              </p>
            )}
          </div>
        ),
      });
    });
  }

  return (
    <div className="flex justify-center w-full">
      <Timeline mode="left" className="custom-timeline w-full">
        {timelineItems.map((item: any, index: number) => (
          <Timeline.Item key={index} dot={item.dot} label={item.label} className={item.label ? 'completed' : 'pending'} color={item.color}>{item.children}</Timeline.Item>
        ))}
      </Timeline>
    </div>
  );
};

export default StatusTimeline;
