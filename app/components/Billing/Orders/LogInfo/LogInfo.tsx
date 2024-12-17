import { List, Modal } from "antd";
import dayjs from "dayjs";

import OrderStatusBadge from "../../../../common/OrderStatusBadge/OrderStatusBadge";

type LogInfoPropsType = {
  openModal: boolean;
  setOpenModal: any;
  orderInfo: any;
};

const LogInfoComponent = (props: LogInfoPropsType) => {
  const { openModal, setOpenModal, orderInfo } = props;

  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY hh:mm:ss A"); // 'A' is for AM/PM
  };

  return (
    <Modal
      open={openModal}
      footer={""}
      onClose={() => setOpenModal(false)}
      onCancel={() => setOpenModal(false)}
      title={<div className="text-base">Log Details</div>}
    >
      <List
        bordered
        style={{ height: 300, overflow: "auto" }}
        itemLayout="horizontal"
        dataSource={orderInfo?.changelog}
        renderItem={(item: any) => (
          <List.Item actions={[<OrderStatusBadge status={item.status} />]}>
            <List.Item.Meta title={item.emailId.length > 0 ? item.emailId : "--"} description={`${item.remarks ? item.remarks : "--"} | ${convertEpochToFormattedDate(item.updatedAt)}`} />
          </List.Item>
        )}
      />
    </Modal>
  );
};

export default LogInfoComponent;
