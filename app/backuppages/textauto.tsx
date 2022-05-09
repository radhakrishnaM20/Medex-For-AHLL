import { NextPage } from "next";
// import React from "react";
// import { useState } from "react";
// import { isAnyArrayBuffer } from "util/types";
// import pathologydata from "../public/data/pathology.json";
// import srloc from "../services/locationsearch.service";

// const SuggestionsList = (props: {
//   suggestions: any;
//   inputValue: any;
//   onSelectSuggestion: any;
//   displaySuggestions: any;
//   selectedSuggestion: any;
// }) => {
//   const {
//     suggestions,
//     inputValue,
//     onSelectSuggestion,
//     displaySuggestions,
//     selectedSuggestion,
//   } = props;

//   if (inputValue && displaySuggestions) {
//     if (suggestions.length > 0) {
//       return (
//         <ul className="suggestions-list">
//           {suggestions.map((suggestion: any, index: any) => {
//             const isSelected = selectedSuggestion === index;
//             const classname = `suggestion ${isSelected ? "selected" : ""}`;
//             return (
//               <li
//                 key={index}
//                 className={classname}
//                 onClick={() => onSelectSuggestion(index)}
//               >
//                 {suggestion}
//               </li>
//             );
//           })}
//         </ul>
//       );
//     } else {
//       return <div>No suggestions available...</div>;
//     }
//   }
//   return <></>;
// };
// const Autocomplete = () => {
//   const [inputValue, setInputValue] = React.useState<any>("");
//   const [filteredSuggestions, setFilteredSuggestions] = React.useState<any>([]);
//   const [selectedSuggestion, setSelectedSuggestion] = React.useState<any>(0);
//   const [selectedCategory, setSelectedCategory] = React.useState<any>(0);
//   const [displaySuggestions, setDisplaySuggestions] =
//     React.useState<any>(false);
//   const [testname, Setradtestname] = useState("[]");
//   const [locdata, setlocdata] = useState([]);
//   let testnames = "";
//   let ftestnames = "";

//   const pathtestnames: any[] = [];
//   const pathtestcategories: any[] = [];
//   const pathtestspecimentypes: any[] = [];
//   const pathtestcost: any[] = [];
//   //console.log("loc:" + locdata);

//   //console.log(`pathnames:${pathtestnames}`);
//   const onChange = async (loc: any) => {
//     const value = loc;
//     setInputValue(value);

//     const locresult = await srloc.searchlocName(loc);
//     //const lresult = JSON.stringify(locresult);
//     setlocdata(locresult.data.postal_locations);
//     //alert("servicedata:" + locdata);
//     //console.log("sr:" + locresult);

//     console.log("itemns:" + locdata);
//     locdata.map((item: any, idx: any) =>
//       //testnames=,

//       pathtestnames.push(
//         item.localityName +
//           "," +
//           item.pincode +
//           "," +
//           item.state +
//           "," +
//           item.district
//       )
//     );
//     // alert("path:" + pathtestnames);
//     const filteredSuggestions = pathtestnames.filter((suggestion) =>
//       suggestion.toLowerCase().includes(value.toLowerCase())
//     );

//     setFilteredSuggestions(filteredSuggestions);
//     setDisplaySuggestions(true);
//     //alert(filteredSuggestions);
//   };

//   const onSelectSuggestion = (index: string | number) => {
//     setSelectedSuggestion(index);
//     // setSelectedCategory(index);
//     setInputValue(filteredSuggestions[index]);
//     setFilteredSuggestions([]);
//     setDisplaySuggestions(false);
//     // alert("Selected Test: " + filteredSuggestions[index].split("|")[1]);
//     // alert(
//     //   "Selected Test Category: " + filteredSuggestions[index].split("|")[1]
//     // );
//     // alert(
//     //   "Selected Test Specimen Type: " + filteredSuggestions[index].split("|")[2]
//     // );
//     // alert("Selected Test Cost: " + filteredSuggestions[index].split("|")[3]);
//     // alert("category : "+pathtestcategories(index))
//   };

//   return (
//     <>
//       <input
//         className="user-input"
//         type="text"
//         onChange={(e) => onChange(e.target.value)}
//         value={inputValue.split(",")[0]}
//       />
//       <SuggestionsList
//         inputValue={inputValue}
//         selectedSuggestion={selectedSuggestion}
//         onSelectSuggestion={onSelectSuggestion}
//         displaySuggestions={displaySuggestions}
//         suggestions={filteredSuggestions}
//       />
//     </>
//   );
// };

// const auto: NextPage = () => {
//   return (
//     <div>
//       <Autocomplete />
//     </div>
//   );
// };
// export default auto;
