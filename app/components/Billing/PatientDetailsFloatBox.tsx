import React, { useState } from 'react'
import { useEffect } from 'react'
function PatientDetailsFloatBox({routerDetails,patientDetails}:any) {

    const [isNewPatient,setIsNewPatient]=useState(false)
    const [registrationType,setRegistrationType]=useState('')


    console.log(patientDetails,"patient detials in fixed")

    useEffect(() => {
        
    if(routerDetails?.query?.prismUHId){
        setIsNewPatient(true)
        setRegistrationType('Registered Patient')
    }else{
        setIsNewPatient(false)
        setRegistrationType('New Patient Registration')
    }
    }, [])
    




  return (

        <div className='border  justify-between text-xl flex ml-4  flex-col-3  bg-indigo-400 text-white  md:w-auto  fixed px-4 py-5 shadow sm:rounded-lg sm:p-6' style={{'width':'80%'}} >

                <div className='font-bold'>

                {registrationType}   
                </div>
         
                    <div className='ml-8'>
                        {patientDetails?.appUserInfo?.firstName?`${patientDetails?.appUserInfo?.title}.${patientDetails?.appUserInfo?.firstName} ${patientDetails?.appUserInfo?.lastName}`:null} 
                    </div>

                  <div className='ml-8'>
                    {patientDetails?.appUserInfo?.mobileNumber?`91+${patientDetails?.appUserInfo?.mobileNumber}`:null }
                </div>

            
            </div>
           
        

  )
}

export default PatientDetailsFloatBox