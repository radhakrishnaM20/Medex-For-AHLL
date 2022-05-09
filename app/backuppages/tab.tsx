import { NextPage } from "next";
// import Dynamic from "next/dynamic";
// import { ChangeEvent, useState } from "react";

// const tab: NextPage = () => {
//   const [testArr, setTestArr] = useState([]);
//   const [inputFrom, setInputFrom] = useState("");
//   const [inputTo, setInputTo] = useState("");

//   const deleteRow = async (index: any, e: any) => {
//     let data = testArr;
//     data.splice(index, 1);

//     setTestArr([...data]);
//   };

//   const addRow = async (e: any) => {
//     let obj = {
//       id: 1,
//       start: inputFrom,
//       stop: inputTo,
//     };

//     let data = testArr;
//     data.push(obj);

//     setTestArr([...data]);
//   };

//   return (
//     <div>
//       <div className="row  d-flex align-items-end">
//         <div className="col-3">
//           <div className="form-group">
//             <label htmlFor="exampleInput2">From</label>
//             <input
//               type="text"
//               className="form-control"
//               value={inputFrom}
//               onChange={(e) => setInputFrom(e.target.value)}
//             />
//           </div>
//         </div>
//         <div className="col-3">
//           <div className="form-group">
//             <label htmlFor="exampleInput2">To</label>
//             <input
//               type="text"
//               className="form-control"
//               value={inputTo}
//               onChange={(e) => setInputTo(e.target.value)}
//             />
//           </div>
//         </div>
//         <div className="col-2">
//           <div className="form-group">
//             <input
//               type="button"
//               className="btn btn-light"
//               value="+"
//               onClick={(e) => addRow(e)}
//             />
//           </div>
//         </div>
//       </div>

//       <br />

//       {testArr.map((item: any, index: any) => (
//         <div key={item.id} className="col-12">
//           <div className="control-group mb-1">
//             <span className="mr-2">
//               {item.start} - {item.stop}
//             </span>
//             <input
//               type="button"
//               className="btn btn-light"
//               value="Delete row"
//               onClick={(e) => deleteRow(index, e)}
//             />
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// };
// export default tab;
