import multer, {diskStorage} from "multer";
export function multerUpload(){
    return multer({
        storage:diskStorage(
            {
                destination:'uploads',
                filename:function (req, file, callback){
                    callback(null, file.originalname);
                }
            }
        )

    })
}
const upload = multerUpload()
export function uploadFile(fileName){
    return upload.single(fileName)
}
export function  uploadFiles(fileName,max=5){
   return   upload.array(fileName,max)
}