

function ViewRateCardItems({ retailRateCard }: any) {
  console.log(retailRateCard, "viewAllItems");

  return (
    <div>
      <div className="w-56">
        <table className="w-full divide-y  divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              {/* <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
              >
                Service Group
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Service Sub-Group Name
              </th> */}
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Item Name
              </th>
              {/* <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Service Type
              </th> */}
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                RateCard Name
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y  divide-gray-200">
            {retailRateCard?.map((item: any, idx: any) => {
              return (
                <tr key={idx}>
                  {/* <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {item?.sku?.skuGroup?.skuGroupName}
                  </td>
                  <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {item?.sku?.skuSubGroup?.skuSubGroupName}
                  </td> */}
                  <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {item?.sku?.skuName}
                  </td>
                  {/* <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {item?.sku?.serviceType}
                  </td> */}
                  {console.log(item,'items in side bar')
                  }
                  <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                    {item?.rateCardName}
                  </td>
                  
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewRateCardItems;
