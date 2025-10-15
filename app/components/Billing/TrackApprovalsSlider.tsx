import React from "react";
import { Drawer, Timeline, Tag, Empty } from "antd";
import moment from "moment";
import { dateNew } from "./ReUsableFunctions";

const statusColorMap: Record<string, string> = {
  approved: "green",
  pending: "gold",
  rejected: "red",
  open: "blue",
  closed: "purple",
  cancelled: "volcano",
  "cancellation in progress": "volcano",
};

const TrackApprovalsDrawer = ({ show, setShow, approvalListOrders }: any) => {
  const close = () => setShow(false);

  // normalize list (can be single object or array)
  const approvals = Array.isArray(approvalListOrders)
    ? approvalListOrders
    : [approvalListOrders];

  const buildTimelineItems = () => {
    let items: any[] = [];
    let index = 1;

    approvals?.forEach((objApp: any) => {
      objApp?.changeLog?.forEach((log: any) => {
        const requestedAt =
          log.requestedAt || objApp?.metaInfo?.createdAt || null;

        items.push({
          key: index++,
          color: statusColorMap[log.status?.toLowerCase()] || "default",
          children: (
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <div className="font-semibold text-gray-900">
                  {log.name} ({log.role})
                </div>
                <Tag
                  color={statusColorMap[log.status?.toLowerCase()] || "default"}
                  className="capitalize"
                >
                  {log.status}
                </Tag>
              </div>
              <div className="text-gray-600 text-sm">
                <b>Level:</b> {log.level}
              </div>
              <div className="text-gray-600 text-sm">
                <b>Requested:</b>{" "}
                {requestedAt ? (
                  <>
                    {dateNew(requestedAt)}{" "}
                    <span className="text-gray-500">
                      {moment(new Date(requestedAt * 1000))
                        .utc(true)
                        .format("hh:mm:ss A")}
                    </span>
                  </>
                ) : (
                  "--"
                )}
              </div>
              <div className="text-gray-600 text-sm">
                <b>Acted On:</b>{" "}
                {log.updatedAt ? (
                  <>
                    {dateNew(log.updatedAt)}{" "}
                    <span className="text-gray-500">
                      {moment(new Date(log.updatedAt * 1000))
                        .utc(true)
                        .format("hh:mm:ss A")}
                    </span>
                  </>
                ) : (
                  "--"
                )}
              </div>
            </div>
          ),
        });
      });
    });

    return items;
  };

  const timelineItems = buildTimelineItems();

  return (
    <Drawer
      title="Approvals Tracker"
      headerStyle={{ background: "oklch(97% 0.014 254.604)" }}
      placement="right"
      width={700}
      onClose={close}
      open={show}
      destroyOnClose
    >
      {timelineItems.length > 0 ? (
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
      ) : (
        <Empty description="Approval list does not exist" className="mt-20" />
      )}
    </Drawer>
  );
};

export default TrackApprovalsDrawer;
