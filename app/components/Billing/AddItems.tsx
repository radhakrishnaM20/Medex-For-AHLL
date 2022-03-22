import { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Filter from "./Filter";
import ItemMaster from "./EditItemMaster";

const schema = yup.object().shape({
  priscribingDoctorInput: yup.string().required(),
  orderDateInput: yup.date().required(),
  serviceGroup: yup.string().required(),
  serviceSubGroup: yup.string().required(),
  itemInput: yup.string().required(),
  conductingDoctorInput: yup.string().required(),
  startDateInput: yup.date().required(),
  endDateInput: yup.date().required(),
  chargeTypeInput: yup.string().required(),
  quantityInput: yup.number().min(1).max(3).required(),
  remarksInput: yup.string().required(),
  urgentInput: yup.boolean().required(),
  priorAuthNumberInput: yup.number().required(),
  PriorAuthMode: yup.string().required(),
});

const AddItems = () => {
  const [recivedFormData, setRecivedFormData] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isValid },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const onFormSubmit = (formData: any) => {
    console.log(formData);
  };

  return (
    <Fragment>
      < Filter />
    </Fragment>
  );
};
export default AddItems;
