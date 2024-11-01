import * as yup from "yup";

const pharmacyUserSchema = yup.object({
  firstName: yup.string().required("First name is required").min(3, "Min 3 characters required").matches(/^(?!.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])^[a-zA-Z]+$/, "First name is not valid"),
  lastName: yup.string().required("Last name is required").min(1, "Min 1 character required").matches(/^(?!.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`])^[a-zA-Z]+$/, "Last name is not valid"),
  phoneNumber: yup.string().required("Phone Number is required").matches(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  pincode: yup.string().required("Pincode is required").matches(/^\d{6}$/, "Pincode is not valid"),
  dateOfBirth: yup.string().required("Date of birth is required"),
  gender: yup.string().required("Gender is required"),
  area: yup.string().required("Area is required"),
  city: yup.string().required("City is required"),
  state: yup.string().required("State is required"),
  country: yup.string().required("Country is required")
});

const schemas = { pharmacyUserSchema };

export default schemas;

