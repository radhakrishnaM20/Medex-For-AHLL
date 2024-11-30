import React, { useState } from 'react';
import { Select, Spin } from 'antd';
import type { SelectProps } from 'antd';

export interface DebounceSelectProps<ValueType = any> extends Omit<SelectProps<ValueType | ValueType[]>, 'options' | 'children'> {
  fetchOptions: (search: string) => Promise<ValueType[]>;
  optionRender?:(item: any) => any;
  debounceTimeout?: number;
}

function DebounceSelect({ fetchOptions, optionRender, debounceTimeout = 800, ...props }: DebounceSelectProps) {
  // component variables
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState<any[]>([]);

  // function to set options based on value
  const loadOptions = async(value: string): Promise<void> => {
    setOptions([]);
    setFetching(true);
    let newOptions: any = await fetchOptions(value);
    setTimeout(() => {
        setOptions(newOptions);
        setFetching(false);
    }, debounceTimeout);
  };


  return (
    <Select
      labelInValue={true}
      filterOption={false}
      virtual={true}
      optionRender={optionRender}
      showSearch
      className="xl:w-80 lg:w-60 md:w-60 sm:w-52 border-gray-200 rounded-md"
      onSearch={loadOptions}
      notFoundContent={fetching ? <Spin size="small" /> : null}
      {...props}
      allowClear={true}
      options={options}
    ></Select>
  );
}

export default DebounceSelect;