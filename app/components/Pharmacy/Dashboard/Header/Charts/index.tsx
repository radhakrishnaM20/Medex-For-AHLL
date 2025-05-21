import { Line, Pie } from "@ant-design/charts";

const OrderChartsComponent = () => {
  const cards = Array.from({ length: 4 }, (_, index) => index + 1);

  const config = {
    data: [{ title: "Ben", value: 0 }],
    angleField: 'value',
    colorField: 'title',
  };

  const data = [
    { year: "1991", value: 3 },
    { year: "1992", value: 4 },
    { year: "1993", value: 3.5 },
    { year: "1994", value: 5 },
    { year: "1995", value: 4.9 },
    { year: "1996", value: 6 },
    { year: "1997", value: 7 },
    { year: "1998", value: 9 },
    { year: "1999", value: 13 },
  ];

  const props = {
    data,
    xField: "year",
    yField: "value",
  };

  return (
    <div className="flex w-full gap-4">
      {cards.map((card: any) => (
        <div
          key={card}
          className="border-1 border-gray-100 rounded-md p-4 w-full flex flex-col justify-between gap-4"
        >
          <div className="text-sm text-gray-700">Total Orders</div>
          <div className="text-4xl text-gray-900 font-bold">20</div>
          <div className="h-40">
            {/* <Line {...props} /> */}
            {/* <Pie {...config} /> */}
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrderChartsComponent;
