import conetnt from "../../services/content.service";

function ViewRateCardItems({ itemsOfSelectedRateCard, rateCardId }: any) {
  console.log(itemsOfSelectedRateCard, rateCardId, "rate card id in view");
  console.log(rateCardId, "rate card id passed");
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
            {itemsOfSelectedRateCard ? (
              itemsOfSelectedRateCard?.map((selectedRateCardItems: any, idx: number) => {
                return (
                  <tr key={idx}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {
                        selectedRateCardItems?.item?.serviceGroup
                          ?.serviceGroupName
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                      {
                        selectedRateCardItems?.item?.serviceSubGroup
                          ?.serviceSubGroupName
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                      {selectedRateCardItems?.item?.itemName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-left">
                      {selectedRateCardItems?.item?.itemPrice}
                    </td>
                  </tr>
                );
              })
            ) : (
              <p className="text-center font-bold">Please select a Rate Card</p>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewRateCardItems;
