import { useEffect, useState, useCallback, memo } from "react";
import { Select, Spin } from "antd";
import { FixedSizeList as List, ListOnItemsRenderedProps } from "react-window";

const { Option } = Select;

export interface InfiniteScrollWindowProps<RecordType> {
  columns: { title: string; dataIndex: string; width: string }[];
  fetchData: (
    page: number,
    pageSize: number,
    sortOrder: "asc" | "desc"
  ) => Promise<{
    data: RecordType[];
    total: number;
  }>;
  count: number;
  refreshKey: boolean;
  pageSize?: number;
  rowHeight?: number;
  height?: number;
}

export function InfiniteScrollWindow<RecordType extends { key: React.Key }>({
  columns,
  fetchData,
  count,
  refreshKey,
  pageSize = 50,
  rowHeight = 50,
  height = 500,
}: InfiniteScrollWindowProps<RecordType>) {
  const [data, setData] = useState<RecordType[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const loadMore = useCallback(async () => {
    if (loading || data.length >= count) return;

    setLoading(true);
    try {
      const res = await fetchData(page, pageSize, sortOrder);
      setData((prev) => [...prev, ...res.data]);
    } finally {
      setLoading(false);
      setPage((prev) => prev + 1);
    }
  }, [loading, data.length, page, fetchData, count, pageSize, sortOrder, refreshKey]);

  // 👇 Reset data on refresh
  useEffect(() => {
    setData([]);
    setPage(1);
  }, [refreshKey]);

  // Initial load after reset
  useEffect(() => {
    if (page === 1 && data.length === 0 && !loading) {
      loadMore();
    }
  }, [page, data.length, loading, loadMore]);

  // When sort changes, reload
  useEffect(() => {
    setData([]);
    setPage(1);
  }, [sortOrder]);

  // Trigger loadMore when scrolling
  const handleItemsRendered = ({ visibleStopIndex }: ListOnItemsRenderedProps) => {
    if (data.length === 0) return;

    if (visibleStopIndex >= data.length - 10 && !loading) {
      loadMore();
    }
  };

  const Row = ({
    index,
    style,
  }: {
    index: number;
    style: React.CSSProperties;
  }) => {
    const item = data[index];
    if (!item) {
      return (
        <div style={{ ...style, padding: "0 12px" }}>
          <Spin />
        </div>
      );
    }

    return (
      <div
        style={{
          ...style,
          display: "flex",
          borderBottom: "1px solid #f0f0f0",
          alignItems: "center",
        }}
      >
        {columns.map((col) => (
          <div
            key={col.dataIndex}
            style={{
              width: col.width,
              padding: "0 12px",
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
          >
            {item[col.dataIndex as keyof RecordType]}
          </div>
        ))}
      </div>
    );
  };

  const hasMore = () => data.length < count;

  return (
    <div style={{ border: "1px solid #f0f0f0" }}>
      {/* Sort Dropdown */}
      <div
        className="flex justify-end gap-2 items-center p-2"
        style={{
          background: "#fafafa",
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        <div>Sort Order:</div>
        <Select
          value={sortOrder}
          onChange={(value) => {
            setSortOrder(value);
          }}
          style={{ width: 100 }}
        >
          <Option value="asc">A to Z</Option>
          <Option value="desc">Z to A</Option>
        </Select>
      </div>

      {/* Header */}
      <div
        style={{
          display: "flex",
          fontWeight: "bold",
          borderBottom: "1px solid #f0f0f0",
          background: "#fafafa",
          alignItems: "center",
          height: rowHeight,
        }}
      >
        {columns.map((col) => (
          <div
            key={col.dataIndex}
            style={{
              width: col.width,
              padding: "0 12px",
            }}
          >
            {col.title}
          </div>
        ))}
      </div>

      {/* Virtualized list */}
      <List
        height={height}
        itemCount={hasMore() ? data.length + 1 : data.length}
        itemSize={rowHeight}
        width="100%"
        onItemsRendered={handleItemsRendered}
      >
        {Row}
      </List>

      {/* No more data */}
      {!hasMore() && (
        <div style={{ textAlign: "center", padding: 12, color: "#888" }}>
          No more data
        </div>
      )}
    </div>
  );
}
