import { NextPage } from "next";
import { useState } from "react";
import React from "react";
import radiologydata from "../../public/data/radiology.json";

const Radiology: NextPage = () => {

  const [testid, SetRadilTestId] = useState("");
  const [CategoryTitle, SetRadilCategoryTitle] = useState("");
  const [testname, SetRadilTestName] = useState("");
  const [specimentype, SetRadilSpecimenType] = useState("");
  const [testcost, SetRadilTestCost] = useState("");
  const [pathTotalAmount, SetPathTotalAmount] = useState("0");


  // auto complete

  const SuggestionsList = (props: { suggestions: any; inputValue: any; onSelectSuggestion: any; displaySuggestions: any; selectedSuggestion: any; }) => {
    const {
      suggestions,
      inputValue,
      onSelectSuggestion,
      displaySuggestions,
      selectedSuggestion
    } = props;

    if (inputValue && displaySuggestions) {
      if (suggestions.length > 0) {
        return (
          <ul className="suggestions-list">
            {suggestions.map((suggestion: any, index: any) => {
              const isSelected = selectedSuggestion === index;
              const classname = `suggestion ${isSelected ? "selected" : ""}`;
              return (
                <li
                  key={index}
                  className={classname}
                  onClick={() => onSelectSuggestion(index)}
                >
                  {suggestion.split("|")[0]}
                </li>
              );
            })}
          </ul>
        );
      } else {
        return <div>No suggestions available...</div>;
      }
    }
    return <></>;
  };
  const Autocomplete = () => {
    const [inputValue, setInputValue] = React.useState<any>("");
    const [filteredSuggestions, setFilteredSuggestions] = React.useState<any>([]);
    const [selectedSuggestion, setSelectedSuggestion] = React.useState<any>(0);
    const [selectedCategory, setSelectedCategory] = React.useState<any>(0);
    const [displaySuggestions, setDisplaySuggestions] = React.useState<any>(false);

    const pathtestnames: any[] = [];
    {
      radiologydata.RadiologyTestsInfo.map((item: any, idx: any) => (
        pathtestnames.push(item.testname + "|" + item.CategoryTitle + "|" + item.specimentype + "|" + item.testcost)
      ))
    }
    const onChange = (event: { target: { value: any; }; }) => {
      const value = event.target.value;

      setInputValue(value);


      const filteredSuggestions = pathtestnames.filter(suggestion =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      );

      setFilteredSuggestions(filteredSuggestions);
      setDisplaySuggestions(true);
    };

    const onSelectSuggestion = (index: string | number) => {
      setSelectedSuggestion(index);
      SetRadilTestName(filteredSuggestions[index].split("|")[0]);
      SetRadilCategoryTitle(filteredSuggestions[index].split("|")[1]);
      SetRadilSpecimenType(filteredSuggestions[index].split("|")[2]);
      SetRadilTestCost(filteredSuggestions[index].split("|")[3]);
      setInputValue(filteredSuggestions[index]);
      setFilteredSuggestions([]);
      setDisplaySuggestions(false);
    };

    return (
      <>

        <input
          className="user-input mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          type="text"
          onChange={onChange}
          value={inputValue.split("|")[0] || (testname)}
          placeholder="Enter test name"
        />
        <SuggestionsList
          inputValue={inputValue}
          selectedSuggestion={selectedSuggestion}
          onSelectSuggestion={onSelectSuggestion}
          displaySuggestions={displaySuggestions}
          suggestions={filteredSuggestions}
        />
      </>
    );
  };

  // add more functionality
  const [testArr, setTestArr] = useState<any>([]);
  const deleteRow = async (index: any, e: any) => {
    let data = testArr;
    let tprice = Object.entries(testArr[index])[4][1];
    data.splice(index, 1);
    setTestArr([...data]);
    SetPathTotalAmount(Number(pathTotalAmount) - Number(tprice) as any);
  };
  const addRow = async (e: any) => {
    let pathobj = {
      id: 1,
      pathcategorytitle: CategoryTitle,
      pathtestname: testname,
      pathspecimentype: specimentype,
      pathtestcost: testcost
    };
    let textexists = "false";
    let data = testArr;
    let objectArray = Object.entries(data);
    objectArray.forEach(([key, value]) => {
      let testnametmp = Object.entries(value as any)[2][1];
      if (testnametmp == testname) {
        alert("Already added test details. Try another one...");
        textexists = "true";
      }
    });
    if (textexists == "false") {
      data.push(pathobj);
      setTestArr([...data]);
      SetPathTotalAmount(Number(pathTotalAmount) + Number(testcost) as any);
    }
  };
  return (
    <>
      <div className="p-3 bg-indigo-200 bg-opacity-25">
        <div className="bg-white overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900"> Radiology Booking <Autocomplete /></h3>
            <div className="mt-4">
              <div className="grid grid-cols-12 gap-6 mb-3">
                <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                  <label
                    htmlFor="Test Name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Test Name
                  </label>
                  <h6 className="text-sm text-red-500 text-lg font-medium">  {testname}</h6>
                </div>
                <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                  <label
                    htmlFor="Test Category"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Test Category
                  </label>
                  <h6 className="text-sm text-red-500 text-lg font-medium">{CategoryTitle}</h6>
                  {/* <input
                            type="text"
                            name="textc"
                            id="textc"
                         
                            autoComplete="Test Category"
                             value={CategoryTitle}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          /> */}
                </div>
                <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                  <label
                    htmlFor="Specimen Type"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Specimen Type
                  </label>
                  <h6 className="text-sm text-red-500 text-lg font-medium">{specimentype}</h6>
                  {/* <input
                            type="text"
                            name="fee"
                            id="fee"
                            value={specimentype}
                            autoComplete="Specimen Type"
                           
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          /> */}
                </div>
                <div className="col-span-12 sm:col-span-6 lg:col-span-2">
                  <label
                    htmlFor="Cost"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Cost (in Rs.)
                  </label>
                  <h6 className="text-sm text-red-500 text-lg font-medium">  {testcost}</h6>
                  {/* <input
                            type="text"
                            name="fee"
                            id="fee"
                         
                            autoComplete="Cost"
                            value={testcost}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          /> */}
                </div>
                <div className="col-span-12 sm:col-span-6 lg:col-span-1">
                  <button
                    type="button" onClick={(e) => addRow(e)}
                    className="mt-6 bg-yellow-500 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"

                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3 overflow-x-auto">
              <div className="inline-block min-w-full py-2 align-middle md:px-1 lg:px-1">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Test Name</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Test Category</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Specimen Type</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Cost</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {testArr.map((item: any, index: any) => (
                        <tr key={item.id} x-description="Odd row">
                          <td className="px-3 py-1 text-sm text-gray-500">
                            {item.pathtestname}
                          </td>
                          <td className="px-3 py-1 text-sm text-gray-500">
                            {item.pathcategorytitle}
                          </td>
                          <td className="px-3 py-1 text-sm text-gray-500">
                            {item.pathspecimentype}
                          </td>
                          <td className="px-3 py-1 text-sm text-gray-500">
                            {item.pathtestcost}
                          </td>
                          <td className="px-3 py-1 text-sm text-gray-500">
                            <button
                              type="button"
                              onClick={e => deleteRow(index, e)}
                              className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-1 py-1 bg-white text-base font-medium text-red-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 sm:mt-0 sm:col-start-1 sm:text-sm"

                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                      <tr>
                        <td className="px-3 py-1 text-sm" colSpan={2}>&nbsp;</td>
                        <td className="px-3 py-1 text-sm text-red-500 text-lg font-medium">Total Amount(in Rs.):</td>
                        <td className="px-3 py-1 text-sm text-red-500 text-lg font-medium" colSpan={2}>{pathTotalAmount}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
export default Radiology