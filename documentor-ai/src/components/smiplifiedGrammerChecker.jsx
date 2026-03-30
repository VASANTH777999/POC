import axios from "../utils/interceptor";
import React, { useState, useRef } from "react";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import htmlDocx from "html-docx-js/dist/html-docx";
import { saveAs } from "file-saver";
import mammoth from "mammoth";

import Loader from "../components/Loader";
// import AInizedDocResults from "./AInizedDocResults";
import { processEditor } from "../utils/urls";

const SimplifiedComponnet = () => {
  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);

  const [htmlData, setHtmlData] = useState("");
  const [plainText, setPlainText] = useState("");

  const handleExport = (htmlData) => {
    const content = `
      <html>
        <head><meta charset="utf-8"></head>
        <body>${htmlData}</body>
      </html>
    `;
    const blob = htmlDocx.asBlob(content);
    const name = Math.floor(Math.random() * 10e10);
    saveAs(blob, name + ".docx");
  };

  const fetchSuggestion = async () => {
    const pages = splitHtmlByBlocks(htmlData, 2000);

    try {
      setLoading(true);
      const response = await axios.post(
        processEditor,
        { pages: pages },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const data = response.data;
      setSuggestion(data || "No suggestion found.");
      if (data?.corrected_version) {
        handleExport(data.corrected_version.replaceAll("\n", ""));
      }
    } catch (err) {
      setSuggestion("Failed to fetch suggestions.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file && file.name.endsWith(".docx")) {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const result = await mammoth.convertToHtml({
            arrayBuffer: e.target.result,
          });
          setHtmlData(result.value);
          setSuggestion(""); // reset suggestion when new file loaded
        } catch (err) {
          console.error("DOCX Conversion Error:", err);
        }
      };

      reader.readAsArrayBuffer(file);
    } else {
      alert("Please upload a valid .docx file.");
    }
  };

  const triggerFileInput = () => {
    inputRef.current.click();
  };

  const splitHtmlByBlocks = (html, maxCharsPerPage = 2000) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    const blockTags = [
      "P",
      "DIV",
      "H1",
      "H2",
      "H3",
      "H4",
      "H5",
      "H6",
      "TABLE",
      "UL",
      "OL",
      "PRE",
      "BLOCKQUOTE",
      "IMG",
    ];

    const blocks = Array.from(doc.body.querySelectorAll(blockTags.join(",")));

    doc.body.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== "") {
        blocks.push(node);
      }
    });

    const pages = [];
    let currentPageBlocks = [];
    let currentLength = 0;

    blocks.forEach((block) => {
      const blockHtml = block.outerHTML || block.textContent;
      if (
        currentLength + blockHtml.length > maxCharsPerPage &&
        currentPageBlocks.length > 0
      ) {
        pages.push(
          currentPageBlocks.map((b) => b.outerHTML || b.textContent).join("")
        );
        currentPageBlocks = [block];
        currentLength = blockHtml.length;
      } else {
        currentPageBlocks.push(block);
        currentLength += blockHtml.length;
      }
    });

    if (currentPageBlocks.length > 0) {
      pages.push(
        currentPageBlocks.map((b) => b.outerHTML || b.textContent).join("")
      );
    }

    return pages;
  };

  return (
    <>
      <style>
        {`
          .documentor-container {
            display: flex;
            flex-direction: column;
            height: 100vh;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f5f7fa;
            color: #333;
          }
          header.documentor-header {
            background: #0052cc;
            color: white;
            padding: 1rem 2rem;
            font-size: 1.5rem;
            font-weight: 700;
            box-shadow: 0 2px 4px rgb(0 0 0 / 0.1);
          }
          .main-area {
            flex-grow: 1;
            display: flex;
            overflow: hidden;
          }
          .sidebar {
            background: #fff;
            width: 180px;
            border-right: 1px solid #ddd;
            display: flex;
            flex-direction: column;
            padding: 1rem;
            gap: 1.25rem;
          }
          .sidebar button {
            padding: 0.75rem 1rem;
            background: #0069ff;
            border: none;
            border-radius: 6px;
            color: white;
            font-size: 1rem;
            cursor: pointer;
            transition: background-color 0.3s ease;
          }
          .sidebar button:hover {
            background: #004bb5;
          }
          .content-area {
            flex-grow: 1;
            display: flex;
            flex-direction: column;
            padding: 1rem 2rem;
            overflow-y: auto;
            background: white;
          }
          .editor-wrapper {
            flex-grow: 1;
            margin-bottom: 1rem;
            border: 1px solid #ccc;
            border-radius: 8px;
            overflow: hidden;
          }
          .ai-button-container {
            display: flex;
            justify-content: center;
            margin-bottom: 1rem;
          }
          .ai-button {
            padding: 0.75rem 2rem;
            background: #28a745;
            color: white;
            font-weight: 600;
            font-size: 1.05rem;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            transition: background-color 0.3s ease;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }
          .ai-button:hover {
            background: #1e7e34;
          }
          .suggestion-container {
            background: #f0f4f8;
            border-radius: 8px;
            padding: 1rem 1.5rem;
            box-shadow: inset 0 0 8px #ddd;
            white-space: pre-wrap;
            min-height: 120px;
            font-size: 1rem;
            color: #333;
          }
          .loading-spinner {
            margin-left: 1rem;
          }
        `}
      </style>

      <div className="documentor-container">
        <header className="documentor-header">Documentor AI</header>

        <div className="main-area">
          <div className="sidebar">
            <button onClick={triggerFileInput}>Import as DOCX</button>
            <button onClick={() => handleExport(htmlData)}>Export as DOCX</button>
            <input
              type="file"
              accept=".docx"
              ref={inputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
          </div>

          <div className="content-area">
            <div className="editor-wrapper">
              <CKEditor
                editor={ClassicEditor }
                data={htmlData}
                onChange={(event, editor) => {
                  const data = editor.getData();
                  setHtmlData(data);
                  setSuggestion(""); // clear suggestion when user edits

                  const tempDiv = document.createElement("div");
                  tempDiv.innerHTML = data;
                  const text = tempDiv.textContent || tempDiv.innerText || "";
                  setPlainText(text);
                }}
              />
            </div>

            <div className="ai-button-container">
              <button onClick={fetchSuggestion} className="ai-button" disabled={loading}>
                AI - nize document
                {loading && <Loader />}
              </button>
            </div>

            {/* {suggestion && (
              <div className="suggestion-container">
                <AInizedDocResults suggestion={suggestion} />
              </div>
            )} */}
          </div>
        </div>
      </div>
    </>
  );
};

export default SimplifiedComponnet;