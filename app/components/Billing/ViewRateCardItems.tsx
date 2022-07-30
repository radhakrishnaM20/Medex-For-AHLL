import { MedexOrderType } from "../../models/MedexOrder";
import conetnt from "../../services/content.service";

function ViewRateCardItems({ tableItemData, retailRateCard, apiData }: any) {
  console.log(retailRateCard, "viewAllItems");

  return (
    <div>
      <div className="w-52">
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
                Item Price
              </th>
              {apiData?.orderType === MedexOrderType.RETAIL ? (
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  RateCard Name
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="bg-white divide-y  divide-gray-200">
            {apiData?.orderType === MedexOrderType.RETAIL
              ? retailRateCard?.map((item: any, idx: any) => {
                  return (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {item?.itemInfo?.group?.groupName}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {item?.itemInfo?.subGroup?.subGroupName}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {item?.itemInfo?.itemName}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {item?.itemInfo?.itemPrice}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {item?.rateCardName}
                      </td>
                    </tr>
                  );
                })
              : null}
            {tableItemData
              ? tableItemData[0].inclusions.map((skus: any, idx: any) => {
                  //let inclusions = JSON.parse(skus);
                  return (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {skus?.group?.groupName}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {skus?.subGroup?.subGroupName}
                      </td>
                      <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                        {skus?.itemName}
                      </td>
                    </tr>
                  );
                })
              : null}
            {/* //need to change a validatioin for rateCardId or
            itemsOfSelectedRateCard */}
            {/* {tableItemData ? (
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
                      {selectedRateCardItems?.itemPrice}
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
            )} */}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ViewRateCardItems;
