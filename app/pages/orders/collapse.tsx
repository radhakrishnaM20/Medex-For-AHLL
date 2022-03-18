import {CheckIcon} from '@heroicons/react/solid'
import moment from 'moment';
import {useState} from 'react';


export const getServerSideProps = async (context: any) => {
    const OrderId = context?.query?.id;
    const res = await fetch(`${process.env.NEXT_PUBLIC_MEDEX_APOLLO}/orders/get/${OrderId}`)
    console.log("res", res)
    const data = await res.json()
    console.log("orderlist", data)

    let UpdateData = data?.data?.statusLog;
    console.log("updated", UpdateData)

    let getCreated = '', getPlaced = '', getPacked = '', getShipped = '', getDelivered = '', getCompleted = ''

    for (let i = 0; i < UpdateData.length; i++) {
        if ((UpdateData[i].status).toLowerCase() == 'created') {
            getCreated = UpdateData[i]
        }
        if ((UpdateData[i].status).toLowerCase() == 'placed') {
            getPlaced = UpdateData[i]
        }
        if ((UpdateData[i].status).toLowerCase() == 'packed') {
            getPacked = UpdateData[i]
        }
        if ((UpdateData[i].status).toLowerCase() == 'shipped') {
            getShipped = UpdateData[i]
        }
        if ((UpdateData[i].status).toLowerCase() == 'delivered') {
            getDelivered = UpdateData[i]
        }
        if ((UpdateData[i].status).toLowerCase() == 'completed') {
            getCompleted = UpdateData[i]
        }

    }
    data.data.created = getCreated
    data.data.placed = getPlaced
    data.data.packed = getPacked
    data.data.shipped = getShipped
    data.data.delivered = getDelivered
    data.data.completed = getCompleted


    return {
        props: {data}
    }
}

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

const Track = (data: any) => {

    console.log("totaldata", data)

    const [create, setCreate] = useState(data?.data?.data?.created)
    const [place, setPlace] = useState(data.data.data.placed)
    const [pack, setPack] = useState(data.data.data.packed)
    const [ship, setShip] = useState(data?.data?.data?.shipped)
    const [deliver, setDeliver] = useState(data?.data?.data?.delivered)
    const [complete, setComplete] = useState(data?.data?.data?.completed)

    console.log("status loop", create)

    return (
        <div>
            {(() => {
                // console.log("return track",orderTrack)
            })()}
            <div className="h-full ml-20 mt-24">
                <nav aria-label="Progress">
                    <ol role="list" className="overflow-hidden align-items: center mb-20">
                        <li className='relative pb-12'>
                            <>
                                <div
                                    className={create ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"/>
                                <a className="relative flex items-start group">
                    <span className="h-9 flex items-center">
                      <span
                          className={create ? 'relative z-10 w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-8 h-8 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                        <CheckIcon className="w-5 h-5 text-white" aria-hidden="true"/>
                      </span>
                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold tracking-wide uppercase">created</span>
                      <span
                          className="text-sm text-gray-500">{create ? moment.unix(create?.updatedAt).format('lll') : ''}</span>
                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative pb-12'>
                            <>
                                <div
                                    className={place ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"/>
                                <a className="relative flex items-start group">
                  <span className="h-9 flex items-center">
                      <span
                          className={place ? 'relative z-10 w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-8 h-8 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                        <CheckIcon className="w-5 h-5 text-white" aria-hidden="true"/>
                      </span>
                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold tracking-wide uppercase">placed</span>
                      <span
                          className="text-sm text-gray-500">{place ? moment.unix(place?.updatedAt).format('lll') : ''}</span>
                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative pb-12'>
                            <>
                                <div
                                    className={pack ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"/>
                                <a className="relative flex items-start group">
                  <span className="h-9 flex items-center">
                      <span
                          className={pack ? 'relative z-10 w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-8 h-8 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                        <CheckIcon className="w-5 h-5 text-white" aria-hidden="true"/>
                      </span>
                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold tracking-wide uppercase">packed</span>
                      <span
                          className="text-sm text-gray-500">{pack ? moment.unix(pack?.updatedAt).format('lll') : ''}</span>
                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative pb-12'>
                            <>
                                <div
                                    className={ship ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"/>
                                <a className="relative flex items-start group">
                  <span className="h-9 flex items-center">
                      <span
                          className={ship ? 'relative z-10 w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-8 h-8 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                        <CheckIcon className="w-5 h-5 text-white" aria-hidden="true"/>
                      </span>
                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold tracking-wide uppercase">shipped</span>
                      <span
                          className="text-sm text-gray-500">{ship ? moment.unix(ship?.updatedAt).format('lll') : ''}</span>
                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative pb-12'>
                            <>
                                <div
                                    className={deliver ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"/>
                                <a className="relative flex items-start group">
                  <span className="h-9 flex items-center">
                      <span
                          className={deliver ? 'relative z-10 w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-8 h-8 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                        <CheckIcon className="w-5 h-5 text-white" aria-hidden="true"/>
                      </span>
                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold tracking-wide uppercase">delivered</span>
                      <span
                          className="text-sm text-gray-500">{deliver ? moment.unix(deliver?.updatedAt).format('lll') : ''}</span>
                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative'>
                            <>
                                <div
                                    className={complete ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"/>
                                <a className="relative flex items-start group">
                  <span className="h-9 flex items-center">
                      <span
                          className={complete ? 'relative z-10 w-8 h-8 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-8 h-8 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                        <CheckIcon className="w-5 h-5 text-white" aria-hidden="true"/>
                      </span>
                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                      <span className="text-xs font-semibold tracking-wide uppercase">completed</span>
                      <span
                          className="text-sm text-gray-500">{complete ? moment.unix(complete?.updatedAt).format('lll') : ''}</span>
                    </span>
                                </a>
                            </>
                        </li>
                    </ol>
                </nav>
            </div>
        </div>
    )

}

export default Track;
