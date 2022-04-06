import { CheckIcon } from '@heroicons/react/solid'
import moment from 'moment';
import { useEffect, useState } from 'react';
import paymentsService from '../../services/payments.service';
import { useRouter } from 'next/router'


function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}
const Track = () => {
    const router = useRouter()
    const { orderId }: any = router.query
    console.log("object", { orderId })
    const [updateData, setUpdateData] = useState<any>()
    const [create, setCreate] = useState<any>()
    const [confirm, setConfirm] = useState<any>()
    const [inprogress, setInprogress] = useState<any>()
    const [fulfill, setFulfill] = useState<any>()

    // console.log("status loop", updateData[0]?.status)

    useEffect(() => {
        trackOrder();
    },[])
    
    const trackOrder = () => {
        paymentsService.getComOrderTrack(orderId).then((response: any) => {
            const data = response?.data?.data ?? [];
            console.log('responce data',data)
            setUpdateData(data?.statusLog)
            console.log("updated", updateData)

            let getCreated = '', getConfirmed = '', getInprogress = '', getFulfilled = '';
            for (let i = 0; i < updateData?.length; i++) {
                if ((updateData[i].status).toLowerCase() == 'created') {
                    getCreated = updateData[i]
                }
                if ((updateData[i].status).toLowerCase() == 'confirmed') {
                    getConfirmed = updateData[i]
                }
                if ((updateData[i].status).toLowerCase() == 'inprogress') {
                    getInprogress = updateData[i]
                }
                if ((updateData[i].status).toLowerCase() == 'fulfilled') {
                    getFulfilled = updateData[i]
                }
            }
            // data.created = getCreated
            // data.confirmed = getConfirmed
            // data.inprogress = getInprogress
            // data.fulfilled = getFulfilled
            setCreate(getCreated)
            setConfirm(getConfirmed)
            setInprogress(getInprogress)
            setFulfill(getFulfilled)
            return {
                props: { data }
            }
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
                                    className={create?.status ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true"></div>
                                <a className="relative flex items-start group">
                                    <span className="h-10 flex items-center">
                                        <span
                                            className={create?.status ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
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
                        <li className='relative pb-16'>
                            <>
                                <div
                                    className={confirm ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true" />
                                <a className="relative flex items-start group">
                                    <span className="h-10 flex items-center">
                                        <span
                                            className={confirm ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                                        <span className="text-xs font-semibold tracking-wide uppercase">Confirmed</span>
                                        <span
                                            className="text-sm text-gray-500">{confirm ? moment.unix(confirm?.updatedAt).format('lll') : ''}</span>
                                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative pb-16'>
                            <>
                                <div
                                    className={inprogress ? "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-5 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true" />
                                <a className="relative flex items-start group">
                                    <span className="h-9 flex items-center">
                                        <span
                                            className={inprogress ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                                        <span className="text-xs font-semibold tracking-wide uppercase">in progress</span>
                                        <span
                                            className="text-sm text-gray-500">{inprogress ? moment.unix(inprogress?.updatedAt).format('lll') : ''}</span>
                                    </span>
                                </a>
                            </>
                        </li>
                        <li className='relative'>
                            <>
                                <div
                                    className={fulfill ? "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-indigo-600" : "-ml-px absolute mt-0.5 top-4 left-4 w-0.5 h-full bg-gray-300"}
                                    aria-hidden="true" />
                                <a className="relative flex items-start group">
                                    <span className="h-10 flex items-center">
                                        <span
                                            className={fulfill ? 'relative z-10 w-10 h-10 flex items-center justify-center bg-indigo-600 rounded-full group-hover:bg-indigo-800' : 'relative z-10 w-10 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-full group-hover:border-gray-400'}>
                                            <CheckIcon className="w-5 h-5 text-white" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <span className="ml-4 min-w-0 flex flex-col">
                                        <span className="text-xs font-semibold tracking-wide uppercase">fulfilled</span>
                                        <span
                                            className="text-sm text-gray-500">{fulfill ? moment.unix(fulfill?.updatedAt).format('lll') : ''}</span>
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
