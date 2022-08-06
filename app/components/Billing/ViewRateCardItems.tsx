import { MedexOrderType } from "../../models/MedexOrder";
import content from "../../services/content.service";

function ViewRateCardItems({ retailRateCard }: any) {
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
                RateCard Name
              </th>

            </tr>
          </thead>
          <tbody className="bg-white divide-y  divide-gray-200">
            {retailRateCard?.map((item: any, idx: any) => {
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
