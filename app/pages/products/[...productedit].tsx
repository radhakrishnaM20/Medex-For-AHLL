import type { NextPage } from 'next';
import React from 'react';
import axios from 'axios';
import ProductsEdit from '../../components/products/productedit'
import ProductView from '../../components/products/productview'
//export { ProductEdit };

const ProductEdit: NextPage = ({ objresponse, id }: any) => {
  return (
    <>
      {
        id.length === 2 ? <>
          <ProductsEdit response={objresponse} id={id} />
        </> : (
          <>
            <ProductView response={objresponse} id={id} />
          </>)

      }
    </>
  )
}

export default ProductEdit;
export async function getServerSideProps({ params }: any) {
  console.log(params.productedit[1]);
  let resdata: any = [];
  try {
    const response1 = await axios.get(`${process.env.APIBase_URL}api/products/productwise?productId=${params.productedit[params.productedit.length - 1]}`) //${process.env.APIBase_URL}products/getProducts/${Id}
      .then((response1: any) => {
        // console.log(response1.data)
        resdata = JSON.parse(JSON.stringify(response1.data));
      })
      .catch((err: any) => {
        alert(err);
        console.log(err);
      });
  } catch (error) {
    console.log(error);
    return { error };
  };

  return {
    props: {
      id: params.productedit,
      objresponse: resdata,
    },
  }
}
