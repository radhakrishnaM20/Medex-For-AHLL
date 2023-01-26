import moment from "moment";

export const safeArrayValue = (value: any) => value?.length && !!value;

// export const dobInEpochToAge = (epoch: number) => {
//     const today = moment();
//     return today.diff(moment(epoch * 1000), "year");
// }

export const dobInEpochToAge = (dob: any) => {
    var currentDate = new Date(dob);
    if (dob == null || dob == '') {
      return false;
    }
    else {

      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();


      let yearAge = currentYear - diffYears;


      if (currentMonth >= diffMonths)

        var monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        var monthAge = 12 + currentMonth - diffMonths;
      }


      if (currentDay >= diffDays)
        var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
    let age = `${yearAge} Yrs ${monthAge} Mths ${dateAge} Days`;
    return age;

    }
  }
