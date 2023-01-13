import React from "react";
const moment = require('moment');



export default function DateOfBirth({year,month,day}:any)  {

    const calculateDOB:any = (year:any,month:any,day:any) => {
    var birthDate:any = moment().subtract(year, 'years').subtract(month, 'months').subtract(day, 'days');

    console.log("Your Date of Birthday is :-", birthDate);

    return (
        <>
        {calculateDOB(year,month,day)}
        </>
            );
}
};
