import NextCors from 'nextjs-cors';

async function handler(req :any, res : any) {
   // Run the cors middleware
   // nextjs-cors uses the cors package, so we invite you to check the documentation https://github.com/expressjs/cors
   await NextCors(req, res, {
      // Options
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
      origin: '*',
      optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
   });
if(req.method==='GET'){
// Rest of the API logic
res.json({ message: ' get method Hello NextJs Cors!' });
}
if(req.method==='POST'){
// Rest of the API logic
res.json({ message: ' post method Hello NextJs Cors!' });
}
   
}
 
export default handler