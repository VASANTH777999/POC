// @ts-nocheck
import React from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { upload } from '../utils/urls';

export default class ImagePlugin {
    constructor(loader) {
        this.loader = loader;
    }

    upload() {
        return this.loader.file.then(file => {
            const data = new FormData();
            data.append('image', file);

            return fetch(upload, {
                method: 'POST',
                body: data,
            })
            .then(res => res.json())
            .then(res => {
                // The server should respond with JSON containing the URL:
                // { "url": "https://your-server.com/uploads/image.png" }
                return { default: `http://localhost:8000/${res.url}` };
            });
        });
    }

    abort() {
        // Abort upload if needed
    }
}



// export default function App() {
//     return (
//         <CKEditor
//             editor={ClassicEditor}
//             config={{
//                 extraPlugins: [uploadPlugin],
//                 toolbar: ['heading', '|', 'bold', 'italic', 'link', 'uploadImage', 'undo', 'redo'],
//             }}
//             data="<p>Insert images using the toolbar!</p>"
//         />
//     );
// }
