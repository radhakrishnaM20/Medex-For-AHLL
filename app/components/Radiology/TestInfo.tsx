import React from "react";

function TestInfo({radiologyData}:any) {
  const conductionStatus = [
    "Patient Arrived",
    "Conduction completed",
    "Scheduled for transcriptionist",
    "Report in Progress",
    "Report Completed",
    "Validated",
  ];

  // const uploadDocuments = async (event: any) => {
  //   // setLoading(true);
  //   const file = event.target.files;
  //   let reader = new FileReader();
  //   reader.readAsDataURL(file[0]);
  //   reader.onload = (e) => {
  //     const imageData = { file: e.target?.result };
  //     // setEmployeeDocuments(imageData);
  //   };
  //   const formData = new FormData();
  //   formData.append("file", file[0]);
  //   const photoid = nanoid();
  //   const data = {
  //     photoid: photoid,
  //     thumbnailWidth: 65,
  //     thumbnailHeight: 65,
  //     file: formData,
  //   };
  //   const uploadResult = await blobService.uploadBlob(data);
  //   const result = JSON.parse(JSON.stringify(uploadResult));
  //   console.log(result, `blobyrll`);
  //   setBlobUrl(result.data.data.blobUrl);
  //   let passUrlToMedex = [
  //     {
  //       documentName: result?.data?.data?.extraInfo?.fileOriginalName,
  //       url: result?.data?.data?.blobUrl,
  //     },
  //   ];
  //   setPassUrlForMedex(passUrlToMedex);

  //   apiSchemaData.discountInfo.documentsForDiscount = passUrlToMedex;
  //   setApiSchemaData(apiSchemaData);
  //   setLoading(false);
  // };
  console.log(radiologyData,'radiology data in test file')
  return (
    <div>
      <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
        <div className="py-2  sm:px-6 lg:px-8">
          <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
            <table className="w-full p-2 m-1 divide-gray-200">
              <thead className="w-full  bg-blue-100 text-left ">
                <th className="pl-3">Test</th>
                <th>Conduction Status</th>
                <th>Result</th>
              </thead>
              <tbody className="bg-onPrimary divide-y divide-gray-200">
                <tr className="">
                  <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {console.log(radiologyData, "radiologyData?.sku?.itemName")}
                    {/* <li>{}</li> */}
                    {/* <ul>
                      <li>{radiologyData?.sku?.itemName}</li>
                    </ul> */}
                    {radiologyData?.sku?.itemName}
                    <div className="mt-1">
                      <a className="text-blue-500 cursor-pointer">
                        Add Document
                      </a>
                      |<a className="text-blue-500 cursor-pointer">Add Image</a>
                    </div>
                  </td>
                  <td>
                    <select
                      name=""
                      id=""
                      className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
                    >
                      <option value=""  hidden>
                        Select
                      </option>
                      {conductionStatus?.map((status:any)=>
                         <option >
                         {status}
                       </option>
                      )}
                    </select>
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td>
                    <select
                      name=""
                      id=""
                      className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
                    >
                      <option value="" hidden>
                        Select Template
                      </option>
                      <option value="">1</option>
                      <option value="">2</option>
                      <option value="">3</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestInfo;
