import React ,{useState , useEffect} from "react";
import * as ReactDOM from 'react-dom';
import itemMaster from "../../services/content.service";

const SuggestionsList = (props:any) => {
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
      }
    }
    return <></>;
  };

  const Autocomplete = () => {
    const [inputValue, setInputValue] = React.useState("");
    const [filteredSuggestions, setFilteredSuggestions] = React.useState([]);
    const [selectedSuggestion, setSelectedSuggestion] = React.useState(0);
    const [displaySuggestions, setDisplaySuggestions] = React.useState(false);
    
  
    const suggestions = [
      "Google",
      "Google Drive"
    ];
  
    const onChange = (event:any) => {
      const value = event.target.value;
      setInputValue(value);
  
      const filteredSuggestions:any = suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(value.toLowerCase())
      );
  
      setFilteredSuggestions(filteredSuggestions);
      setDisplaySuggestions(true);
    };
  
    const onSelectSuggestion = (index:any) => {
      setSelectedSuggestion(index);
      setInputValue(filteredSuggestions[index]);
      setFilteredSuggestions([]);
      setDisplaySuggestions(false);
    };
  
    return (
      <>
        <form action="/search" method="post">
        <div className="search-ber">
        <input
          className="user-input"
          id="reset-this-parent"
          type="text"
          name="q"
          placeholder="Search the web..."
          onChange={onChange}
          value={inputValue}
          autoComplete="off"
        />
        </div>
       </form>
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
  
  function testFilter() {
    return (
      <div className="App">
        <Autocomplete />
      </div>
    );
  }
  
  export default testFilter
  