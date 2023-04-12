import React, {useState} from 'react';
import { useForm, Controller } from "react-hook-form";
import { Combobox } from "@headlessui/react";
import iamService from "../../services/iam.service";

const Address = () => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();
    const [searchLocation, setSearchLocation] = useState<any>();
    const [locationData, setLocationData] = useState([]);
    const [searchArea, setSearchArea] = useState<any>();
    const [selectedAddress, setSelectedAddress] = useState<any>({
        pincode: "",
        area: ""
      });
      const [selectedPermanentAddress, setSelectedPermanentAddress] = useState<any>(
        {
          pincode: "",
          area: ""
        }
      );
      const [selectedArea, setSelectedArea] = useState<any>({
        localityName: "",
      });
      const [areaSearch, setAreaSearch] = useState("");
    const [searchCity, setSearchCity] = useState<any>();
    const [searchState, setSearchState] = useState<any>();
    const [searchCountry, setSearchCountry] = useState<any>();
    const [searchPincode, setSearchPincode] = useState<any>();
    const [searchPermanentLocation, setSearchPermanentLocation] = useState<any>();
    const [searchPermanentArea, setSearchPermanentArea] = useState<any>();
    const [searchPermanentCity, setSearchPermanentCity] = useState<any>();
    const [searchPermanentState, setSearchPermanentState] = useState<any>();
    const [searchPermanentCountry, setSearchPermanentCountry] = useState<any>();
    const [addressSearch, setAddressSearch] = useState("");
    const [addressChecked, setAddressChecked] = useState<any>(false);
    const [schemaData, setSchemaData] = useState<any>({});

    const [searchPermanentPincode, setSearchPermanentPincode] = useState<any>();
    const [
        permanentAddressAsTemporaryAddress,
        setPermanentAddressAsTemporaryAddress,
      ] = useState(false);

    const getAddressByPincodePermanentAddress = async (e: any) => {
        setSearchPermanentPincode(e.target.value);
        setSelectedPermanentAddress(e.target.value);
        setSearchPermanentArea(selectedAddress?.localityName);
    
        await iamService
          .getPostalLocations(e.target.value)
          .then((response: any) => {
            setLocationData(response?.data?.postal_locations ?? []);
          });
        console.log(locationData, "zxcvbm")
      };
      const onSelectedPincode = (item: any) => {
        console.log(item, "thnbgfcsd")
        //setSearchPincode(item?.pincode)
        setSelectedAddress(item);
        setSearchPincode(item?.pincode);
        setSearchArea(item?.localityName);
      };

      const getAddressByPincode = async (e: any) => {
        if (addressChecked) {
          setPermanentAddressAsTemporaryAddress(true);
          let tempSchemaData = { ...schemaData };
          tempSchemaData.appUserInfo.permanentAddress =
            tempSchemaData?.appUserInfo?.temporaryAddress;
          setSchemaData(tempSchemaData);
        } else {
          setAddressChecked(false);
          setPermanentAddressAsTemporaryAddress(false);
        }
    
        setSearchPincode(e.target.value);
        //setSearchPincode(selectedAddress?.pincode)
        setAddressSearch(e.target.value);
        setSearchArea(selectedAddress?.localityName);
    
        await iamService
          .getPostalLocations(e.target.value)
          .then((response: any) => {
            setLocationData(response?.data?.postal_locations ?? []);
          });
      };

      function classNames(...classes: (string | boolean)[]) {
        return classes.filter(Boolean).join(" ");
      }

      const onSelectedArea = (item: any) => {
        setSelectedAddress(item);
        setSearchArea(item?.localityName);
        setSearchPincode(item?.pincode);
        // setSearchArea(item);
      };

      const getAddressByArea = async (e: any) => {
        if (addressChecked) {
          setPermanentAddressAsTemporaryAddress(true);
          let tempSchemaData = { ...schemaData };
          tempSchemaData.appUserInfo.permanentAddress =
            tempSchemaData?.appUserInfo?.temporaryAddress;
          setSchemaData(tempSchemaData);
        } else {
          setAddressChecked(false);
          setPermanentAddressAsTemporaryAddress(false);
        }
    
        // setSearchPincode(e.target.value);
        setSearchArea(e.target.value);
        setSearchArea(selectedAddress?.localityName);
        setAddressSearch(e.target.value);
        setSearchPincode(selectedAddress?.pincode)
        // setSearchArea(selectedAddress?.localityName);
    
        await iamService
          .getPostalLocations(e.target.value)
          .then((response: any) => {
            setLocationData(response?.data?.postal_locations ?? []);
          });
      };
      const getCity = (e: any) => {
        setSearchCity(selectedAddress?.district);
      };

    return (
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
                        // {...setSearchLocation(field?.value)}
                        id="location"
                        maxLength={150}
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
                  {/* {errors.location &&
                    errors.location.type === "required" && (
                      <p role="alert" className="pt-2 text-red-500">
                        Location is required
                      </p>
                    )} */}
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
                    // value={selectedAddress?.pincode?.toString()}
                  >
                    <Combobox.Input
                      id="pincode"
                      name="pincode"
                      maxLength={6}
                      required
                      type="text"
                      placeholder="pincode"
                      onChange={(e: any) => getAddressByPincode(e)}
                      pattern="^(\s*[0-9]+\s*)+$"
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
                    // value={selectedAddress?.localityName?.toString()}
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
                        // value={selectedAddress?.district || field?.value}
                        // {...setSearchCity(
                        //   selectedAddress?.district || field?.value
                        // )}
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
                        // {...setSearchState(
                        //   selectedAddress?.state || field?.value
                        // )}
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
                        // {...setSearchCountry(
                        //   selectedAddress?.country || field?.value
                        // )}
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
    );
};



export default Address;