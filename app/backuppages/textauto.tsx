import { NextPage } from "next";
import React from "react";
import { useState } from "react";
import pathologydata from "../../public/data/pathology.json"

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
            {suggestions.map((suggestion:any, index:any) => {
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
    const [testname, Setradtestname] = useState("[]");
    let testnames="";
    let ftestnames="";
     
    const pathtestnames: any[] = [];    
    const pathtestcategories: any[] = [];  
    const pathtestspecimentypes: any[] = [];  
    const pathtestcost: any[] = [];  
    
    {
      pathologydata.PathologyTestsInfo.map((item: any, idx: any) => ( 
    //testnames=,
      pathtestnames.push(item.testname+"|"+item.CategoryTitle+"|"+item.specimentype+"|"+item.testcost)
    
      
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
      // setSelectedCategory(index);
      setInputValue(filteredSuggestions[index]);
      setFilteredSuggestions([]);
      setDisplaySuggestions(false);
       alert("Selected Test: "+filteredSuggestions[index].split("|")[1]);
       alert("Selected Test Category: "+filteredSuggestions[index].split("|")[1]);
       alert("Selected Test Specimen Type: "+filteredSuggestions[index].split("|")[2]);
       alert("Selected Test Cost: "+filteredSuggestions[index].split("|")[3]);
      // alert("category : "+pathtestcategories(index))
    };
  
    return (
      <>
      
        <input
          className="user-input"
          type="text"
          onChange={onChange}
          value={inputValue.split("|")[0]}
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



const auto :NextPage =()=>{
  

  return (
    <div>
     <Autocomplete />

    </div>
  );
};
  export default auto