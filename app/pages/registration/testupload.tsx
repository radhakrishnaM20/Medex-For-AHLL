import { useState } from "react";
import Csvreader from "csv-reader";

function CsvReader(e: any) {
  const [csvFile, setCsvFile] = useState();
  const [csvArray, setCsvArray] = useState([]);

  const processCSV = (str: any, delim = ",") => {
    const headers = str.slice(0, str.indexOf("\n")).split(delim);
    const rows = str.slice(str.indexOf("\n") + 1).split("\n");

    const newArray = rows.map((row: any) => {
      const values = row.split(delim);
      const eachObject = headers.reduce((obj: any, header: any, i: any) => {
        obj[header] = values[i];
        return obj;
      }, {});
      return eachObject;
    });

    setCsvArray(newArray);
  };

  const submit = (e: any) => {
    alert("ok");
    const file = e.traget.file;
    alert(file);
    //const [file] = e.target.file;
    const reader = new FileReader();

    reader.onload = function (e: any) {
      const text = e.target.result;
      console.log(text);
      processCSV(text);
    };

    //reader.readAsText(file);
  };

  return (
    <form id="csv-form">
      <input type="file" accept=".csv" id="csvFile" onChange={submit}></input>
      {csvArray.length > 0 ? (
        <>
          <table>
            <thead>
              <th>Name</th>
              <th>Age</th>
              <th>Rank</th>
            </thead>
            <tbody>
              {csvArray.map((item, i) => (
                <tr key={i}>
                  <td>{item[0]}</td>
                  <td>{item[1]}</td>
                  <td>{item[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
    </form>
  );
}
export default CsvReader;
