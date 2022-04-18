import type { NextPage } from 'next'
import React from "react";
import { useForm } from "react-hook-form";
import Head from 'next/head'
import Image from 'next/image'
import styles from '../styles/Home.module.css'

const Test: NextPage = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const onSubmit = (data:any) => console.log(data, errors ,"the Err");
  return (
    // /* "handleSubmit" will validate your inputs before invoking "onSubmit" */
    // <form onSubmit={handleSubmit(onSubmit)}>
    //   {/* register your input into the hook by invoking the "register" function */}
    //   <input defaultValue="test" {...register("example")} />
      
    //   {/* include validation with required or other standard HTML validation rules */}
    //   <input {...register("exampleRequired", { required: true })} />
    //   {/* errors will return when field validation fails  */}
    //   {errors.exampleRequired && <span>This field is required</span>}
      
    //   <input type="submit" />
    // </form>

    <h2>Test</h2>
  );
}



export default Test
//ui Gopi
