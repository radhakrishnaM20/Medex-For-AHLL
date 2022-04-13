import { CheckIcon } from '@heroicons/react/solid'
import moment from 'moment';
import { useEffect, useState } from 'react';
import paymentsService from '../../services/payments.service';
import { useRouter } from 'next/router'
import { Status } from './model';

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

const Track = () => {
    const router = useRouter()
    const { orderId }: any = router.query
    console.log("object", { orderId })
    const [statusesArray, setStatusesArray] = useState<any>();

    useEffect(() => {
        trackOrder();
    }, [])

    const trackOrder = () => {
        paymentsService.getComOrderTrack(orderId).then((response: any) => {
            const data = response?.data?.order?.statusLog ?? [];
            data?.forEach((logObj:any) => {
                logObj.subStatus = 'reached hyderabad';
                  logObj.updatedBy = 'some user';              
            });
            let statusesObj: any = {
                created: [],
                confirmed: [],
                inProgress: [],
                fulfilled: []
            };
            data?.forEach((logObj: any) => {
                if (logObj?.status === Status.CREATED) {
                    statusesObj.created.push(logObj)
                }
                else if (logObj?.status === Status.CONFIRMED) {
                    statusesObj.confirmed.push(logObj)
                }
                else if (logObj?.status === Status.IN_PROGRESS) {
                    statusesObj.inProgress.push(logObj)
                }
                else if (logObj?.status === Status.FULFILLED) {
                    statusesObj.fulfilled.push(logObj)
                }
            });

            setStatusesArray(statusesObj);
            console.log("StatusLog", statusesObj)
        })
    }

    return (
        <div>
            <div className="flex justify-center pt-16 -ml-16 items-center text-2xl font-medium">
                Track Your Order
            </div>
            <ol role="list" className="h-full lg:ml-28 lg:mt-10 overflow-hidden align-items: center mb-20">
            <li className={statusesArray?.created?.length > 0 ? 'relative pb-12': 'relative pb-16'}>
                    <div
                        className={statusesArray?.created?.length > 0 ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                        aria-hidden="true">
                    </div>
                    <a className="relative flex items-start group">
                        <span
                            className={statusesArray?.created?.length > 0 ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                        </span>
                        <span className="ml-4 min-w-0 flex flex-col">
                            <span className="text-md pt-3 font-semibold tracking-wide capitalize">created</span>
                            {
                                statusesArray?.created?.length > 0
                                    ?
                                    statusesArray?.created?.map((statusLog: any) => (
                                        <div className='flex lg:pt-5 space-x-2'>
                                            <span
                                                className={statusesArray?.created?.length > 0 ? 'relative flex flex-col z-10 -ml-11 w-4 h-4  items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-600' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                                                <CheckIcon className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                                            </span>
                                            <span
                                                className="text-md -mt-1 flex flex-col text-gray-500">{statusLog?.subStatus + ", " + moment.unix(statusLog?.updatedAt).format('lll')}
                                            </span>
                                        </div>
                                    ))
                                    :
                                    null
                            }
                        </span>
                    </a>
                </li>
                <li className='relative pb-16'>
                    <div
                        className={statusesArray?.confirmed?.length > 0 ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                        aria-hidden="true">
                    </div>
                    <a className="relative flex items-start group">
                        <span
                            className={statusesArray?.confirmed?.length > 0 ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                        </span>
                        <span className="ml-4 min-w-0 flex flex-col">
                            <span className="text-md font-semibold tracking-wide capitalize">confirmed</span>
                            
                            {
                                statusesArray?.confirmed?.length > 0
                                    ?
                                    statusesArray?.confirmed?.map((statusLog: any) => (
                                        <span
                                            className="text-md text-gray-500">{moment.unix(statusLog?.updatedAt).format('lll')}
                                        </span>
                                    ))
                                    :
                                    null
                            }

                        </span>
                    </a>
                </li>
                <li className={statusesArray?.inProgress?.length > 0 ? 'relative pb-12': 'relative pb-16'}>
                    <div
                        className={statusesArray?.inProgress?.length > 0 ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                        aria-hidden="true">
                    </div>
                    <a className="relative flex items-start group">
                        <span
                            className={statusesArray?.inProgress?.length > 0 ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                        </span>
                        <span className="ml-4 -mb-10 min-w-0 flex flex-col">
                            <span className="text-md pt-2 font-semibold tracking-wide capitalize">In Progress</span>
                            {
                                statusesArray?.inProgress?.length > 0
                                    ?
                                    statusesArray?.inProgress?.map((statusLog: any) => (
                                        <div className='flex pt-4 space-x-2'>
                                            <span
                                                className={statusesArray?.inProgress?.length > 0 ? 'relative flex flex-col z-10 -ml-11 w-4 h-4 items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-600' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                                                <CheckIcon className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                                            </span>
                                            <span
                                                className="text-md -mt-1 flex flex-col text-gray-500">{statusLog?.subStatus + ", " + moment.unix(statusLog?.updatedAt).format('lll')}
                                            </span>
                                        </div>

                                    ))
                                    :
                                    null
                            }

                        </span>
                    </a>
                </li>
                <li className='relative'>
                    <div
                        className={statusesArray?.fulfilled?.length > 0 ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                        aria-hidden="true">
                    </div>
                    <a className="relative flex items-start group">
                        <span
                            className={statusesArray?.fulfilled?.length > 0 ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                        </span>
                        <span className="ml-4 min-w-0 flex flex-col">
                            <span className="text-md font-semibold tracking-wide capitalize">fulfilled</span>
                            {
                                statusesArray?.fulfilled?.length > 0
                                    ?
                                    statusesArray?.fulfilled?.map((statusLog: any) => (
                                        <span
                                            className="text-md text-gray-500">{moment.unix(statusLog?.updatedAt).format('lll')}
                                        </span>
                                    ))
                                    :
                                    null
                            }
                        </span>
                    </a>
                </li>

            </ol>
        </div>
    )

}

export default Track;
