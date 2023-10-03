import React from 'react';
import { useForm, Controller } from "react-hook-form";
import { Combobox } from "@headlessui/react";
import classNames from 'classnames';


const Address = ({
    setSearchLocation,
    onSelectedPincode,
    selectedAddress,
    getAddressByPincode,
    locationData,
    pincodeValidation,
    onSelectedArea,
    getCity,
    getAddressByArea,
    setSearchCity,
    setSearchState,
    setSearchCountry,
    addressChecked,
    addressHide,
    hideParmanentAddress,
    setSearchPermanentLocation,
    onSelectedPincodePermanent,
    selectedPermanentAddress,
    getAddressByPincodePermanentAddress,
    parmanentPinCodeValidation,
    onSelectedAreaPermanent,
    setSearchPermanentCity,
    getAddressByAreaPermanentAddress,
    setSearchPermanentCountry,
    setSearchPermanentState}:any) => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
      } = useForm();

    return (
        <div>
            <div className="bg-white px-4 py-5 shadow sm:rounded-lg sm:p-6">
                <div className="md:grid md:grid-cols-3 md:gap-6 -mb-4">
                    <div className="md:col-span-1 lg:-mt-6">
                        <h3 className="text-lg font-medium leading-6 text-gray-900">
                            PRESENT ADDRESS DETAILS
                        </h3>
                    </div>
                    <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                        <div className="mt-5 md:col-span-1 md:mt-0">
                            <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="location"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Location
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                value={field?.value}
                                                {...setSearchLocation(field?.value)}
                                                id="location"
                                                maxlength="150"
                                                type="text"
                                                name="location"
                                                autoComplete="location"
                                                placeholder="Location"
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            />
                                        )}
                                        name="location"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                </div>
                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="pincode"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Pin code<span className="text-red-700">*</span>
                                    </label>
                                    <Combobox
                                        onChange={(item: any) => {
                                            onSelectedPincode(item);
                                        }}
                                        name="pincode"
                                        value={selectedAddress?.pincode?.toString()}
                                    >
                                        <Combobox.Input
                                            id="pincode"
                                            maxLength={6}
                                            // required
                                            type="text"
                                            placeholder="pincode"
                                            onChange={(e: any) => {
                                                getAddressByPincode(e);
                                            }}
                                            pattern="^\d{6}$"
                                            // pattern="^(\s*[0-9]+\s*)+$"
                                            // pattern="/^(\d{4}|\d{6})$/"
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        />
                                        <Combobox.Options className="overflow-y-auto h-80">
                                            {locationData?.map((item: any, idx: any) => (
                                                <Combobox.Option
                                                    key={idx}
                                                    value={item}
                                                    className={({ active }) =>
                                                    classNames(
                                                        "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-gray-50 rounded-md z-50",
                                                        active
                                                          ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                                          : "text-gray-900 bg-gray-50"
                                                      )
                                                    }
                                                >
                                                    {({ active, selected }) => (
                                                        <>
                                                            <li>
                                                                <div className="flex overflow-x-auto">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-6 pt-2">
                                                                            localityName:{" "}
                                                                            <span className="text-sm">
                                                                                {item?.localityName}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-6 pt-2">
                                                                            officeName:{" "}
                                                                            <span className="text-sm">
                                                                                {item?.officeName}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-6 pt-2">
                                                                            subDistrict:{" "}
                                                                            <span className="text-sm">
                                                                                {item?.subDistrict}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-6 pt-2">
                                                                            district:{" "}
                                                                            <span className="text-sm p-2">
                                                                                {item?.district}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-6 pt-2">
                                                                            state:{" "}
                                                                            <span className="text-sm p-2">
                                                                                {item?.state}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-6 pt-2">
                                                                            pincode:{" "}
                                                                            <span className="text-sm p-2">
                                                                                {item?.pincode}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            {selected && (
                                                                <span
                                                                    className={classNames(
                                                                        "absolute inset-y-0 right-0 flex items-center pr-4",
                                                                        active
                                                                            ? "text-white"
                                                                            : "text-indigo-600"
                                                                    )}
                                                                ></span>
                                                            )}
                                                        </>
                                                    )}
                                                </Combobox.Option>
                                            ))}
                                        </Combobox.Options>
                                    </Combobox>
                                    {pincodeValidation ? (
                                        <div className="text-red-500 text-xs text">
                                            Pin code is required
                                        </div>
                                    ) : (
                                        ""
                                    )}
                                </div>
                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="area"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Area<span className="text-red-700">*</span>
                                    </label>

                                    <Combobox
                                        onChange={(item: any) => {
                                            onSelectedArea(item);
                                        }}
                                        value={selectedAddress?.localityName?.toString()}
                                    >
                                        <Combobox.Input
                                            id="area"
                                            name="area"
                                            type="text"
                                            maxLength={50}
                                            placeholder="area"
                                            onChange={(e: any) => getAddressByArea(e)}
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        />
                                        <Combobox.Options className="overflow-y-auto h-80">
                                            {locationData?.map((item: any, idx: any) => (
                                                <Combobox.Option
                                                    key={idx}
                                                    value={item}
                                                    className={({ active }) =>
                                                        classNames(
                                                            "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                                            active
                                                                ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                                                : "text-gray-900 bg-gray-50"
                                                        )
                                                    }
                                                >
                                                    {({ active, selected }) => (
                                                        <>
                                                            <li>
                                                                <div className="flex overflow-x-auto">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-2 pt-2">
                                                                            localityName:{" "}
                                                                            <span className="text-sm">
                                                                                {item?.localityName}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-2 pt-2">
                                                                            officeName:{" "}
                                                                            <span className="text-sm">
                                                                                {item?.officeName}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-2 pt-2">
                                                                            subDistrict:{" "}
                                                                            <span className="text-sm">
                                                                                {item?.subDistrict}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-2 pt-2">
                                                                            district:{" "}
                                                                            <span className="text-sm p-2">
                                                                                {item?.district}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-2 pt-2">
                                                                            state:{" "}
                                                                            <span className="text-sm p-2">
                                                                                {item?.state}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            <li>
                                                                <div className="flex overflow-x-auto ">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-2 pt-2">
                                                                            pincode:{" "}
                                                                            <span className="text-sm p-2">
                                                                                {item?.pincode}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            {selected && (
                                                                <span
                                                                    className={classNames(
                                                                        "absolute inset-y-0 right-0 flex items-center pr-4",
                                                                        active
                                                                            ? "text-white"
                                                                            : "text-indigo-600"
                                                                    )}
                                                                ></span>
                                                            )}
                                                        </>
                                                    )}
                                                </Combobox.Option>
                                            ))}
                                        </Combobox.Options>
                                    </Combobox>
                                </div>

                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="city"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        City/Village<span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                onChange={(e: any) => getCity(e)}
                                                value={selectedAddress?.district || field?.value}
                                                {...setSearchCity(
                                                    selectedAddress?.district || field?.value
                                                )}
                                                id="city"
                                                type="text"
                                                name="city"
                                                disabled
                                                autoComplete="city"
                                                placeholder="city"
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            />
                                        )}
                                        name="city"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                    {errors.city && errors.city.type === "required" && (
                                        <p role="alert" className="text-red-500 text-xs pt-1">
                                            City/Village is required
                                        </p>
                                    )}
                                </div>
                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="State"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        State/Province<span className="text-red-700">*</span>
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                id="state"
                                                type="text"
                                                disabled
                                                name="state"
                                                value={selectedAddress?.state || field?.value}
                                                {...setSearchState(
                                                    selectedAddress?.state || field?.value
                                                )}
                                                autoComplete="state"
                                                placeholder="state"
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            />
                                        )}
                                        name="state"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                    {errors.state && errors.state.type === "required" && (
                                        <p role="alert" className="text-red-500 text-xs pt-1">
                                            State/Province is required
                                        </p>
                                    )}
                                </div>
                                <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <label
                                        htmlFor="country"
                                        className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                                    >
                                        Country
                                    </label>
                                    <Controller
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                id="country"
                                                type="text"
                                                disabled
                                                name="country"
                                                value={selectedAddress?.country || field?.value}
                                                {...setSearchCountry(
                                                    selectedAddress?.country || field?.value
                                                )}
                                                autoComplete="country"
                                                placeholder="Country"
                                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                            />
                                        )}
                                        name="country"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-5 bg-white px-4 shadow sm:rounded-lg sm:p-6">
            <div className="md:grid md:grid-cols-3 md:gap-6 -mb-4">
              <div className="md:col-span-3 lg:-mt-8">
                <div className="flex justify-between">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    PERMANENT ADDRESS DETAILS
                  </h3>
                  <div className="p-1 shadow-md">
                    <input
                      onClick={(e) => addressHide(e)}
                      checked={addressChecked}
                      type="checkbox"
                    />
                    <span className="text-xs ml-2 text-gray-500">
                      - SAME AS PRESENT ADDRESS{" "}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-5 space-y-6 md:col-span-3 md:mt-0">
                <div className="mt-5 md:col-span-1 md:mt-0">
                  {hideParmanentAddress ? null : (
                    <div className="grid grid-cols-9 gap-x-20 gap-y-6 -mt-3">
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="location"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Location
                        </label>
                        {hideParmanentAddress ? (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="location"
                                {...setSearchPermanentLocation(field?.value)}
                                type="text"
                                maxlength="150"
                                name="location"
                                autoComplete="location"
                                placeholder="Location"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                value={field?.value}
                              />
                            )}
                            name="permanentlocation"
                            control={control}
                            rules={{ required: false }}
                          />
                        ) : (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                value={field?.value}
                                {...setSearchPermanentLocation(field?.value)}
                                id="location"
                                type="text"
                                maxlength="50"
                                name="location"
                                autoComplete="location"
                                placeholder="Location"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                //value={field?.value}
                              />
                            )}
                            name="permanentlocation"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}{" "}
                      </div>
                      {addressChecked ? (
                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <label
                            htmlFor="pincode"
                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                          >
                            Pin code<span className="text-red-700">*</span>
                          </label>

                          <Combobox
                            onChange={(item: any) => {
                              onSelectedPincodePermanent(item);
                            }}
                            value={selectedPermanentAddress?.pincode?.toString()}
                          >
                            <Combobox.Input
                              id="pincode"
                              name="pincode"
                              type="text"
                              // required
                              maxLength={6}
                              placeholder="pincode"
                              onChange={(e: any) =>
                                getAddressByPincodePermanentAddress(e)
                              }
                              pattern="^\d{6}$"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                            <Combobox.Options className="overflow-y-auto h-80">
                              {locationData?.map((item: any, idx: any) => (
                                <Combobox.Option
                                  key={idx}
                                  value={item}
                                  className={({ active }) =>
                                    classNames(
                                      "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                      active
                                        ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                        : "text-gray-900 bg-gray-50"
                                    )
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <div className="flex overflow-x-auto">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              localityName:{" "}
                                              <span className="text-sm">
                                                {item?.localityName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              officeName:{" "}
                                              <span className="text-sm">
                                                {item?.officeName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              subDistrict:{" "}
                                              <span className="text-sm">
                                                {item?.subDistrict}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              district:{" "}
                                              <span className="text-sm p-2">
                                                {item?.district}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              state:{" "}
                                              <span className="text-sm p-2">
                                                {item?.state}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              pincode:{" "}
                                              <span className="text-sm p-2">
                                                {item?.pincode}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      {selected && (
                                        <span
                                          className={classNames(
                                            "absolute inset-y-0 right-0 flex items-center pr-4",
                                            active
                                              ? "text-white"
                                              : "text-indigo-600"
                                          )}
                                        ></span>
                                      )}
                                    </>
                                  )}
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          </Combobox>
                          {parmanentPinCodeValidation ? (
                            <div className="text-red-500 text-xs text">
                              Pin code is required
                            </div>
                          ) : (
                            ""
                          )}
                        </div>
                      ) : (
                        <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                          <label
                            htmlFor="pincode"
                            className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                          >
                            Pin code<span className="text-red-700">*</span>
                          </label>

                          <Combobox
                            onChange={(item: any) => {
                              onSelectedPincodePermanent(item);
                            }}
                            value={selectedPermanentAddress?.pincode?.toString()}
                          >
                            <Combobox.Input
                              id="pincode"
                              name="pincode"
                              // required
                              type="text"
                              maxLength={6}
                              placeholder="pincode"
                              onChange={(e: any) =>
                                getAddressByPincodePermanentAddress(e)
                              }
                              pattern="^(\s*[0-9]+\s*)+$"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                            <Combobox.Options className="overflow-y-auto h-80">
                              {locationData?.map((item: any, idx: any) => (
                                <Combobox.Option
                                  key={idx}
                                  value={item}
                                  className={({ active }) =>
                                    classNames(
                                      "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                      active
                                        ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                        : "text-gray-900 bg-gray-50"
                                    )
                                  }
                                >
                                  {({ active, selected }) => (
                                    <>
                                      <li>
                                        <div className="flex overflow-x-auto">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              localityName:{" "}
                                              <span className="text-sm">
                                                {item?.localityName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              officeName:{" "}
                                              <span className="text-sm">
                                                {item?.officeName}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              subDistrict:{" "}
                                              <span className="text-sm">
                                                {item?.subDistrict}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              district:{" "}
                                              <span className="text-sm p-2">
                                                {item?.district}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              state:{" "}
                                              <span className="text-sm p-2">
                                                {item?.state}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      <li>
                                        <div className="flex overflow-x-auto ">
                                          <span
                                            className={classNames(
                                              "truncate",
                                              selected && "font-semibold"
                                            )}
                                          >
                                            <div className="text-sm pl-6 pt-2">
                                              pincode:{" "}
                                              <span className="text-sm p-2">
                                                {item?.pincode}
                                              </span>
                                            </div>
                                          </span>
                                        </div>
                                      </li>
                                      {selected && (
                                        <span
                                          className={classNames(
                                            "absolute inset-y-0 right-0 flex items-center pr-4",
                                            active
                                              ? "text-white"
                                              : "text-indigo-600"
                                          )}
                                        ></span>
                                      )}
                                    </>
                                  )}
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          </Combobox>
                          {parmanentPinCodeValidation ? (
                            <div className="text-red-500 text-xs text">
                              Pin code is required
                            </div>
                          ) : (
                            ""
                          )}
                        </div>
                      )}
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="area"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Area
                        </label>

                        <Combobox
                          onChange={(item: any) => {
                            onSelectedAreaPermanent(item);
                          }}
                          value={selectedPermanentAddress?.localityName?.toString()}
                        >
                          <Combobox.Input
                            id="area"
                            name="area"
                            type="text"
                            maxLength={50}
                            placeholder="area"
                            onChange={(e: any) =>
                              getAddressByAreaPermanentAddress(e)
                            }
                            // pattern="^(\s*[0-9]+\s*)+$"
                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                          />
                          <Combobox.Options className="overflow-y-auto h-80">
                            {locationData?.map((item: any, idx: any) => (
                              <Combobox.Option
                                key={idx}
                                value={item}
                                className={({ active }) =>
                                  classNames(
                                    "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-white rounded-md z-50",
                                    active
                                      ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                      : "text-gray-900 bg-gray-50"
                                  )
                                }
                              >
                                {({ active, selected }) => (
                                  <>
                                    <li>
                                      <div className="flex overflow-x-auto">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            localityName:{" "}
                                            <span className="text-sm">
                                              {item?.localityName}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            officeName:{" "}
                                            <span className="text-sm">
                                              {item?.officeName}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            subDistrict:{" "}
                                            <span className="text-sm">
                                              {item?.subDistrict}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            district:{" "}
                                            <span className="text-sm p-2">
                                              {item?.district}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            state:{" "}
                                            <span className="text-sm p-2">
                                              {item?.state}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    <li>
                                      <div className="flex overflow-x-auto ">
                                        <span
                                          className={classNames(
                                            "truncate",
                                            selected && "font-semibold"
                                          )}
                                        >
                                          <div className="text-sm pl-2 pt-2">
                                            pincode:{" "}
                                            <span className="text-sm p-2">
                                              {item?.pincode}
                                            </span>
                                          </div>
                                        </span>
                                      </div>
                                    </li>
                                    {selected && (
                                      <span
                                        className={classNames(
                                          "absolute inset-y-0 right-0 flex items-center pr-4",
                                          active
                                            ? "text-white"
                                            : "text-indigo-600"
                                        )}
                                      ></span>
                                    )}
                                  </>
                                )}
                              </Combobox.Option>
                            ))}
                          </Combobox.Options>
                        </Combobox>
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="city"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          City/Village
                        </label>
                        {hideParmanentAddress ? (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                value={
                                  selectedPermanentAddress?.district ||
                                  field?.value
                                }
                                {...setSearchPermanentCity(
                                  selectedPermanentAddress?.district ||
                                    field?.value
                                )}
                                id="city"
                                name="city"
                                type="text"
                                disabled
                                autoComplete="city"
                                placeholder="City"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmanentcity"
                            control={control}
                            rules={{ required: false }}
                          />
                        ) : (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="city"
                                value={
                                  selectedPermanentAddress?.district ||
                                  field?.value
                                }
                                {...setSearchPermanentCity(
                                  selectedPermanentAddress?.district ||
                                    field?.value
                                )}
                                name="city"
                                type="text"
                                disabled
                                autoComplete="city"
                                placeholder="City"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmanentcity"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="state"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          State/Province
                        </label>
                        {hideParmanentAddress ? (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="state"
                                disabled
                                type="text"
                                value={
                                  selectedPermanentAddress?.state ||
                                  field?.value
                                }
                                {...setSearchPermanentState(
                                  selectedPermanentAddress?.state ||
                                    field?.value
                                )}
                                name="state"
                                autoComplete="state"
                                placeholder="State"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmenentstate"
                            control={control}
                            rules={{ required: false }}
                          />
                        ) : (
                          <Controller
                            render={({ field }) => (
                              <input
                                {...field}
                                id="state"
                                value={
                                  selectedPermanentAddress?.state ||
                                  field?.value
                                }
                                {...setSearchPermanentState(
                                  selectedPermanentAddress?.state ||
                                    field?.value
                                )}
                                type="text"
                                name="state"
                                disabled
                                autoComplete="state"
                                placeholder="State"
                                className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                              />
                            )}
                            name="parmenentstate"
                            control={control}
                            rules={{ required: false }}
                          />
                        )}
                      </div>
                      <div className="relative rounded-md h-8 border col-span-6 sm:col-span-3 border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                        <label
                          htmlFor="country"
                          className="absolute -top-2 left-2 -mt-px inline-block bg-white px-1 text-xs font-medium text-gray-900"
                        >
                          Country
                        </label>
                        <Controller
                          render={({ field }) => (
                            <input
                              {...field}
                              id="country"
                              type="text"
                              disabled
                              value={
                                selectedPermanentAddress?.country ||
                                field?.value
                              }
                              {...setSearchPermanentCountry(
                                selectedPermanentAddress?.country ||
                                  field?.value
                              )}
                              name="country"
                              autoComplete="country"
                              placeholder="Country"
                              className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                            />
                          )}
                          name="permanentCountry"
                          control={control}
                          rules={{ required: false }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
    );
}

export default Address;
