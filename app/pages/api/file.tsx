const formidable = require('formidable-serverless');
import fs from "fs";
import path from 'path'

export const config = {
    api: {
        bodyParser: false
    }
};

const post = async (req: any, res: any) => {
    const form = new formidable.IncomingForm({ multiples: true });
    form.parse(req, async function (err: any, fields: any, files: any) {
        console.log(`fileds:${fields}`);
        await saveFile(files.file, fields.folder);
        return res.status(201).send("");
    });
};

const saveFile = async (file: any, imgfolder: any) => {
    const data = fs.readFileSync(file.path);
    if (!fs.existsSync(`./public/${imgfolder}`)) {
        fs.mkdirSync(`./public/${imgfolder}`)
    };
    fs.writeFileSync(`./public/${imgfolder}/${file.name}`, data);
    await fs.unlinkSync(file.path);
    return;
};

export default (req: any, res: any) => {
    req.method === "POST"
        ? post(req, res)
        : req.method === "PUT"
            ? console.log("PUT")
            : req.method === "DELETE"
                ? console.log("DELETE")
                : req.method === "GET"
                    ? console.log("GET")
                    : res.status(404).send("");
};