import { Breadcrumb, Button } from "antd";
import { MedexOrderStatus, MedexOrderType } from "../../../models/MedexOrder";
import StatusBadge from "../../../common/Status/StatusBadge";
import Link from "next/link";

type HeaderProps = {
  orderType: MedexOrderType | any;
  status: MedexOrderStatus;
  visitId: string;
};

const BillHeaderComponent = (props: HeaderProps) => {
    const { orderType, status, visitId } = props;

  return (
    <>
      <div>
        <Breadcrumb>
          <Breadcrumb.Item key={"home"}>
            <Link href={"/home"}>
              <span className="cursor-pointer">Home</span>
            </Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item key={orderType}>
            <Link href="/pharmacy/orders">
              <span className="cursor-pointer">Pharmacy Orders</span>
            </Link>
          </Breadcrumb.Item>
        </Breadcrumb>
        <StatusBadge status={props.status} />
        <div>
          <Button></Button>
        </div>
      </div>
    </>
  );
};

export default BillHeaderComponent;
