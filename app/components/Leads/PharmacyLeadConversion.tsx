import { useEffect, useMemo, useState } from "react";
import {
  Descriptions,
  Form,
  InputNumber,
  message,
  Modal,
  Statistic,
  Steps,
  Table,
} from "antd";
import { useWatch } from "antd/lib/form/Form";

import PharmacyUsersService from "../../services/pharmacyUsers.service";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";

const PharmacyLeadConversion = (props: any) => {
  const { router, open, setOpen, decodedTokenInfo } = props;
  const [form] = Form.useForm();
  const pharmacyUsersService = new PharmacyUsersService();
  const pharmacyOrdersService = new PharmacyOrdersService();
  const [current, setCurrent] = useState<number>(0);
  const [allValues, setAllValues] = useState({});
  const [loading, setLoading] = useState<boolean>(true);
  const [activeBatchesList, setActiveBatchesList] = useState<any[]>([]);

  const valuesList: any = useWatch([], form);

  const stepsList = useMemo(() => {
    if (!open.lead) return [];

    return open.lead.lineItems.map((item: any) => {
      const availedQty = Object.entries(allValues || {})
        .filter(([key]) => key.startsWith(item.itemId))
        .reduce((sum, [, value]) => sum + (Number(value) || 0), 0);
      return {
        title: (
          <div
            style={{
              maxWidth: 120,
              whiteSpace: "normal",
              wordBreak: "break-word",
              textAlign: "left",
              lineHeight: "1.2",
            }}
          >
            {item?.itemName}
          </div>
        ),
        description: (
          <div className="flex flex-col">
            <span>Prescribed Qty: {item?.quantity || "--"}</span>
            <span>Availed Qty: {availedQty}</span>
          </div>
        ),
      };
    });
  }, [open.lead, allValues]);

  useEffect(() => {
    if (open.open) {
      addNewBatches(open.lead.lineItems[0]);
    }
  }, [open.open]);

  async function addNewBatches(lineItem: any) {
    try {
      const batchesList: any =
        await pharmacyUsersService.searchProductsInFacility({
          facility: decodedTokenInfo.facility.facilityId,
          search: lineItem.itemId,
        });
      let itemsData = [];
      for (let item of batchesList.items_data) {
        let availQty =
          await pharmacyUsersService.getAvailableQtyForABatchInItem({
            item_id: item.item_id,
            mrp: item.mrp,
            unit_cost: item.unit_cost,
            expiry_date: item.expiry_date,
            care_center_id: decodedTokenInfo.facility.facilityId,
            batch_no: item.batch_no,
            gst_per: item.gst_per,
            cgst: item.cgst,
            sgst: item.sgst,
            igst: item.igst,
          });
        itemsData.push({ ...item, stock: availQty });
      }
      setActiveBatchesList(itemsData);
    } catch (error: any) {
      console.error(error);
      message.error(`Error while fetching Pharmacy Items.`, 2);
    } finally {
      setLoading(false);
    }
  }

  async function handleCurrent(index: number) {
    setCurrent(index);
    setLoading(true);
    await addNewBatches(open?.lead?.lineItems?.[index]);
    form.setFieldsValue(allValues);
  }

  async function handleSubmit(values: any) {
    try {
      setLoading(true);
      if (Object.keys(allValues).length === 0) {
        message.error(`Select at least one line item to proceed.`, 2);
        return;
      } else {
        const result: any = await pharmacyOrdersService.convertLeadToOrder({
          ...open.lead,
          values: allValues,
        });
        if (result) {
          setOpen({ open: false, lead: null });
          form.resetFields();
          setAllValues({});
          message.success(`Pharmacy lead converted successfully.`, 2);
          router.push(`/pharmacy/orders/create?orderId=${result.orderId}`);
        }
      }
    } catch (error: any) {
      message.error(`Error while converting lead.`, 2);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      destroyOnClose
      okText="Create Order"
      onOk={() => form.submit()}
      okButtonProps={{
        className: "rounded-md bg-green-600 border-green-600 font-semibold",
        loading: loading,
      }}
      cancelButtonProps={{
        className: "rounded-md font-semibold text-gray-700 border-gray-300",
        loading: loading,
      }}
      width={"70%"}
      title="Pharmacy Lead Conversion"
      open={open.open}
      onCancel={() => {
        setOpen({ open: false, lead: null });
        form.resetFields();
        setAllValues({});
      }}
    >
      <div className="flex flex-col gap-2">
        <Descriptions bordered>
          <Descriptions.Item label="Patient Name">
            {open?.lead?.customerInfo?.name || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Patient UHID">
            {open?.lead?.customerInfo?.UHID || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Age | Gender">
            {open?.lead?.customerInfo?.age || "--"} |{" "}
            {open?.lead?.customerInfo?.gender || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Doctor Name">
            {open?.lead?.doctorInfo?.doctorName || "--"}
          </Descriptions.Item>
          <Descriptions.Item label="Doctor Speciality">
            {open?.lead?.doctorInfo?.speciality || "--"}
          </Descriptions.Item>
        </Descriptions>
        <div style={{ overflowX: "auto" }}>
          <Steps
            className="w-max"
            current={current}
            onChange={(index) => handleCurrent(index)}
            items={stepsList}
          />
        </div>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onValuesChange={(changed, values) => {
            console.log(values);
            setAllValues((prev: any) => ({ ...prev, ...values })); // keep everything here
          }}
        >
          {open.lead?.lineItems?.map((item: any, index: number) => (
            <div
              key={item.itemId}
              style={{ display: current === index ? "block" : "none" }}
            >
              <Table
                rowKey="batch_no"
                bordered
                loading={loading && current === index}
                dataSource={
                  current === index
                    ? activeBatchesList
                    : item._cachedBatches || []
                }
                pagination={false}
                columns={[
                  { title: "Batch", dataIndex: "batch_no" },
                  { title: "Expiry", dataIndex: "expiry_date" },
                  { title: "Stock", dataIndex: "stock" },
                  {
                    title: "MRP",
                    dataIndex: "pack_mrp",
                    render(value, record, index) {
                      return (
                        <Statistic
                          value={value}
                          precision={2}
                          prefix={"₹"}
                          valueStyle={{ fontSize: "14px" }}
                        />
                      );
                    },
                  },
                  {
                    title: "Dispense Qty",
                    render: (_, batch) => (
                      <Form.Item
                        name={`${batch.item_id}+${batch.batch_no}+${batch.expiry_date}+${batch.unit_cost}+${batch.mrp}`}
                      >
                        <InputNumber
                          className="rounded-md"
                          min={0}
                          max={batch.stock}
                        />
                      </Form.Item>
                    ),
                  },
                ]}
              />
            </div>
          ))}
        </Form>
      </div>
    </Modal>
  );
};

export default PharmacyLeadConversion;
