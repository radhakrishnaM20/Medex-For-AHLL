const CollectSample = () => {
  const sampleData = {
    PatientDetails: {
      PatientId: "123456",
      Name: "Uday N",
      Age: "23 yrs",
      Gender: "Male",
      Department: "GENERAL",
      Doctor: "Ms.sangeetha",
      RegDate: "30/8/2022",
      ReferredBy: "SELF",
    },
    CollectionDetails: {
      CollectionCenter: "IN HOUSE",
      CollectedBy: "Some person",
    },
    OrderDetails: {
      OrderNo: "987654323",
      OrderDate: "30/8/2022",
      OrderTime: "12:00PM",
      Department: "Haematology",
    },
    Tests: {
      TestName: "COMPLETE BLOOD COUNT (CBC)",
      SampleNo: "1234",
      SampleType: "Blood",
      LabNo: "LAB12143647",
    },
  };
  return (
    <div className="m-4 divide-y divide-gray-600">
      <div className="flex-start font-normal text-xl m-4 text-gray-800 pt-2">
        Collect Sample
      </div>
      <div>
        <h1 className="font-normal text-xl mt-4 ml-3 text-gray-600 pt-2">
          Patient Details:{" "}
        </h1>
        <div className="ml-3 pt-2 pb-3 grid grid-cols-3 gap-2 w-full">
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-lg text-gray-500">Patient Id: </span>
            {sampleData?.PatientDetails?.PatientId}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Name: </span>
            {sampleData?.PatientDetails?.Name}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Age: </span>
            {sampleData?.PatientDetails?.Age}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Gender: </span>
            {sampleData?.PatientDetails?.Gender}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Department: </span>
            {sampleData?.PatientDetails?.Department}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Doctor: </span>
            {sampleData?.PatientDetails?.Doctor}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Reg Date: </span>
            {sampleData?.PatientDetails?.RegDate}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Referred By: </span>
            {sampleData?.PatientDetails?.ReferredBy}
          </div>
        </div>
      </div>
      <div>
        <h1 className="font-normal text-xl mt-4 ml-3 text-gray-600 pt-2">
          Collection Details:{" "}
        </h1>
        <div className="ml-3 pt-2 pb-3 grid grid-cols-3 gap-2 w-full">
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Collection Center: </span>
            {sampleData?.CollectionDetails?.CollectionCenter}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Collected By: </span>
            {sampleData?.CollectionDetails?.CollectedBy}
          </div>
        </div>
      </div>
      <div>
        <h1 className="font-normal text-xl mt-4 ml-3 text-gray-600 pt-2">
          Order Details:{" "}
        </h1>
        <div className="ml-3 pt-2 pb-3 grid grid-cols-3 gap-2 w-full">
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Order No: </span>
            {sampleData?.OrderDetails?.OrderNo}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Order Date: </span>
            {sampleData?.OrderDetails?.OrderDate}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Order Time: </span>
            {sampleData?.OrderDetails?.OrderTime}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Department: </span>
            {sampleData?.OrderDetails?.Department}
          </div>
        </div>
      </div>
      <div>
        <h1 className="font-normal text-xl mt-4 ml-3 text-gray-600 pt-2">
          Tests:
        </h1>
        <div className="ml-3 pt-2 pb-3 grid grid-cols-3 gap-2 w-full">
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Test Name: </span>
            {sampleData?.Tests?.TestName}
          </div>
          <div className="text-md text-gray-700 pb-1">
            <span className="text-md text-gray-500">Sample Type: </span>
            <select className="rounded-lg">
                <option>--select--</option>
                <option>Complete blood count </option>
                <option>Basic metabolic panel</option>
                <option>Blood enzyme tests</option>
                <option>Blood clotting tests</option>
            </select>
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Sample Number: </span>
            {sampleData?.Tests?.SampleNo}
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-md text-gray-500">Lab No: </span>
            {sampleData?.Tests?.LabNo}
          </div>
        </div>
      </div>
      <div className="flex justify-end mr-6">
        <button class="bg-blue-700 hover:bg-blue-900 text-white font-medium  px-4 py-2 rounded-lg mr-4 mt-3">Save</button>
         <button class="bg-blue-700 hover:bg-blue-900 text-white font-medium  px-4 rounded-lg mt-3">Save & Print</button>
      </div>
    </div>
  );
};
export default CollectSample;
