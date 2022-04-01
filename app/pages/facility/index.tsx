import { useEffect, useState } from "react"
import Products from "../../components/facility/products"
import Services from "../../components/facility/services"
import LabTests from "../../components/facility/labTests"
import ContactInfo from "../../components/facility/contactInfo"
import iamService from "../../services/iam.service"
import { useAppSelector } from "../../redux/hooks"


const tabs = [
    { id: 0, name: 'Contact Info', current: false },
    { id: 1, name: 'Lab Tests', current: false },
    { id: 2, name: 'Products', current: false },
    { id: 3, name: 'Services', current: false },
    { id: 4, name: 'Doctors', current: false },
]

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

export default function TabsHome(data: any) {
    // console.log(data)
    const [index, setIndex] = useState(0)
    const [isFacilityUpdated, setIsFacilityUpdated] = useState<any>(true);
    const [facilityDetails, setFacilityDetails] = useState<any>(null)

    const loggedInUser: any = useAppSelector(state => state.loggedInUserInfo)
    console.log({ manageFacilityComponent: loggedInUser })


    useEffect(() => {
        (async () => {
            try {
                if (!loggedInUser?.decodedTokenInfo?.facility.facilityId || !isFacilityUpdated)
                    return
                // console.log("facilityId:", loggedInUser?.decodedTokenInfo?.facility.facilityId)
                const res = await iamService.getFacilityDetails(loggedInUser?.decodedTokenInfo?.facility?.facilityId)
                setFacilityDetails(res.data.facility)
                setIsFacilityUpdated(false)

                console.log("Facility Details:", res.data)
            } catch (e) {
                console.error(e);
            }
        })();
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, isFacilityUpdated]);

    const handler = (id: any) => {
        setIndex(id)
    }

    return (
        <div className="mb-3">
            <div className="sticky top-0 z-1 bg-gray-50">
                <div className="text-2xl m-4">
                    Facility Information:
                </div>
                <div>
                    <div className="sm:hidden">
                        <label htmlFor="tabs" className="sr-only">
                            Select a tab
                        </label>
                        <select
                            id="tabs"
                            name="tabs"
                            key="1"
                            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                        >
                            {tabs.map((tab) => (
                                <option key={tab.id} >{tab.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="hidden sm:block ml-2">
                        <div className="border-b border-gray-200">
                            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                                {tabs.map((tab) => (
                                    <a
                                        key={tab.id}

                                        className={classNames(
                                            tab.id == index
                                                ? 'border-indigo-500 text-indigo-600 hover:cursor-pointer'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:cursor-pointer hover:border-gray-300', 'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
                                        )}
                                        onClick={() => handler(tab.id)}
                                    >
                                        {tab.name}
                                    </a>
                                ))}
                            </nav>
                        </div>
                    </div>
                </div>
            </div>
            <div>
                {
                    index == 0 ? <ContactInfo {...facilityDetails} setIsFacilityUpdated={setIsFacilityUpdated}/> : null
                }
            </div>
            <div>
                {
                    index == 1 ? <LabTests {...facilityDetails} /> : null
                }
            </div>
            <div>
                {
                    index == 2 ? <Products /> : null
                }
            </div>
            <div>
                {
                    index == 3 ? <Services /> : null
                }
            </div>

        </div>
    )
}
