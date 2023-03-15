function ViewRateCardItems({ retailRateCard }: any) {
  return (
    <div className="w-2xl overflow-x-scroll">
      <table className="divide-y divide-gray-200">
        <thead className="bg-gray-100">
          <tr>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Item Name
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              RateCard Name
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {retailRateCard?.map((item: any, idx: any) => {
            return (
              <tr key={idx}>
                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                  {item?.sku?.skuName}
                </td>
                <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                  {item?.rateCardName}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ViewRateCardItems;
