import Modal from "../Billing/Modal";
import { useState, useEffect, useCallback } from "react";
import Filter from "./Filter";

const ItemsList = ({
  rateCardId,
  setRateCardId,
  rateCardName,
  disablePost,
  tableItemData,
  setTableItemData,
  setItemPrice,
}: any) => {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [qty, setQty] = useState(0);
  const [editModal, setEditModal] = useState(false);

  const editmodal = async () => {
    setEditModal(true);
  };
  const openmodal = async () => {
    setShowModal(true);
  };
const newObj:any = []
  const rateCardSchema = {
      rateCardid: rateCardId,
      rateCardName: "default rate card"
  }
newObj.push(rateCardSchema);

  for(let i = 0; i <= tableItemData.length-1 ; i++){

    //************ Adding Rate Card schema in every table item data ***************//

      const addSchema = Object.assign(tableItemData[i],newObj);
      // const addSchema = { ...tableItemData[i], ...newObj};
      console.log(addSchema,"AddSchema");
      console.log(tableItemData, `tableItemData .....`)

  }
   console.log(tableItemData, `tableItemData ....`)

  const deleteItems = async (index: any) => {
    if (tableItemData.length > 1) {
      const delconfirm = confirm("Are you sure want to delete...!");
      if (delconfirm) {
        let newTableItemData = tableItemData.filter(
          (value: any) => value.itemId !== index
        );

        console.log(`deleting:${tableItemData}`);
        alert("record deleted successfully...!");
        setTableItemData(newTableItemData);
        setItemPrice(
          newTableItemData.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.price);
          }, 0)
        );
      }
    } else {
      alert("you can not delete all items...!");
    }
  };


  const quantityIncrementhanler = async (idx: any, itemId: any) => {
    console.log(
      `itemId:${itemId} and tableItemData:${JSON.stringify(tableItemData[idx])}`
    );
    if (itemId === tableItemData[idx].itemId) {
      console.log(`itemId:${itemId} and Index:${idx}`);
      tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;
      // setQty(tableItemData[idx]?.quantity);
      setItemPrice(
        tableItemData.reduce(function (accumulator: any, item: any) {
          return Number(accumulator) + Number(item?.price) * item?.quantity;
        }, 0)
      );
    }
  };

  // const setQuantity = (e: any, idx: any) => {
  //   if (e.target.value == 0) {
  //     alert("value cannot be zero");
  //     e.target.value = tableItemData[idx]?.quantity;
  //   } else {
  //     tableItemData[idx].quantity = e.target.value;
  //     setItemPrice(
  //       tableItemData.reduce(function (accumulator: any, item: any) {
  //         return Number(accumulator) + Number(item?.price) * e.target.value;
  //       }, 0)
  //     );
  //   }
  // };

  const quantityDecrementhanler = async (idx: any) => {
    if (tableItemData[idx].quantity > 1) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity - 1;
      // setQty(tableItemData[idx]?.quantity);
    }
    setItemPrice(
      tableItemData.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + Number(item?.price * item?.quantity);
      }, 0)
    );
  };
  return (
    <>
      {loading && <p className="mt-4  bold h-8">Loading...</p>}
      <div className="flex flex-col mt-5">
        <div className="my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      SL. NO
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Service Group Name
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Service Sub Group Name
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      ITEM Details
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      PRICE
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      QUANTITY
                    </th>

                    <th
                      colSpan={2}
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Actions
                    </th>
                    <th>
                      <button
                        onClick={openmodal}
                        className="mr-3"
                        disabled={disablePost}
                      >
                        <a>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-indigo-600"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tableItemData && tableItemData?.length ? (
                    tableItemData.map((contest: any, idx: any) => {
                      return (
                        <tr key={idx}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.serviceGroup?.serviceGroupName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.serviceSubGroup?.serviceSubGroupName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.itemDetails?.itemDetailsName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.price}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button
                              type="button"
                              onClick={() => quantityDecrementhanler(idx)}
                              className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              -
                            </button>
                            {tableItemData[idx].quantity}
                            {/* <input
                              type="number"
                              defaultValue={tableItemData[idx].quantity}
                              className="w-20 py-1 px-2 rounded-lg"
                              onChange={(e: any) => setQuantity(e, idx)}
                            /> */}
                            <button
                              type="button"
                              onClick={() =>
                                quantityIncrementhanler(idx, contest?.itemId)
                              }
                              className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              +
                            </button>
                          </td>

                          <td
                            className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 "
                            colSpan={3}
                          >
                            <button
                              onClick={() => deleteItems(contest?.itemId)}
                              style={{
                                // backgroundColor: disablePost ? "#6B7AA1" : "",
                                pointerEvents: disablePost ? "none" : "initial",
                              }}
                            >
                              <a href="#">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-6 w-6"
                                  viewBox="0 0 20 20"
                                  fill="#E83A14"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </a>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <p>No data Found</p>
                  )}
                </tbody>
              </table>
            </div>

            <Modal
              title="AddItem"
              onClose={() => setShowModal(false)}
              show={showModal}
            >
              {rateCardId ? (
                <Filter
                  rateCardId={rateCardId}
                  setRateCardId={setRateCardId}
                  setItemPrice={setItemPrice}
                  tableItemData={tableItemData}
                  setTableItemData={setTableItemData}
                  setQty={setQty}
                  qty={qty}
                />
              ) : "please select a rate card"}

            </Modal>
          </div>
        </div>
      </div>
    </>
  );
};
export default ItemsList;
