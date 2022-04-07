import { CheckIcon } from '@heroicons/react/solid'
import moment from 'moment';
import { useEffect, useState } from 'react';
import paymentsService from '../../services/payments.service';
import { useRouter } from 'next/router'


function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

class Status {
    static DEFAULT = "default";
    static CREATED = "created";
    static CONFIRMED = "confirmed";
    static IN_PROGRESS = "inProgress";
    static FULFILLED = "fulfilled";
}

const Track = () => {
    const router = useRouter()
    const { orderId }: any = router.query
    console.log("object", { orderId })
    const [statusLog, setStatusLog] = useState<any>()


    useEffect(() => {
        trackOrder();
    },[])
    
    const trackOrder = () => {
        paymentsService.getComOrderTrack(orderId).then((response: any) => {
            const data = response?.data?.data?.statusLog ?? [];
            setStatusLog(data)
            console.log("StatusLog", data)
        })
    }
    
    return (
        <div>
            {(() => {
                // console.log("return track",orderTrack)
            })()}
            <div className="h-full lg:ml-28 lg:mt-28">
                <nav aria-label="Progress">
                    <ol role="list" className="overflow-hidden align-items: center mb-20">
                        <li className='relative pb-16'>
                            <>
                                <div
                                    className={statusLog?.length>0 && statusLog[0] && statusLog[0]?.status===Status.CREATED ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"></div>
                                <a className="relative flex items-start group">
                                    <span className="h-10 flex items-center">
                                        <span
                                            className={statusLog?.length>0 && statusLog[0] && statusLog[0]?.status===Status.CREATED ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                                        <span className="text-xs font-semibold tracking-wide uppercase">created</span>
                                        <span
                                            className="text-sm text-gray-500">{statusLog?.length>0 && statusLog[0] && statusLog[0]?.status===Status.CREATED ? moment.unix(statusLog[0]?.updatedAt).format('lll') : ''}</span>
                                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative pb-16'>
                            <>
                                <div
                                    className={statusLog?.length>1 && statusLog[1] && statusLog[1]?.status===Status.CONFIRMED ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true" />
                                <a className="relative flex items-start group">
                                    <span className="h-10 flex items-center">
                                        <span
                                            className={statusLog?.length>1 && statusLog[1] && statusLog[1]?.status===Status.CONFIRMED ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                                        <span className="text-xs font-semibold tracking-wide uppercase">Confirmed</span>
                                        <span
                                            className="text-sm text-gray-500">{statusLog?.length>1 && statusLog[1] && statusLog[1]?.status===Status.CONFIRMED ? moment.unix(statusLog[1]?.updatedAt).format('lll') : ''}</span>
                                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative pb-16'>
                            <>
                                <div
                                    className={statusLog?.length>2 && statusLog[2] && statusLog[2]?.status===Status.IN_PROGRESS ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true" />
                                <a className="relative flex items-start group">
                                    <span className="h-9 flex items-center">
                                        <span
                                            className={statusLog?.length>2 && statusLog[2] && statusLog[2]?.status===Status.IN_PROGRESS ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                                        <span className="text-xs font-semibold tracking-wide uppercase">in progress</span>
                                        <span
                                            className="text-sm text-gray-500">{statusLog?.length>2 && statusLog[2] && statusLog[2]?.status===Status.IN_PROGRESS ? moment.unix(statusLog[2]?.updatedAt).format('lll') : ''}</span>
                                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative'>
                            <>
                                <div
                                    className={statusLog?.length>3 && statusLog[3] && statusLog[3]?.status===Status.FULFILLED ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true" />
                                <a className="relative flex items-start group">
                                    <span className="h-10 flex items-center">
                                        <span
                                            className={statusLog?.length>3 && statusLog[3] && statusLog[3]?.status===Status.FULFILLED ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                                        <span className="text-xs font-semibold tracking-wide uppercase">fulfilled</span>
                                        <span
                                            className="text-sm text-gray-500">{statusLog?.length>3 && statusLog[3] && statusLog[3]?.status===Status.FULFILLED ? moment.unix(statusLog[3]?.updatedAt).format('lll') : ''}</span>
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
