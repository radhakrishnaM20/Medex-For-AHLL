import { useEffect, useState } from "react";
import { Button, message, TableColumnsType } from "antd";
import { Download } from "lucide-react";

import { formatUnixToDDMMYYYYWithTime } from "../../../../utilities/commons";
import DataTable from "../../../../common/DataTable/DataTableComponent";
import ordersService from "../../../../services/orders.service";
import StatusBadge from "../../../../common/Status/StatusBadge";
import blobService from "../../../../services/blob.service";
import { useAppSelector } from "../../../../redux/hooks";
import { RootState } from "../../../../redux/store";

const GenericDocuments = () => {
  const { customerInfo } = useAppSelector((state: RootState) => state.customer);
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [tableData, setTableData] = useState<any[]>([]);

  async function handleDownload(url: string) {
    try {
      const blobName = url.split("/blob/blob/");
      const result: any = await blobService.getShortLivedUrl(blobName[1]);
      window.open(result.url);
    } catch (error: any) {
      console.error(error);
      message.error(`Error while fetching document. Try again.`, 2);
    }
  }

  const columns: TableColumnsType<any[]> = [
    {
      key: "id",
      dataIndex: "id",
      title: "S.NO",
      render(value, record, index) {
        return <div className="w-12">{value}</div>;
      },
    },
    {
      key: "orderDisplayId",
      dataIndex: "orderDisplayId",
      title: "Order Display Id",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "billNo",
      dataIndex: "billNo",
      title: "Bill No",
      render(value, record, index) {
        return <div className="w-32">{value}</div>;
      },
    },
    {
      key: "uploadedAt",
      dataIndex: "uploadedAt",
      title: "Uploaded Date",
      render(value, record, index) {
        return (
          <div className="w-44">{formatUnixToDDMMYYYYWithTime(value)}</div>
        );
      },
    },
    {
      key: "orderType",
      dataIndex: "orderType",
      title: "Order Type",
      render(value, record, index) {
        return (
          <div className="w-28">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      key: "documentName",
      dataIndex: "documentName",
      title: "Document Name",
      render(value, record, index) {
        return <div className="w-48">{value}</div>;
      },
    },
    {
      key: "url",
      dataIndex: "url",
      title: "Actions",
      align: "center",
      render(value, record, index) {
        return (
          <div title="Download" className="w-12">
            <Button
              onClick={() => handleDownload(value)}
              type="text"
              className="w-full flex items-center justify-center text-blue-500"
              icon={<Download />}
            ></Button>
          </div>
        );
      },
    },
  ];

  function convertOrderObjToDocList(list: any) {
    let arr: any[] = [];
    list.forEach((item: any) => {
      let obj: any = {
        orderDisplayId: item.orderDisplayId,
        billNo: item.orderBillId,
        orderType: item.orderType,
      };
      item.genericDocumentsUpload.forEach((doc: any, index: number) => {
        let childOne: any = {
          ...obj,
          id: index + 1,
          documentName: doc.documentName,
          uploadedAt: doc.createdAt,
          url: doc.url,
        };
        arr.push(childOne);
      });
    });
    return arr;
  }

  useEffect(() => {
    (async () => {
      let payload: any = {
        patientId: customerInfo?.appUserId,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      };
      setLoading(true);
      let ordersResult: any = await ordersService.Getordersbyid(payload);
      let orderslist: any = ordersResult?.data?.ahllOrder;
      orderslist = orderslist.filter(
        (item: any) => item?.genericDocumentsUpload?.length > 0
      );
      let list: any = convertOrderObjToDocList(orderslist);
      setTableData(list.sort((a: any, b: any) => b.date - a.date));
      setTimeout(() => setLoading(false), 500);
    })();
  }, []);

  return (
    <div className="mt-4">
      <DataTable
        rowKey={"documentId"}
        scrollY={500}
        loading={loading}
        dataSource={tableData}
        columns={columns}
        emptyText="No Generic Documents Found"
      />
    </div>
  );
};

export default GenericDocuments;
