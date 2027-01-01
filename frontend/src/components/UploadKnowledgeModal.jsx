
import { useState } from "react";

import {
    UploadCloud,
    FileText,
    FileSpreadsheet,
    X
} from "lucide-react";

import toast from "react-hot-toast";

import {
    uploadPDF,
    uploadCSV
} from "../api/knowledgeApi";


export default function UploadKnowledgeModal({

    chatbot,
    type,
    onClose,
    onSuccess

}) {

    const isPDF = type === "pdf";

    const [file, setFile] = useState(null);

    const [loading, setLoading] = useState(false);

    const [progress, setProgress] = useState(0);


    const validateFile = (selectedFile) => {

        if (!selectedFile) return;

        const extension = isPDF ? ".pdf" : ".csv";

        if (
            !selectedFile.name.toLowerCase()
                .endsWith(extension)
        ) {

            setFile(null);

            return toast.error(
                `Please select a ${extension} file`
            );

        }

        if (selectedFile.size > 5 * 1024 * 1024) {

            setFile(null);

            return toast.error(
                "File size must not exceed 5 MB"
            );

        }

        if (selectedFile.size === 0) {

            setFile(null);

            return toast.error("The file is empty");

        }

        setFile(selectedFile);

    };


    const handleUpload = async (e) => {

        e.preventDefault();

        if (loading) return;

        if (!file) {

            return toast.error("Please select a file");

        }

        setLoading(true);

        setProgress(0);

        try {

            const upload = isPDF
                ? uploadPDF
                : uploadCSV;

            await upload(

                chatbot._id,

                file,

                setProgress

            );

            toast.success(
                `${type.toUpperCase()} processed successfully`
            );

            onSuccess();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                error.message ||

                "File processing failed"

            );

        } finally {

            setLoading(false);

        }

    };


    const Icon = isPDF
        ? FileText
        : FileSpreadsheet;


    return (

        <div className="fixed inset-0 z-50
            bg-black/40 flex items-center
            justify-center p-4">

            <div role="dialog"
                aria-modal="true"
                aria-labelledby="upload-title"
                className="bg-white rounded-2xl
                    shadow-xl w-full max-w-lg
                    max-h-[90vh] overflow-y-auto p-6">

                <div className="flex items-center
                    justify-between mb-6">

                    <div className="flex items-center gap-3">

                        <div className="p-3 bg-indigo-50
                            rounded-xl text-indigo-600">

                            <Icon size={26} />

                        </div>

                        <div>

                            <h2 id="upload-title"
                                className="text-xl font-bold">

                                Upload {type.toUpperCase()}

                            </h2>

                            <p className="text-sm text-slate-500">

                                Chatbot: {chatbot.name}

                            </p>

                        </div>

                    </div>

                    <button
                        disabled={loading}
                        onClick={onClose}
                        aria-label="Close"
                    >

                        <X size={22} />

                    </button>

                </div>


                <form onSubmit={handleUpload}
                    className="space-y-5">

                    <label

                        onDragOver={e => e.preventDefault()}

                        onDrop={e => {

                            e.preventDefault();

                            if (!loading) {

                                validateFile(
                                    e.dataTransfer.files[0]
                                );

                            }

                        }}

                        className="block border-2
                            border-dashed border-slate-300
                            rounded-xl p-8 text-center
                            cursor-pointer hover:border-indigo-500"

                    >

                        <UploadCloud size={40}
                            className="mx-auto
                                text-indigo-600 mb-3" />

                        <p className="font-medium">

                            Click to upload or drag and drop

                        </p>

                        <p className="text-sm
                            text-slate-500 mt-2">

                            {type.toUpperCase()} files only.
                            Maximum 5 MB.

                        </p>

                        <input
                            type="file"
                            accept={isPDF ? ".pdf" : ".csv"}
                            disabled={loading}
                            onChange={e => {

                                validateFile(
                                    e.target.files[0]
                                );

                                e.target.value = "";

                            }}
                            className="sr-only"
                        />

                    </label>


                    {file && (

                        <div className="flex items-center
                            gap-3 bg-slate-50 rounded-lg p-4">

                            <Icon className="text-indigo-600" />

                            <div className="flex-1 min-w-0">

                                <p className="font-medium truncate">

                                    {file.name}

                                </p>

                                <p className="text-xs text-slate-500">

                                    {(file.size / 1024).toFixed(2)} KB

                                </p>

                            </div>

                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => setFile(null)}
                                aria-label="Remove file"
                            >

                                <X size={18} />

                            </button>

                        </div>

                    )}


                    {!isPDF && (

                        <div className="bg-blue-50
                            text-blue-700 p-4
                            rounded-lg text-sm">

                            <p className="font-semibold">

                                CSV Requirements

                            </p>

                            <p className="mt-2">

                                Include a name column.
                                Other columns can contain
                                price, brand, warranty
                                and product specifications.

                            </p>

                            <p className="mt-2">

                                Each product row becomes
                                a separate knowledge record.

                            </p>

                        </div>

                    )}


                    {isPDF && (

                        <p className="text-sm text-slate-500">

                            Use PDFs containing selectable text.
                            Scanned image-only PDFs are not
                            supported by the current parser.

                        </p>

                    )}


                    {loading && (

                        <div>

                            <div className="flex justify-between
                                text-sm mb-2">

                                <span>

                                    {progress === 100
                                        ? "Processing and generating embeddings..."
                                        : "Uploading file..."}

                                </span>

                                <span>{progress}%</span>

                            </div>

                            <div className="h-2 bg-slate-200
                                rounded-full overflow-hidden">

                                <div
                                    style={{ width: `${progress}%` }}
                                    className="h-full bg-indigo-600
                                        transition-all"
                                />

                            </div>

                            <p className="text-xs
                                text-slate-500 mt-2">

                                Please wait for the server response.

                            </p>

                        </div>

                    )}


                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            disabled={loading}
                            onClick={onClose}
                            className="px-5 py-2.5 border
                                border-slate-200 rounded-lg"
                        >

                            Cancel

                        </button>

                        <button
                            type="submit"
                            disabled={!file || loading}
                            className="px-5 py-2.5
                                bg-indigo-600 text-white
                                rounded-lg disabled:opacity-50"
                        >

                            {loading
                                ? "Please wait..."
                                : `Upload ${type.toUpperCase()}`}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}
