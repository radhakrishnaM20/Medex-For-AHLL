import React, { useMemo } from "react";
import { Card, Row, Col, InputNumber, Button, Form, Input } from "antd";
const { TextArea } = Input;

const DenominationAcknowledgement = ({
  availableNotes,
  denominations,
  acknowledgeState,
  total,
  handleValueChange,
  handleSubmitAcknowledgement,
}: any) => {
  const [form] = Form.useForm();

  const hasDecimal = useMemo(() => total % 1 !== 0, [total]);
  const cashLimit = acknowledgeState.cashToAcknowledge;

  const onFinish = (values: any) => {
    handleSubmitAcknowledgement({
      ...values,
      total,
    });
  };

  return (
    <Card
      title="Enter Cash Denominations"
      bodyStyle={{ padding: "12px" }}
      className="rounded-xl shadow-sm"
    >
      <Row gutter={[16, 16]}>
        {availableNotes.map((note: any) => (
          <Col key={note} xs={12} sm={8} md={6} lg={4}>
            <Card size="small" className="text-center border border-gray-200 shadow-sm">
              <div className="font-semibold mb-2">₹{note}</div>
              <InputNumber
                min={0}
                style={{ width: "100%" }}
                value={denominations[note] || 0}
                onChange={(val) => handleValueChange(note, val)}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Form
        form={form}
        layout="inline"
        className="flex justify-between items-start mt-6 flex-wrap gap-4"
        onFinish={onFinish}
      >
        {/* Total */}
        <div className="text-lg font-semibold">
          Total:{" "}
          <span
            className={`${
              total > cashLimit ? "text-red-600" : "text-blue-600"
            }`}
          >
            ₹{total.toLocaleString()}
          </span>
        </div>

        {/* Round-off and Remarks */}
        <div className="flex gap-2 items-start">
          <Form.Item
            name="roundOffAmount"
            rules={[
              {
                required: hasDecimal,
                message: "Round-off amount is required for fractional totals",
              },
            ]}
          >
            <InputNumber
              precision={2}
              placeholder="Round-Off Amount"
              className="w-40 rounded-md"
            />
          </Form.Item>

          <Form.Item name="remarks">
            <TextArea
              placeholder="Enter Remarks..."
              style={{ height: 60, width: 320, resize: "none" }}
            />
          </Form.Item>
        </div>

        {/* Submit */}
        <Button
          type="primary"
          htmlType="submit"
          className="rounded-md bg-blue-500 text-white font-semibold border-blue-500"
          disabled={total === 0 || total > cashLimit}
        >
          Submit Acknowledgement
        </Button>
      </Form>
    </Card>
  );
};

export default DenominationAcknowledgement;
