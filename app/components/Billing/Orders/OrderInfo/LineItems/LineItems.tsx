import { Checkbox, Statistic, TableColumnsType } from "antd";
import DataTableComponent from "../../../../../common/DataTable/DataTable";
import OrderStatusBadge from "../../../../../common/OrderStatusBadge/OrderStatusBadge";

const LineItemsComponent = (props: any) => {
    const { activeOrder, loading } = props;

    const columns: TableColumnsType<any[]> = [
        { key: "key", dataIndex: "key", title: "S.No", width: 80, fixed: "left", render(value, record, index) {
            return <div>{index + 1}</div>
        }, },
        { key: "itemName", dataIndex: "itemName", title: "Item Details", fixed: "left", width: 200 },
        { key: "rateCardInfo", dataIndex: "rateCardInfo", title: "Rate Card", fixed: "left", width: 220, render(value, record, index) {
            return <div>{value?.rateCardName}</div>
        }, },
        { key: "status", dataIndex: "status", title: "Status", width: 140, render(value, record, index) {
            return <OrderStatusBadge status={value} />
        }, },
        { key: "quantity", dataIndex: "quantity", title: "Quantity", width: 120 },
        { key: "homeCollect", dataIndex: "homeCollection", title: "Home Collection", width: 160, render(value, record, index) {
            return <Checkbox />
        }, },
        { key: "discountInfo", dataIndex: "discountInfo", title: "Discount", width: 140, render(value, record, index) {
            if (value?.discountType === "PERCENTAGE") {
                return <Statistic value={value?.discount} precision={2} valueStyle={{ fontSize: "14px" }} suffix={"%"} />
            }
            return <Statistic value={value?.discount} precision={2} valueStyle={{ fontSize: "14px" }} prefix={<span>&#8377;</span>} />
        }, },
        { key: "unitPrice", dataIndex: "unitPrice", title: "Unit Price", width: 140, render(value, record, index) {
            return <Statistic prefix={<span>&#8377;</span>} precision={2} value={value} valueStyle={{ fontSize: "14px" }} />
        }, },
        { key: "price", dataIndex: "price", title: "Gross value" , width: 160, render(value, record, index) {
            return <Statistic prefix={<span>&#8377;</span>} precision={2} value={value} valueStyle={{ fontSize: "14px" }} />
        },},
        { key: "priceAfterDiscount", dataIndex: "priceAfterDiscount", title: "Discounted Gross Value", width: 200, render(value, record, index) {
            return <Statistic prefix={<span>&#8377;</span>} precision={2} value={value} valueStyle={{ fontSize: "14px" }} />
        }, },
        { key: "taxAmount", dataIndex: "taxAmount", title: "Tax Amount", width: 140, render(value, record, index) {
            return <Statistic prefix={<span>&#8377;</span>} precision={2} value={value} valueStyle={{ fontSize: "14px" }} />
        }, },
        { key: "netValue", dataIndex: "netValue", title: "Net Value", width: 140, fixed: "right", render(value, record, index) {
            return <Statistic prefix={<span>&#8377;</span>} precision={2} value={value} valueStyle={{ fontSize: "14px" }} />
        }, },
    ]

    function handleSelectedRows(selectedKeys: any[], selectedRows: any[]) {
        debugger;
    }

    return (
        <div>
            <DataTableComponent rowSelection={true} handleRowSelection={handleSelectedRows} rowKey={"itemId"} loading={loading} tableData={activeOrder?.lineItems} columns={columns} scrollY={500} emptyText="No Items Found" />
        </div>
    )
};

export default LineItemsComponent;