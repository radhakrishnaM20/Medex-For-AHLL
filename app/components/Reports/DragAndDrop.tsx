import { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { Row, Col, Card, Button, Input, Tooltip, message } from "antd";
import { DeleteOutlined, DragOutlined } from "@ant-design/icons";

import reportCongif from "../../services/reportConfig.service";

const DragDropExample = ({ filters, loading, selectedFormat, setFilters, favourites, setFavourites }: any) => {
  const [favName, setFavName] = useState<any>(null);

  useEffect(() => {
    if (filters.selectedFavourite) {
      let favItem: any = favourites.find((item: any) => item.favReportId === filters.selectedFavourite);
      setFavName(favItem.favReportName);
    }
  },[filters.selectedFavourite]);

  const onDragEnd = (result: any) => {
    const { source, destination } = result;
    if (!destination) return;

    let newAvailable = Array.from(
      filters.columns.sort((a: string, b: string) => a.localeCompare(b))
    );
    let newSelected = Array.from(
      filters.selectedColumns.sort((a: string, b: string) => a.localeCompare(b))
    );
    if (
      source.droppableId === "available" &&
      destination.droppableId === "selected"
    ) {
      const [moved] = newAvailable.splice(source.index, 1);
      newSelected.splice(destination.index, 0, moved);
    }
    else if (
      source.droppableId === "selected" &&
      destination.droppableId === "available"
    ) {
      const [moved] = newSelected.splice(source.index, 1);
      newAvailable.splice(destination.index, 0, moved);
    }
    else if (
      source.droppableId === "available" &&
      destination.droppableId === "available"
    ) {
      const [moved] = newAvailable.splice(source.index, 1);
      newAvailable.splice(destination.index, 0, moved);
    }
    else if (
      source.droppableId === "selected" &&
      destination.droppableId === "selected"
    ) {
      const [moved] = newSelected.splice(source.index, 1);
      newSelected.splice(destination.index, 0, moved);
    }
    newAvailable = newAvailable.sort((a: any, b: any) => a.localeCompare(b));
    newSelected = newSelected.sort((a: any, b: any) => a.localeCompare(b));
    setFilters((prev: any) => ({ ...prev, columns: newAvailable, selectedColumns: newSelected }));
  };

  const removeSelected = (index: number) => {
    const item = filters.selectedColumns[index];
    let columns: any = [...filters.columns, item];
    let selctedColumns: any = filters.selectedColumns.filter(
      (_: any, i: number) => i !== index
    );
    columns = columns.sort((a: any, b: any) => a.localeCompare(b));
    selctedColumns = selctedColumns.sort((a: any, b: any) =>
      a.localeCompare(b)
    );
    setFilters((prev: any) => ({
      ...prev,
      columns: columns,
      selectedColumns: selctedColumns,
    }));
  };

  async function handleFavouriteSelection() {
    try {
      if (filters?.selectedColumns?.length === 0) {
        message.error(`No Columns Selected to Save Favourite.`, 2);
      } else {
        let payload: any = {
          reportCategory: selectedFormat.category,
          reportName: selectedFormat?.reportInfo?.reportname,
          favReportName: favName,
          favReportColumns: filters.selectedColumns,
        };
        const result = await reportCongif.addFavoriteList(payload);
        if (result) {
          message.success(`Favourite List added successfully.`, 2);
        }
      }
    } catch (error: any) {
      message.error(`Something went wrong. Try again.`, 2);
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Row gutter={16}>
        {/* Available Fields */}
        <Col style={{ width: "35%" }}>
          <Card
            id="customheader"
            title="Available Fields"
            loading={loading}
            className="rounded-md"
            headStyle={{
              padding: "4px",
              borderTopLeftRadius: "5px",
              borderTopRightRadius: "5px",
              color: "#0081a0",
              background: "#F2FAFC",
              minHeight: "max-content",
            }}
            bodyStyle={{ padding: 8, height: "440px", overflow: "auto" }}
          >
            <Button
              className="rounded-md mb-2 bg-white text-gray-900 font-semibold"
              onClick={() =>
                setFilters((prev: any) => ({
                  ...prev,
                  selectedColumns: filters.columns,
                  columns: [],
                }))
              }
            >
              Select All
            </Button>
            <Droppable droppableId="available">
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps}>
                  {filters.columns.map((item: any, index: number) => (
                    <Draggable
                      key={item}
                      draggableId={item.toString()}
                      index={index}
                    >
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="flex items-center justify-start gap-2 py-1 px-2 mb-2 border-gray-200 border-1 rounded-md"
                          style={{
                            ...provided.draggableProps.style,
                          }}
                        >
                          <span {...provided.dragHandleProps}>
                            <DragOutlined
                              style={{ cursor: "grab", marginRight: 8 }}
                            />
                          </span>
                          {item}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </Card>
        </Col>

        {/* Selected Fields */}
        <Col style={{ width: "35%" }}>
          <Card
            id="customheader"
            className="rounded-md"
            loading={loading}
            title="Selected Fields"
            headStyle={{
              padding: "4px",
              borderTopLeftRadius: "5px",
              borderTopRightRadius: "5px",
              color: "#0081a0",
              background: "#F2FAFC",
              minHeight: "max-content",
            }}
            bodyStyle={{ padding: 8, height: "440px", overflow: "auto" }}
          >
            <Droppable droppableId="selected">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  style={{ minHeight: 100, padding: 8 }}
                  {...provided.droppableProps}
                >
                  {filters.selectedColumns.map((item: any, index: number) => (
                    <Draggable key={item} draggableId={item} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="flex items-center py-1 px-2 mb-4 border-1 border-gray-200 rounded-md justify-between"
                          style={{
                            ...provided.draggableProps.style,
                          }}
                        >
                          <span>{item}</span>
                          <Tooltip title="Remove Selection" placement="right">
                            <Button
                              type="text"
                              className="text-red-500"
                              icon={<DeleteOutlined width={18} height={18} />}
                              onClick={() => removeSelected(index)}
                            />
                          </Tooltip>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </Card>
        </Col>

        {/* Other Card */}
        <Col style={{ width: "30%" }} className="flex justify-end items-end">
          <div className="flex items-end gap-2 w-full">
            <div className="flex flex-col gap-1 w-full">
              <label htmlFor="favourite" className="font-normal text-md">
                Favourite Name
              </label>
              <Input
                id="favourite"
                value={favName}
                onChange={(e: any) => setFavName(e.target.value)}
                placeholder="Enter Favourite Name"
                className="rounded-md w-full"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="saveBtn" className="font-normal text-md">
                &nbsp;
              </label>
              <Button
                disabled={!(favName && favName?.trim()?.length > 0)}
                loading={loading}
                onClick={() => handleFavouriteSelection()}
                className="w-max rounded-md font-semibold text-white bg-[#fbb900] border-[#fbb900]"
              >
                Save Favourite
              </Button>
            </div>
          </div>
        </Col>
      </Row>
    </DragDropContext>
  );
};

export default DragDropExample;
