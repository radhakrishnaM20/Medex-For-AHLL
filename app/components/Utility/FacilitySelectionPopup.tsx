import { useEffect, useState } from 'react';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/solid';
import { Combobox } from '@headlessui/react';
import { toast } from "react-toastify";
import NProgress from "nprogress";
import DialogModal from './DialogModal';
import iamService from '../../services/iam.service';
import fulfillmentService from '../../services/fulfillment.service';
import { useRouter } from 'next/router';
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from '../../constants';
interface Facility {
  name: string;
  username: string;
}

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(' ');
}

export default function FacilitySelectionPopup({ selectedFulfillment, setSelectedFulfillment, isFacilityModalOpen, setIsFacilityModalOpen }: any) {
  const [query, setQuery] = useState<string>('');
  const router = useRouter();
  const [selectedFacility, setSelectedFacility] = useState<any | null>(null);
  const [facilities, setFacilities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showOkButton, setShowOkButton] = useState(false);

  // const [isModalOpen, setIsModalOpen] = useState<boolean>(isFacilityModalOpen || false);

  // console.log('isFacilityModalOpen',isFacilityModalOpen, selectedFulfillment)
  // console.log('isModalOpen',isModalOpen)
  const closeModal = () => {
    // console.log('close modal')
    // setIsModalOpen(false);
    setIsFacilityModalOpen(false)
    setQuery('')
    setSelectedFacility(null)
    setSelectedFulfillment(null)
    setShowOkButton(false)
  };

  // const getFacilities = async () => {
  //   try{
  //     const response = await iamService.getFacilities();
  //     const facilities = response.data.facilities;
  //     const foundFacility = facilities?.find((facility: any) => facility.facilityId === selectedFulfillment?.facilityInfo?.facilityId)
  //     if(foundFacility) {
  //       setSelectedFacility(foundFacility);
  //     }
  //     setFacilities(facilities || []);
  //     setIsLoading(false)
  //   } catch (err) {
  //     const message = `Error fetching Facilities`;
  //     toast.error(message);
  //   }
  // };

  const getFacilitiesList = async () => {

    try {
      setIsLoading(true)
      // const response = await iamService.getFacilities();
      // const facilities = response.data.facilities;
      if (getScopes?.length) {
        const scopesFromPreference = await getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.TRANSFER_AVAILABLE_FACILITIES);
        if (scopesFromPreference?.[0]?.preferenceInfo?.facilities) {
          const facilities = scopesFromPreference?.[0]?.preferenceInfo?.facilities;
          const foundFacility = facilities?.find((facility: any) => facility.facilityId === selectedFulfillment?.facilityInfo?.facilityId)
        //  console.log(foundFacility,scopesFromPreference,"foundFacility");
          if (foundFacility) {
            setSelectedFacility(foundFacility);
          }
          setFacilities(facilities || []); //sort((a: any, b: any) => a?.facilityName.localeCompare(b?.facilityName))
        }
        setIsLoading(false)
      }
    } catch (err) {
      // console.log(err,"error");
      const message = `Error fetching Facilities`;
      toast.error(message);
    }

    // if (getScopes?.length) {
    //   const scopesFromPreference = await getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.TRANSFER_AVAILABLE_FACILITIES);
    //   console.log(scopesFromPreference?.[0]?.preferenceInfo?.facilities, PREFERENCE_TYPES?.TRANSFER_AVAILABLE_FACILITIES, getScopes, "getAllFacilities-123");
    //   if (scopesFromPreference?.[0]?.preferenceInfo?.facilities)
    //     setSelectedFacility([...scopesFromPreference?.[0]?.preferenceInfo?.facilities]);
    //   setIsLoading(false)
    // }
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  useEffect(() => {
    getFacilitiesList();
  }, [getScopes?.length]);


  useEffect(() => {
    if (isFacilityModalOpen) {
      // getFacilities();
    }
  }, [isFacilityModalOpen]);

  const handleOkClick = async () => {
    try {
      if (selectedFulfillment?.facilityInfo?.facilityId === selectedFacility?.facilityId) return closeModal();
      NProgress.start();
      const facilityInfo = {
        facilityId: selectedFacility?.facilityId,
        facilityName: selectedFacility?.facilityName,
        facilityType: selectedFacility?.facilityType,
      }
      await fulfillmentService.transferFacility(selectedFulfillment?.fulfillmentId, facilityInfo);
      // console.log('transfer facilities response',response);
      NProgress.done();
      toast.success(`Facility transferred successfully`);
      router.reload();
    } catch (err) {
      NProgress.done();
      const message = `Error transferring Facility`;
      toast.error(message);
    }
    closeModal()
  };

  const filteredFacility =
    query === ''
      ? facilities
      : facilities.filter((facility: any) => {
        return facility?.facilityName?.toLowerCase().includes(query.toLowerCase());
      });

  return (
    <div>
      <DialogModal isOpen={isFacilityModalOpen} onClose={closeModal} title="Transfer Facility" onOk={handleOkClick} isLoading={isLoading} showOkButton={showOkButton}>
        <Combobox value={selectedFacility} onChange={(value) => {
          setSelectedFacility(value)
          setShowOkButton(selectedFulfillment?.facilityInfo?.facilityId !== value?.facilityId)
        }}>
          <Combobox.Label className="block text-sm font-medium leading-6 text-gray-900">Select Facility</Combobox.Label>
          <div className="relative mt-2">
            <Combobox.Input
              className="w-full rounded-md border-0 bg-white py-1.5 pl-3 pr-12 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              onChange={(event) => setQuery(event.target.value)}
              displayValue={(facility: any) => facility?.facilityName}
            />

            <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
              <div className="flex flex-col">
                <ChevronDownIcon className="h-5 w-4 text-gray-400" aria-hidden="true" />
                <ChevronUpIcon className="h-5 w-4 text-gray-400 -mt-3" aria-hidden="true" />
              </div>
            </Combobox.Button>


            {filteredFacility.length > 0 && (
              <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                {filteredFacility.map((facility: any) => (
                  <Combobox.Option
                    key={facility?.facilityId}
                    value={facility}
                    className={({ active }: { active: boolean }) =>
                      classNames(
                        'relative cursor-default select-none py-2 pl-3 pr-9',
                        active ? 'bg-indigo-600 text-white' : 'text-gray-900'
                      )
                    }
                  >
                    {({ active, selected }: { active: boolean; selected: boolean }) => (
                      <>
                        <div className="flex">
                          <span className={classNames('truncate', selected && 'font-semibold')}>{facility.facilityName}</span>
                          {/* <span
                            className={classNames(
                            'ml-2 truncate text-gray-500',
                            active ? 'text-indigo-200' : 'text-gray-500'
                            )}
                        >
                            {facility.username}
                        </span> */}
                        </div>

                        {selected && (
                          <span
                            className={classNames(
                              'absolute inset-y-0 right-0 flex items-center pr-4',
                              active ? 'text-white' : 'text-indigo-600'
                            )}
                          >
                            <CheckIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                        )}
                      </>
                    )}
                  </Combobox.Option>
                ))}
              </Combobox.Options>
            )}
          </div>
        </Combobox>
      </DialogModal>
    </div>
  );
}
