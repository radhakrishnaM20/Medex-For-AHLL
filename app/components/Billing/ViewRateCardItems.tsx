import conetnt from "../../services/content.service";

function ViewRateCardItems({
  itemsOfSelectedRateCard,
  agreementLineItems,
  tableItemData,
}: any) {
  console.log(tableItemData,"view items");
  console.log(agreementLineItems, "agreement line items in view");
  return (
    <div>
      <div
        className={
          itemsOfSelectedRateCard.length > 10
            ? "shadow m-auto  border-b  overflow-y-auto   border-gray-200 sm:rounded-lg w-full"
            : "shadow"
        }
        style={
          itemsOfSelectedRateCard.length > 10
            ? { height: "500px" }
            : { height: "auto" }
        }
      >
        <table className="w-full divide-y  divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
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
              </th>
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
                Price
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y  divide-gray-200">
            {/* //need to change a validatioin for rateCardId or
            itemsOfSelectedRateCard */}
            {tableItemData.length ? (
              tableItemData.map((selectedRateCardItems: any, idx: number) => {
                return (
                  <tr key={idx}>
                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {selectedRateCardItems?.group?.groupName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                      {selectedRateCardItems?.subGroup?.subGroupName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                      {selectedRateCardItems?.itemName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                      {selectedRateCardItems?.unitPrice}
                    </td>
                  </tr>
                );
              })
            ) : agreementLineItems ? (
              (agreementLineItems?.skus
                ? agreementLineItems?.skus
                : agreementLineItems
              ).map((selectedRateCardItems: any, idx: any) => (
                <tr key={idx}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {selectedRateCardItems?.skuGroup?.skuGroupName
                      ? selectedRateCardItems?.skuGroup?.skuGroupName
                      : selectedRateCardItems?.itemInfo?.group?.groupName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                    {selectedRateCardItems?.skuSubGroup?.skuSubGroupName
                      ? selectedRateCardItems?.skuSubGroup?.skuSubGroupName
                      : selectedRateCardItems?.itemInfo?.subGroup?.subGroupName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                    {selectedRateCardItems?.skuName
                      ? selectedRateCardItems?.skuName
                      : selectedRateCardItems?.itemInfo?.itemName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                    {selectedRateCardItems?.skuPrice
                      ? selectedRateCardItems?.skuPrice
                      : selectedRateCardItems?.itemInfo?.itemPrice}
                  </td>
                </tr>
              ))
            ) : (
              <p>Please select a rate card</p>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewRateCardItems;
