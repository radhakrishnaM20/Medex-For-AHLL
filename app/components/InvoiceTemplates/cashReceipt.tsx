import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAppSelector } from "../../redux/hooks";
import { useRouter } from "next/router";
import conetnt from '../../services/creditNote.service';

const demos = {
  CashReceipt:
    '<iframe width="100%" height="750px"  src="http://localhost:3000/cashReceipt.html"></iframe>',

};

//codesandbox.io/s/react-iframe-demo-g3vst codePen =
function Iframe(props: any) {
  return (
    <div
      dangerouslySetInnerHTML={{ __html: props.iframe ? props.iframe : "" }}
    />
  );
}

export default function CashReceipt() {
  // const [data, setData] = useState();

  // const router = useRouter();
  // const creditId = router.query.creditNoteId;
  // console.log(creditId, `invoiceId`)
  // const loggedInUser: any = useAppSelector(
  //   (state: any) => state.loggedInUserInfo
  // );



  // const invoiceDate = async () => {
  //   let facilityId = `medex_facility%7Cb1963db5-d48a-4206-9b0c-3b584198edc2`
  //   //  let data = {gedInUser?.facilities?.[0]?.facilityId, invoiceId
  //   const res = await conetnt.getCreditNoteByCrditNoteId(facilityId, creditId)
  //   console.log(res?.data?.CreditNote, `rssss`)
  //   localStorage.setItem("invoiceNote", JSON.stringify(res?.data?.CreditNote))
  //   setData(res?.data?.invoice)
  // }
  // useEffect(() => {
  //   invoiceDate()
  // }, [creditId])
  const downloadHandler = async () => {
    let url = "http://localhost:3000/" + "cashReceipt" + "?invoiceId=" 
    // const pdfres = await conetnt.pdfReport(url)
    // console.log(pdfres, `pdfres`)
    //alert(url)
  }


  return (


    <div className="App">
      <Iframe iframe={demos["CashReceipt"]} />
      <button onClick={downloadHandler}>download</button>

    </div>
  );
}