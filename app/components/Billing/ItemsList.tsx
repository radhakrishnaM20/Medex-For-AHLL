import Modal from "../Billing/Modal";
import { useState, useEffect, useCallback } from "react";
import EditModal from "./EditModal";
import Filter from "./Filter";

const ItemsList = ({
  disablePost,
  tableItemData,
  setTableItemData,
  setItemPrice,
}: any) => {
  const [itemList, setItemList] = useState(tableItemData);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [id, setId] = useState([]);
  const [open, setOpen] = useState(false);
  const [qValue, setQvalue] = useState(1);
  const [qty, setQty] = useState(0);
  const [qtyminus, setQtyminus] = useState(0);


  // console.log(qty ,"qqqqqqqqq");
  // tableItemData.map((res:any)=>{
  //   setQty(res.quantity);
  // })
  const editmodal = async () => {

    setEditModal(true);
  };
  const openmodal = async () => {
    setShowModal(true);
  };

  const deleteItems = async (index: any) => {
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
  };

  const quantityIncrementhanler = (e: any, idx: any) => {
    tableItemData[idx].quantity = tableItemData[idx]?.quantity + 1;
    setQty(tableItemData[idx]?.quantity);
    setItemPrice(
      tableItemData.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + (Number(item?.price*qty));
      }, 0)
    );
  }

  const quantityDecrementhanler = (e: any, idx: any) => {
    if (tableItemData[idx].quantity > 1) {
      tableItemData[idx].quantity = tableItemData[idx]?.quantity - 1;
      setQty(tableItemData[idx]?.quantity);
      setItemPrice(
        tableItemData.reduce(function (accumulator: any, item: any) {
          return Number(accumulator) + (Number(item?.price*qty));
        }, 0)
      );
    }
  }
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
                      SERVICE TYPE
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      ITEM DETAILS
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      ITEM CODE
                    </th>

                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      LOCATION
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
                  {tableItemData && tableItemData?.length
                    ? tableItemData.map((contest: any, idx: any) => {
                      return (
                        <tr key={idx}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {idx + 1}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.serviceType?.serviceTypeName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.itemDetails?.itemDetailsName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.itemId}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.location?.locationName}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.price}
                          </td>
                          <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                            <button
                              type="button" onClick={(e: any) => quantityDecrementhanler(e, idx)}
                              className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              -
                            </button>
                            {qty === 0 ? contest?.quantity : qty}
                            <button
                              type="button" onClick={(e: any) => quantityIncrementhanler(e, idx)}
                              className="inline-flex items-center mx-2 px-1.5 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              +
                            </button>
                          </td>
                          {/* <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600"> */}
                          {/* <button
                                onClick={editmodal}
                                style={{
                                  // pointerEvents: disablePost
                                    ? "none"
                                    : "initial",
                                }}
                              >
                                <a href="#">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 text-green-500"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                  >
                                    <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                                    <path
                                      fillRule="evenodd"
                                      d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </a>
                                <EditModal
                                  title="AddItem"
                                  onClose={() => setEditModal(false)}
                                  ApiData={contest}
                                  show={editModal}
                                  id={id}
                                ></EditModal>
<<<<<<< HEAD
                              </button> */}
                          {/* </td> */}
                          <td className="px-2 py-3 whitespace-nowrap  text-sm text-gray-600 " colSpan={3}>
                            <button
                              onClick={() => deleteItems(contest?.itemId)}
                              style={{
                                // backgroundColor: disablePost ? "#6B7AA1" : "",
                                pointerEvents: disablePost
                                  ? "none"
                                  : "initial",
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
                          {/* <td> */}
                          {/* <button
=======
                              </button>
                            </td>
                            <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600 ">
                              <button
                                onClick={() => deleteItems(contest?.itemId)}
                                style={{
                                  // backgroundColor: disablePost ? "#6B7AA1" : "",
                                  pointerEvents: disablePost
                                    ? "none"
                                    : "initial",
                                }}
                              >
                                <a
                                  className="transition duration-150 ease-in-out "
                                  href="#"
                                  data-bs-toggle="tooltip"
                                  title="Delete"
                                >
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
                            <td>
                              <button
>>>>>>> feature_Billinfo
                                onClick={openmodal}
                                className="mr-3"
                                disabled={disablePost}
                                
                              >
                                <a
                                  className="transition duration-150 ease-in-out "
                                  href="#"
                                  data-bs-toggle="tooltip"
                                  title="Add"
                                >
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
                              </button> */}
                          {/* </td> */}
                        </tr>
                      );
                    })
                    : null}
                </tbody>
              </table>
            </div>

            <Modal
              title="AddItem"
              onClose={() => setShowModal(false)}
              show={showModal}
            >
              <Filter
                setItemPrice={setItemPrice}
                tableItemData={tableItemData}
                setTableItemData={setTableItemData}
                setQty={setQty}
                qty={qty}
              />
            </Modal>
          </div>
        </div>
      </div>
    </>
  );
};
export default ItemsList;
