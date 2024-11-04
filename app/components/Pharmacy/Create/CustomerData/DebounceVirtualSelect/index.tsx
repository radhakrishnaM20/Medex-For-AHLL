import React, { useState } from 'react';
import { Select, Spin } from 'antd';
import type { SelectProps } from 'antd';

import "antd/dist/antd.css";

export interface DebounceSelectProps<ValueType = any> extends Omit<SelectProps<ValueType | ValueType[]>, 'options' | 'children'> {
  fetchOptions: (search: string) => Promise<ValueType[]>;
  debounceTimeout?: number;
}

function DebounceSelect<ValueType extends { key?: string; label: React.ReactNode; value: string | number } = any>({ fetchOptions, debounceTimeout = 800, ...props }: DebounceSelectProps<ValueType>) {
  // component variables
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState<ValueType[]>([]);

  // function to set options based on value
  const loadOptions = (value: string): void => {
    setOptions([]);
    setFetching(true);
    let newOptions: any = fetchOptions(value);
    setTimeout(() => {
        setOptions(newOptions);
        setFetching(false);
    }, debounceTimeout);
  };

  return (
    <Select
      labelInValue
      filterOption={false}
      virtual={true}
      showSearch
      className="xl:w-80 lg:w-60 md:w-60 sm:w-52 border-gray-200 rounded-md"
      onSearch={loadOptions}
      notFoundContent={fetching ? <Spin size="small" /> : null}
      {...props}
      options={options}
      allowClear={true}
    />
  );
}

export default DebounceSelect;