export const AdditionalCancellationInfo = (apiSchemaData: any) => {

  console.log("apischemadata", apiSchemaData)

  return (
    <div >
      <div className="w-full h-10" style={{ backgroundColor: "#f3f4f6" }}>
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <p className="text-lg mb-8 -mt-3" style={{ fontWeight: "300" }}>
            Additional Info: {" "}
          </p>
          
          <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500">
                Reason for cancellation
              </dt>
              <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                  <p>
                    {/* {apiSchemaData?.apiSchemaData?.cancelInfo?.cancelReason} */}
                    </p>
              </dd>
            </div>
          </dl>

        </div>
      </div>
    </div>
  );
};
