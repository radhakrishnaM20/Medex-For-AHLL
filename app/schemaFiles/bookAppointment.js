export const BookAnAppointmentModel = {
    bookAppointmentId: '',
    bookAppointmentdisplayId: "",
    facilityInfo: {
        facilityId: '',
        facilityName: '',
        facilityType: ''
    },
    customerInfo: {
        appUserDisplayId: '',
        title: '',
        firstName: '',
        middleName: '',
        lastName: '',
        age: 0,
        dobInEpoch: 0,
        phone: 0,
        email: '',
        uhid: ''
    },
    doctorInfo: {
        doctorId: '',
        doctorName: '',
        specialityInfo: {
            specialityId: '',
            specialityName: ''
        }
    },
    rateCardInfo: {
        rateCardId: '',
        rateCardName: ''
    },
    appointmentDate: new Date(),
    appointmentSlot: '',
    slotId: 0,
    appointmentStatus: ''
}
