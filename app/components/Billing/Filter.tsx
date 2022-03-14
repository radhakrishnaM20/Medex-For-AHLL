import { Fragment, useState } from "react";

const data: any = [
    {
        "name": "bullet"
    },
    {
        "name": "rocket"
    },
    {
        "name": "war"
    },
    {
        "name": "bomb"
    },
    {
        "name": "dead"
    },

]
const filter = () => {

    const [dname, setname] = useState();



    function fill() {
        console.log(dname);
    }

    return <Fragment>
        <div>
            <form>
            <input type="text" onChange={(e:any)=>setname(e.target.value)} />
            </form>
            <button onClick={fill}>Click</button>
            <ul key={data.name}>
                {data.map((res: any) => (
                    <li>{res.name}</li>
                ))}
            </ul>
        </div>
    </Fragment>


}
export default filter;