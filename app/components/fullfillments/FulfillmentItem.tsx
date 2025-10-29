import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Breadcrumb,
  Button,
  Card,
  Descriptions,
  Drawer,
  message,
  Skeleton,
  Statistic,
} from "antd";
import Link from "next/link";
import moment from "moment";
import { ArrowUpRight, FolderSync, MapPin } from "lucide-react";

import fulfillmentService from "../../services/fulfillment.service";
import StatusTimeline from "../dailogModals/status-timeline";
import StatusBadge from "../../common/Status/StatusBadge";
import { Status } from "../../constants/orders.constants";
import { ahllServiceTypes, MedexOrderType } from "../../models/MedexOrder";
import UpdateFulfillmentModal from "./UpdateModal";
import phleboservice from "../../services/phlebo.service";
import radiologyService from "../../services/radiology.service";
import cardiologyService from "../../services/cardiology.service";
import procedureService from "../../services/procedures.service";

const FulfillmentItem = (props: any) => {
  const { prefInfo } = props;
  const router: NextRouter = useRouter();
  // component variables
  const [loading, setLoading] = useState<boolean>(true);
  const [fullfillmentItem, setFulfillmentItem] = useState<any>(null);
  const [trackInfo, setTrackInfo] = useState<any>({
    open: false,
    statusArray: [],
  });
  const [updateInfo, setUpdateInfo] = useState<boolean>(false);

  // side-effects
  useEffect(() => {
    if (router.query?.fulfillmentId) {
      getFulfillmentInfo(router.query?.fulfillmentId);
    }
  }, [router]);

  async function getFulfillmentInfo(fulfillmentId: any) {
    try {
      setLoading(true);
      const result: any = await fulfillmentService.getFulfillmentDetails(
        fulfillmentId
      );
      setFulfillmentItem(result?.data?.fulfillment);
    } catch (error) {
      console.error(error);
      message.error(`Error while getting fulfillment item.`, 2);
    } finally {
      setLoading(false);
    }
  }

  function openBill(fulfillment: any) {
    if (
      MedexOrderType.CORPORATE_AGREEMENT === fulfillment?.orderInfo?.orderType
    ) {
      router.push({
        pathname: "../billing/corporatebill",
        query: { orderId: fulfillment?.orderInfo?.orderId },
      });
    }

    if (MedexOrderType.RETAIL === fulfillment?.orderInfo?.orderType) {
      router.push({
        pathname: "/billing/retailBill",
        query: { orderId: fulfillment?.orderInfo?.orderId },
      });
    }
    if (MedexOrderType.CUSTOM === fulfillment?.orderInfo?.orderType) {
      router.push({
        pathname: "../billing/viewCustomPage",
        query: { orderId: fulfillment?.orderInfo?.orderId },
      });
    }
  }

  async function handleTracking() {
    try {
      setTrackInfo((prev: any) => ({
        ...prev,
        open: true,
        loading: true,
      }));
      let service: string = fullfillmentItem.itemInfo.serviceType;
      let item: any = { fulfillment: [...fullfillmentItem.statusLog] };
      if (service === ahllServiceTypes.AHLL_LAB_TEST_SAMPLE_COLLECTION) {
        let labRes: any = await phleboservice.getTestByTestId(
          fullfillmentItem.itemInfo.itemId,
          fullfillmentItem?.orderInfo?.orderDisplayId
        );
        item = {
          ...item,
          'lab': [...labRes?.data?.sampleCollectionItems[0]?.statusLog || []],
        };
      } else if (service === ahllServiceTypes.AHLL_CARDIOLOGY_CONSULTATION) {
        let cardioRes: any = await cardiologyService.cardiologyTests({
          orderBillId: fullfillmentItem?.orderInfo?.orderBillId,
          search: fullfillmentItem?.itemInfo?.itemName,
        });
        item = {
          ...item,
          cardiology: [ ...cardioRes?.data?.data?.results[0]?.statusLog || [] ]
        }
      } else if (service === ahllServiceTypes.AHLL_RADIOLOGY_CONSULTATION) {
        let resInfo: any = await radiologyService.radiologyTests({
          orderBillId: fullfillmentItem?.orderInfo?.orderBillId,
          search: fullfillmentItem?.itemInfo?.itemName,
        });
        let radRes: any = resInfo?.data?.data?.results[0] || [];
        item = {
          ...item,
          radiology: [...radRes.statusLog],
        };
      } else {
        let prodRes: any = await procedureService.procedureTests({
          orderBillId: fullfillmentItem?.orderInfo?.orderBillId,
          search: fullfillmentItem?.itemInfo?.itemName,
        });
        item = {
          ...item,
          procedure: [ ...prodRes?.data?.data?.results[0]?.statusLog || [] ]
        }
      }
      setTrackInfo((prev: any) => ({
        ...prev,
        loading: false,
        timelines: item,
      }));
    } catch (error: any) {
      console.error(error);
      message.error(`Error while getting track info. Try again.`, 2);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="px-2 py-4 shadow-md bg-blue-50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Breadcrumb>
              <Breadcrumb.Item>
                <Link href={`/home`}>Home</Link>
              </Breadcrumb.Item>
              <Breadcrumb.Item>
                <Link href={`/fulfillments/dashboard`}>
                  Fulfillments Dashboard
                </Link>
              </Breadcrumb.Item>
              <Breadcrumb.Item href="">
                {fullfillmentItem?.fulfillmentDisplayId || "--"}
              </Breadcrumb.Item>
            </Breadcrumb>
            <StatusBadge status={fullfillmentItem?.status} />
          </div>
          <div className="flex items-center gap-3">
            <Button
              icon={<MapPin size={18} />}
              loading={loading}
              onClick={() => handleTracking()}
              className="flex items-center gap-1 rounded-md bg-blue-500 border-blue-500 text-white font-semibold"
            >
              Track
            </Button>
            <Button
              icon={<FolderSync size={18} />}
              loading={loading}
              disabled={!prefInfo?.config?.isUpdateFulfillmentEnable}
              onClick={() => setUpdateInfo(true)}
              className="flex items-center gap-1 rounded-md bg-green-500 border-green-500 text-white font-semibold"
            >
              Update
            </Button>
          </div>
        </div>
        <Card
          className="mx-2 rounded-md"
          bordered
          loading={loading}
          bodyStyle={{
            padding: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <Descriptions title={"Customer Info"} bordered>
            <Descriptions.Item label="Customer UHID">
              <Button
                onClick={() =>
                  router.push(
                    `/customer/${fullfillmentItem?.customerInfo?.medexUID}`
                  )
                }
                title="View Customer Page"
                type="text"
                className="flex items-center gap-1 text-blue-500 bg-transparent underline"
              >
                {fullfillmentItem?.customerInfo?.appUserDisplayId}
                <ArrowUpRight size={18} />
              </Button>
            </Descriptions.Item>
            <Descriptions.Item label="Customer Name">
              {fullfillmentItem?.customerInfo?.fullName}
            </Descriptions.Item>
            <Descriptions.Item label="Date Of Birth">
              {fullfillmentItem?.customerInfo?.dobInEpoch
                ? moment
                    .unix(fullfillmentItem?.customerInfo?.dobInEpoch)
                    .format("DD-MM-YYYY")
                : "--"}
            </Descriptions.Item>
            <Descriptions.Item label="Gender">
              {fullfillmentItem?.customerInfo?.appUserInfo?.gender}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {fullfillmentItem?.customerInfo?.email}
            </Descriptions.Item>
            <Descriptions.Item label="Mobile Number">
              {fullfillmentItem?.customerInfo?.phone}
            </Descriptions.Item>
            <Descriptions.Item label="Address">
              {fullfillmentItem?.customerInfo?.address
                ? fullfillmentItem?.customerInfo?.address
                : "--"}
            </Descriptions.Item>
          </Descriptions>
          <Descriptions title={"Order Info"} bordered>
            <Descriptions.Item label="Bill Id">
              <Button
                onClick={() => openBill(fullfillmentItem)}
                title="View Order"
                type="text"
                className="flex items-center gap-1 text-blue-500 bg-transparent underline"
              >
                {fullfillmentItem?.orderInfo?.orderBillId}
                <ArrowUpRight size={18} />
              </Button>
            </Descriptions.Item>
            <Descriptions.Item label="Visit Id">
              {fullfillmentItem?.orderInfo?.visitDisplayId}
            </Descriptions.Item>
            <Descriptions.Item label="Order Closed On">
              {fullfillmentItem?.orderInfo?.orderClosedAt
                ? moment
                    .unix(fullfillmentItem.orderInfo?.orderClosedAt)
                    .format("DD-MM-YYYY")
                : "--"}
            </Descriptions.Item>
          </Descriptions>
          <Descriptions title="Fulfillment Info" bordered>
            <Descriptions.Item label="Name">
              {fullfillmentItem?.itemInfo?.itemName || "--"}
            </Descriptions.Item>
            <Descriptions.Item label="Unit Price">
              <Statistic
                prefix={"₹"}
                valueStyle={{ fontSize: "14px" }}
                value={fullfillmentItem?.itemInfo?.unitPrice || "--"}
                precision={2}
              />
            </Descriptions.Item>
            <Descriptions.Item label="Price">
              <Statistic
                value={fullfillmentItem?.itemInfo?.price || "--"}
                precision={2}
                prefix={"₹"}
                valueStyle={{ fontSize: "14px" }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="Quantity">
              {fullfillmentItem?.itemInfo?.quantity
                ? Number(+fullfillmentItem?.itemInfo?.quantity)?.toFixed(2)
                : "--"}
            </Descriptions.Item>
            <Descriptions.Item label="Group">
              {fullfillmentItem?.itemInfo?.group?.groupName || "--"}
            </Descriptions.Item>
            <Descriptions.Item label="Sub-Group">
              {fullfillmentItem?.itemInfo?.subGroup?.subGroupName || "--"}
            </Descriptions.Item>
            <Descriptions.Item label="Item Type">
              {fullfillmentItem?.itemInfo?.itemType || "--"}
              {fullfillmentItem?.itemInfo?.itemType === "package" && (
                <Button
                  disabled
                  className="ml-2 rounded-md text-cyan-600 bg-white border-cyan-600"
                >
                  View Package
                </Button>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Facility">
              {fullfillmentItem?.facilityInfo?.facilityName || "--"}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </div>
      <Drawer
        title="Fulfillment Tracker"
        open={trackInfo.open}
        width={600}
        headerStyle={{
          background: "oklch(97% 0.014 254.604)",
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
        }}
        onClose={() =>
          setTrackInfo((prev: any) => ({
            ...prev,
            open: false,
            statusArray: [],
          }))
        }
        destroyOnClose={true}
        bodyStyle={{ padding: "8px 12px" }}
      >
        <Descriptions layout="vertical" bordered className="mb-4">
          <Descriptions.Item
            label="Item Name"
            contentStyle={{ fontWeight: "600" }}
          >
            {fullfillmentItem?.itemInfo?.itemName || fullfillmentItem?.itemName}
          </Descriptions.Item>
          <Descriptions.Item
            label="Item Type"
            contentStyle={{ fontWeight: "600" }}
          >
            {fullfillmentItem?.itemInfo?.itemType || fullfillmentItem?.itemType}
          </Descriptions.Item>
          <Descriptions.Item
            label="Department"
            contentStyle={{ fontWeight: "600" }}
          >
            {fullfillmentItem?.itemInfo?.department ||
              fullfillmentItem?.department ||
              "--"}
          </Descriptions.Item>
        </Descriptions>
        {trackInfo?.loading ? (
          <Skeleton active />
        ) : (
          <StatusTimeline timelines={trackInfo.timelines} />
        )}
      </Drawer>
      <UpdateFulfillmentModal
        open={updateInfo}
        setOpen={setUpdateInfo}
        fulfillmentInfo={fullfillmentItem}
        getFulfillmentInfo={getFulfillmentInfo}
      />
    </>
  );
};

export default FulfillmentItem;
