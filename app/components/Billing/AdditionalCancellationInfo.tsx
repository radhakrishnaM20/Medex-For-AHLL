import moment from "moment";
import { dateNew } from "./ReUsableFunctions";

export const AdditionalCancellationInfo = ({apiSchemaData}:any) => {
  console.log("1234", apiSchemaData);
  // var cancelledAt = new Date(cancelInfo?.cancelInfo?.cancelledAt * 1000)
  // console.log("cancelled at", cancelledAt)

  return (
    <div>
      <div className="w-full h-10" style={{ backgroundColor: "#f3f4f6" }}>
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6 ">
          <p className="text-lg mb-8 -mt-3" style={{ fontWeight: "300" }}>
            Additional Info:
          </p>

          <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-6">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500">
                Reason for cancellation
              </dt>
              <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                <p>{apiSchemaData?.cancelInfo?.cancelReason}</p>
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500">
                Cancelled At
              </dt>
              <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                <p>
                  {
                    apiSchemaData?.cancelInfo?.cancelledAt?(
                      dateNew(apiSchemaData?.cancelInfo?.cancelledAt)
                      // moment(new Date(apiSchemaData?.cancelInfo?.cancelledAt * 1000)).utc(true).format("hh:mm:ss A")
                    ):""
                  // apiSchemaData?.cancelInfo?.cancelledAt=== undefined|| apiSchemaData?.cancelInfo?.cancelledAt===null?null:(
                    
                  //   dateNew(apiSchemaData?.cancelInfo?.cancelledAt)
                  //   <br />
                  //   {moment(new Date(apiSchemaData?.cancelInfo?.cancelledAt * 1000))
                  //     .utc(true)
                  //     .format("hh:mm:ss A")}
                  // moment(
                  //   apiSchemaData?.cancelInfo?.cancelledAt
                  // ).format("lll")
                  //   ? moment(
                  //       apiSchemaData?.cancelInfo?.cancelledAt
                  //     ).format("lll")
                  //   : "---"
                  //  )
                  }
                  {" "}
                  {
                    apiSchemaData?.cancelInfo?.cancelledAt?(
                      // dateNew(apiSchemaData?.cancelInfo?.cancelledAt)
                      moment(new Date(apiSchemaData?.cancelInfo?.cancelledAt * 1000)).utc(true).format("hh:mm:ss A")
                    ):""
                  }
                </p>
              </dd>
            </div>

            {apiSchemaData?.refundInfo?.refundTypes?.refundType ===
            "bank_transfer" ? (
                 <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Account Name
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                  <p>{apiSchemaData?.refundInfo?.refundTypes?.refundDetails?.accountName}</p>
                </dd>
              </div>             
            ) : null}
            {apiSchemaData?.refundInfo?.refundTypes?.refundType ===
            "bank_transfer" ? ( 
            <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500">
              Account Number
            </dt>
            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
              <p>{apiSchemaData?.refundInfo?.refundTypes?.refundDetails?.accountNo}</p>
            </dd>
          </div>
          ) : null}
            {apiSchemaData?.refundInfo?.refundTypes?.refundType ===
              "bank_transfer" ? (
              <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-gray-500">
                IFSC
              </dt>
              <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                <p>{apiSchemaData?.refundInfo?.refundTypes?.refundDetails?.ifsc}</p>
              </dd>
            </div>) : null}
              {apiSchemaData?.refundInfo?.refundTypes?.refundType ===
                "bank_transfer" ? (<div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Supporting Documents
                </dt>
                {apiSchemaData?.refundInfo?.refundTypes.supportDocument?.map((doc : any)=> <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                  <p className="underline text-blue-600">
                    {console.log(apiSchemaData?.refundInfo?.refundTypes.supportDocument, "docssss")}
                  <a href={doc.url} className="text-blue" target="_blank" >
                    {doc?.documentName}</a>
                  </p>
                </dd> )}
                
              </div>) : null}


            {apiSchemaData?.refundInfo?.refundTypes?.refundType ==
            "upi" ? (
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  UPI ID
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                  <p>{apiSchemaData?.refundInfo?.refundTypes?.refundDetails?.upiId}</p>
                </dd>
              </div>

              ) : null}  

          </dl>
        </div>
      </div>
    </div>
  );
};
