import { Drawer, Tag, Divider } from "antd";
import { useEffect } from "react";
import { formatUnixToDDMMYYYYWithTime } from "../../../utilities/commons";

const KIND_COLORS: any = {
  N: "green",
  E: "gold",
  D: "red",
  A: "blue",
};

const DetailedView = ({ open, setOpen }: any) => {
  const data = open?.content || {};

  const diffs = data?.diff || [];

  // Categorize diffs
  const added = diffs.filter((d: any) => d.kind === "N");
  const edited = diffs.filter((d: any) => d.kind === "E");
  const deleted = diffs.filter((d: any) => d.kind === "D");
  const arrayChanged = diffs.filter((d: any) => d.kind === "A");

  const renderDiffRow = (d: any) => {
    const field = d.path?.join(".") || "(root)";

    return (
      <div
        key={field + Math.random()}
        className="flex flex-col p-2 mb-2 rounded border"
        style={{ borderColor: "#f0f0f0", background: "#fafafa" }}
      >
        <div className="flex justify-between mb-1">
          <span>
            <b>{field}</b>
          </span>
          <Tag color={KIND_COLORS[d.kind]}>{d.kind}</Tag>
        </div>

        {d.kind === "E" && (
          <>
            <div>
              Old: <b style={{ color: "red" }}>{String(d.lhs)}</b>
            </div>
            <div>
              New: <b style={{ color: "green" }}>{String(d.rhs)}</b>
            </div>
          </>
        )}

        {d.kind === "N" && (
          <div>
            New Value: <b style={{ color: "green" }}>{JSON.stringify(d.rhs)}</b>
          </div>
        )}

        {d.kind === "D" && (
          <div>
            Deleted Value:{" "}
            <b style={{ color: "red" }}>{JSON.stringify(d.lhs)}</b>
          </div>
        )}

        {d.kind === "A" && (
          <div>
            Array Change → Index {d.index}, Item:{" "}
            <b>{JSON.stringify(d.item)}</b>
          </div>
        )}
      </div>
    );
  };

  return (
    <Drawer
      open={open.open}
      title="Detailed Audit Log View"
      width={500}
      onClose={() => setOpen({ open: false, content: [] })}
    >
      <div className="overflow-y-auto overflow-x-hidden break-words whitespace-normal pr-3">
        {/* ===== TOP INFO ===== */}
        <div className="mb-4">
          <p>
            <b>User:</b> {data.username || "--"}
          </p>
          <p>
            <b>Email:</b> {data.email || "--"}
          </p>
          <p>
            <b>Type:</b> <Tag color="blue">{data.type}</Tag>
          </p>
          <p>
            <b>Changed At:</b>{" "}
            {data.changedAt ? formatUnixToDDMMYYYYWithTime(data.changedAt) : "--"}
          </p>
        </div>

        <Divider />

        {/* ===== DIFF SECTIONS ===== */}

        {added.length > 0 && (
          <>
            <h4>
              <Tag color="green">Added Fields</Tag>
            </h4>
            {added.map(renderDiffRow)}
            <Divider />
          </>
        )}

        {edited.length > 0 && (
          <>
            <h4>
              <Tag color="gold">Edited Fields</Tag>
            </h4>
            {edited.map(renderDiffRow)}
            <Divider />
          </>
        )}

        {deleted.length > 0 && (
          <>
            <h4>
              <Tag color="red">Deleted Fields</Tag>
            </h4>
            {deleted.map(renderDiffRow)}
            <Divider />
          </>
        )}

        {arrayChanged.length > 0 && (
          <>
            <h4>
              <Tag color="blue">Array Changes</Tag>
            </h4>
            {arrayChanged.map(renderDiffRow)}
            <Divider />
          </>
        )}
      </div>
    </Drawer>
  );
};

export default DetailedView;
