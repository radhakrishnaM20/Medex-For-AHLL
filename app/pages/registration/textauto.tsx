import { NextPage } from "next";
import React from "react";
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
                  {suggestion}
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
    const [displaySuggestions, setDisplaySuggestions] = React.useState<any>(false);
    
  
    const suggestions: any[] = [
      "Oathbringer",
      "American Gods",
      "A Game of Thrones",
      "Prince of Thorns",
      "Assassin's Apprentice",
      "The Hero of Ages",
      "The Gunslinger"
    
    ];
  
    const onChange = (event: { target: { value: any; }; }) => {
      const value = event.target.value;
      setInputValue(value);
  
      const filteredSuggestions = suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      );
  
      setFilteredSuggestions(filteredSuggestions);
      setDisplaySuggestions(true);
    };
  
    const onSelectSuggestion = (index: string | number) => {
      setSelectedSuggestion(index);
      setInputValue(filteredSuggestions[index]);
      setFilteredSuggestions([]);
      setDisplaySuggestions(false);
    };
  
    return (
      <>
        <h1>React Autocomplete</h1>
        <input
          className="user-input"
          type="text"
          onChange={onChange}
          value={inputValue}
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