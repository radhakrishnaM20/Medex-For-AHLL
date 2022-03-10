import React, {useState} from 'react';
import { SelectMenuOption } from '../types/index';
import {CountrySelector} from '../components/selector';
import {COUNTRIES} from '../constants/countries';

export default function Autocomplete() {
  const myRef = React.createRef<HTMLDivElement>();

  const [isOpen, setIsOpen] = useState(false);
  // Default this to a country's code to preselect it
  const [country, setCountry] = useState('BE');

  return (
    
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Select a country
        </label>
        <CountrySelector
          id={'countries'}
          ref={myRef}
          open={isOpen}
          onToggle={() => setIsOpen(!isOpen)}
          onChange={val => setCountry(val)}
          selectedValue={COUNTRIES.find(option => option.value === country) as SelectMenuOption} 
        />
      </div>
    
  
  );
}