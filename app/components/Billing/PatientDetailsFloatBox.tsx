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

        <div className='border h-10 z-10 justify-between text-xl flex ml-4  flex-col-3  bg-cyan-600 text-white  md:w-auto py-1 px-2  fixed  shadow sm:rounded-lg ' style={{'width':'80%'}} >
         

                <div className='font-bold'>

                {registrationType}   
                </div>
         
                    <div className='ml-8'>
                        {patientDetails?.appUserInfo?.firstName?`${patientDetails?.appUserInfo?.title?patientDetails?.appUserInfo?.title+'.':''}  ${patientDetails?.appUserInfo?.firstName}  ${patientDetails?.appUserInfo?.middleName? patientDetails?.appUserInfo?.middleName : ''} ${patientDetails?.appUserInfo?.lastName}`:null} 
                    </div>

                  <div className='ml-8'>
                    {patientDetails?.appUserInfo?.mobileNumber?`+91 ${patientDetails?.appUserInfo?.mobileNumber}`:null }
                </div>


            
            </div>
           
        

  )
}

export default PatientDetailsFloatBox