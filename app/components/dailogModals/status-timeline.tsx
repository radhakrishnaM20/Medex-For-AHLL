import React, { useMemo } from "react";
import { Timeline, Tag } from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
  ExperimentOutlined,
  RadarChartOutlined,
  HeartOutlined,
  SolutionOutlined,
} from "@ant-design/icons";
import moment from "moment";
import { useFormatLabel } from "../../hooks/useFormatLabel";
import { useUserNames } from "../../hooks/useResouce";

interface TimelineEvent {
  module: string; // e.g. "fulfillment", "radiology", "lab", "cardiology"
  status: string;
  subStatus?: string | null;
  updatedAt: number;
  updatedBy?: string;
}

interface StatusTimelineProps {
  timelines: Record<string, TimelineEvent[]>; // { fulfillment: [], radiology: [], lab: [] }
}

const StatusTimeline: React.FC<StatusTimelineProps> = ({ timelines }) => {
  const allTimelineItems: TimelineEvent[] = [];
  const { snakeToTitle } = useFormatLabel();
  // Combine all module timelines
  Object.entries(timelines).forEach(
    ([moduleName, entries]: [string, any[]]) => {
      if (moduleName === "fulfillment") {
        // Use a Map to deduplicate based on a unique key (e.g., status + subStatus)
        const uniqueMap = new Map();

        entries.forEach((item) => {
          const key = `${item.status}-${item.subStatus || ""}`;
          if (!uniqueMap.has(key)) {
            uniqueMap.set(key, {
              module: moduleName,
              status: item.status,
              subStatus: item.subStatus || "",
              updatedAt: item.updatedAt,
              updatedBy: item.updatedBy,
            });
          }
        });

        // Convert Map values to array and push
        allTimelineItems.push(...Array.from(uniqueMap.values()));
      } else {
        // Normal modules — just push directly
        entries.forEach((item) => {
          allTimelineItems.push({
            module: moduleName,
            status: item.status,
            subStatus: item.subStatus || "",
            updatedAt: item.updatedAt,
            updatedBy: item.updatedBy,
          });
        });
      }
    }
  );

  const getDepartmentIcon = (type: string, Icon: any, color: any) => {
    switch (type?.toLowerCase()) {
      case "radiology":
        return (
          <RadarChartOutlined style={{ color: "#1890ff", fontSize: 20 }} />
        );
      case "cardiology":
        return <HeartOutlined style={{ color: "#f5222d", fontSize: 20 }} />;
      case "lab":
        return (
          <ExperimentOutlined style={{ color: "#722ed1", fontSize: 20 }} />
        );
      case "procedure":
        return <SolutionOutlined style={{ color: "#fa8c16", fontSize: 20 }} />;
      default:
        return <Icon style={{ color }} />;
    }
  };

  const userIds = useMemo(
    () =>
      Array.from(
        new Set(
          allTimelineItems
            .map((item) => item.updatedBy)
            .filter((id): id is string => !!id)
        )
      ),
    [allTimelineItems]
  );

  const nameMap = useUserNames(useMemo(() => userIds, [userIds]));

  // Sort chronologically
  allTimelineItems.sort((a, b) => a.updatedAt - b.updatedAt);

  // Dynamic color/icon logic
  const getVisuals = (item: TimelineEvent) => {
    const moduleColors: Record<string, string> = {
      fulfillment: "#1677ff",
      radiology: "#1890ff",
      cardiology: "#f5222d",
      lab: "#722ed1",
      procedure: "#fa8c16",
    };

    const color = moduleColors[item.module] || "#8c8c8c"; // fallback gray
    const Icon =
      item.module === "fulfillment" ? CheckCircleOutlined : ExperimentOutlined;

    // Different icon for cancelled/refund if needed
    if (item.status === "cancelled")
      return { color: "#f5222d", Icon: CloseCircleOutlined };
    if (item.status === "refund")
      return { color: "#faad14", Icon: StopOutlined };

    return { color, Icon };
  };

  return (
    <div className="flex justify-center w-full">
      <Timeline mode="left" className="custom-timeline w-full">
        {allTimelineItems.map((item: any, index) => {
          const { color, Icon } = getVisuals(item);

          const updatedByName =
            nameMap[item.updatedBy] || item.updatedBy || "Unknown User";

          return (
            <Timeline.Item
              key={index}
              dot={getDepartmentIcon(item.module, Icon, color)}
              color={color}
              label={moment.unix(item.updatedAt).format("lll")}
            >
              <div>
                <p className="font-semibold capitalize">
                  <Tag color={color} className="mr-1 capitalize">
                    {item.module}
                  </Tag>
                  {snakeToTitle(item.status)}
                </p>
                {item.subStatus && (
                  <p className="text-gray-500 text-sm capitalize">
                    {item.subStatus}
                  </p>
                )}
                {item.updatedBy && (
                  <p className="text-gray-400 text-xs mt-1">
                    Updated by:{" "}
                    <span className="font-medium">{updatedByName}</span>
                  </p>
                )}
              </div>
            </Timeline.Item>
          );
        })}
      </Timeline>
    </div>
  );
};

export default StatusTimeline;
