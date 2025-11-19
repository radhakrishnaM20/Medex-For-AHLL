import React, { useCallback, useState } from 'react';
import { debounce, throttle } from 'lodash';
import { Select, Spin } from 'antd';
import type { SelectProps } from 'antd';

import "antd/dist/antd.css";

export interface DebounceSelectProps<ValueType = any>
  extends Omit<SelectProps<ValueType | ValueType[]>, 'options' | 'children'> {
  fetchOptions: (search: string) => Promise<ValueType[]>;
  noFoundContent?: string | null;
  debounceTimeout?: number;
  throttleTimeout?: number;
  optionKey?: string;
  optionRender?: (option: ValueType) => React.ReactNode; // Add this prop to customize
}

function DebounceSelect<
  ValueType extends {
    key?: string;
    label: React.ReactNode;
    value: string | number;
  } = any
>({
  fetchOptions,
  noFoundContent,
  debounceTimeout = 800,
  throttleTimeout = 300,
  optionRender,
  optionKey,
  ...props
}: DebounceSelectProps<ValueType>) {
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState<ValueType[]>([]);

  const loadOptions = useCallback(
    debounce(async (value: string) => {
      if (!value) return;
      setFetching(true);
      try {
        const newOptions = await fetchOptions(value);
        setOptions(newOptions);
      } finally {
        setFetching(false);
      }
    }, debounceTimeout),
    [fetchOptions]
  );

  const throttledLoadOptions = useCallback(
    throttle(loadOptions, throttleTimeout),
    [loadOptions]
  );

  const handleFocus = () => {
    setOptions([]);
  };

  return (
    <Select
      labelInValue
      filterOption={false}
      virtual={true}
      showSearch
      className="xl:w-80 lg:w-60 md:w-60 sm:w-52 border-gray-200 rounded-md"
      onSearch={throttledLoadOptions}
      onFocus={handleFocus}
      notFoundContent={fetching ? <Spin size="small" /> : <>{noFoundContent}</>}
      {...props}
    >
      {options?.map((option: any) => (
        <Select.Option key={optionRender ? option[optionKey || "value"]: option.value} value={option.value}>
          {optionRender ? optionRender(option) : option.label}
        </Select.Option>
      ))}
    </Select>
  );
}

export default DebounceSelect;
