

function ViewCorporatePackageItems({ inclusions }: any) {
  console.log(inclusions,`inclusions`)
  return (
    <div>
      <div className="w-52">
        <table className="w-full divide-y  divide-gray-200">
          <thead className="bg-secondary-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider flex"
              >
                Service Group
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider"
              >
                Service Sub-Group Name
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider"
              >
                Item Name
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider"
              >
                Service Type
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y  divide-gray-200">
            {inclusions?.map((skus: any, idx: any) => {
              //let inclusions = JSON.parse(skus);
              return (
                  <tr key={idx}>
                    {console.log (skus?.itemInfo?.group?.groupName,"getting skus")}
                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {skus?.group?.groupName ? skus?.group?.groupName : skus?.itemInfo?.group?.groupName}
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {skus?.subGroup?.subGroupName ? skus?.subGroup?.subGroupName : skus?.itemInfo?.subGroup?.subGroupName}
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {skus?.itemName ? skus?.itemName : skus?.itemInfo?.itemName}
                    </td>
                    <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                      {skus?.serviceType ? skus?.serviceType : skus?.itemInfo?.serviceType}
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

export default ViewCorporatePackageItems;
