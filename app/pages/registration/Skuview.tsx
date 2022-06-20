import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import skuservice from '../../services/sku.service';
const Skuview: NextPage = () => {
    const router = useRouter();
    console.log(router.query.skuId)
    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    const [SKUInfo, SetSKUInfo] = useState([]);
   const [skuname, Setskuname] = useState('');
   const [skucode, Setskucode] = useState('');
   const [skudesc, Setskudesc] = useState('');
   const [skutype, Setskutype] = useState('');
   const [skuprice, Setskuprice] = useState('');
   const [skugroup, Setskugroup] = useState('');
   const [skusubgroup, Setskusubgroup] = useState('');

    const [Status, SetStatus] = useState('');
    //let SKUInfo=Array();
    let ratedecrease = '';
    useEffect(() => {
        getSKUInfo(router?.query?.skuId);
    }, []
    );

    const getSKUInfo = async (skuId: any) => {
        const Result = await skuservice.viewSkudata(skuId);
        const result = JSON.parse(JSON.stringify(Result.data.skus));
      // alert(JSON.stringify(Result));
        SetSKUInfo(result);
      // console.log("sku dataaa" +JSON.stringify(result));
        Setskuname(Result.data?.skus?.[0]?.skuName);
        Setskucode(Result.data?.skus?.[0]?.skuCode);
        Setskudesc(Result.data?.skus?.[0]?.skuDescription);
        Setskutype(Result.data?.skus?.[0]?.skuType);
        Setskuprice(Result.data?.skus?.[0]?.skuPrice);
        Setskugroup(Result.data?.skus?.[0]?.skuGroup?.skuGroupName);

        Setskusubgroup(Result.data?.skus?.[0]?.skuSubGroup?.skuSubGroupName);
       
    }

    return (
        <>

            <div className='mx-auto px-6 pb-14 mt-4'>
                <div className='max-full mx-auto'>
                    <div className="bg-white py-4 shadow rounded-lg mb-2">
                        <div className='px-4 py-5 sm:px-6'>

                            <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>SKU View</h2>
                            <div className='grid grid-cols-12 gap-6 mb-3'>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                     Sku   Name</label>
                                    <strong>{skuname}</strong>
                                </div>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                     Sku   Code</label>
                                    <strong>{skucode}</strong>
                                </div>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                     Sku   Description</label>
                                    <strong>{skudesc}</strong>
                                </div>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                     Sku   Type</label>
                                    <strong>{skutype}</strong>
                                </div>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                     Sku   Price</label>
                                    <strong>{skuprice}</strong>
                                </div>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                     Sku   Group</label>
                                    <strong>{skugroup}</strong>
                                </div>

                                <div className='col-span-6 sm:col-span-3 lg:col-span-3'>
                                    <label className='block text-gray-700 text-sm font-bold mb-2' htmlFor="Test Id">
                                     Sku  Sub Group</label>
                                    <strong>{skusubgroup}</strong>
                                </div>
                                                          
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>)
}
export default Skuview;