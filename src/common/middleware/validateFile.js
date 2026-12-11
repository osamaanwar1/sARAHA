import fs from "fs/promises";
import path from "path";
import { fileTypeFromFile } from "file-type";
import * as exception from "../utils/exception.js";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

async function removeAll(files) {
    await Promise.all(files.map((f) => fs.unlink(f.path).catch(() => {})));
}

export async function validateFile(req, res, next) {
    const files = req.file
        ? [req.file]
        : Array.isArray(req.files)
            ? req.files
            : Object.values(req.files ?? {}).flat();

    try {
        if (!files.length) {
             exception.BadRequestException("No file uploaded");
        }

        const checked = [];

        for (const file of files) {
            const type = await fileTypeFromFile(file.path);

            if (!type || !ALLOWED.includes(type.mime)) {
                exception.BadRequestException("Invalid file type");
            }

            checked.push({ file, ext: type.ext });
        }

        for (const { file, ext } of checked) {
            const newName = file.filename + "." + ext;
            const newPath = path.join(file.destination, newName);

            await fs.rename(file.path, newPath);

            file.filename = newName;
            req.file=file
            file.path = newPath;
        }

        next();
    } catch (err) {
        await removeAll(files);
        next(err);
    }
}