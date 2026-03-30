import axios from "../utils/interceptor";
import React, { useRef, useState, ChangeEvent, useEffect } from "react";
import "../styles/documentor-ai.css";
import {
  analyzeDocument,
  processEditor,
  translate,
  upload,
} from "../utils/urls";
import CustomCKEditor from "../components/CustomCKEditor";
import { useNavigate } from "react-router-dom";
import mammoth from "mammoth";
import PDFViewerModal from "../components/pdfViwer";
import * as pdfjsLib from "pdfjs-dist";
import LoadingSpinner from "../components/LoadingSpinner/LoadingSpinner";
import { BsLightbulb, BsCheckAll, BsXCircle } from "react-icons/bs";
import LanguageSearch from "../components/LanguageSearch";
import { useDocumentProgress } from "../context/NotificationContext";
import DocumentDialog from "../components/DocumentDailog";
import { HiOutlineCloudUpload } from "react-icons/hi";
import logo_img from "../assets/logo.svg";

// Initialize PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.54/build/pdf.worker.min.mjs`;

// ✅ Define types at top level
interface Section {
  id: number;
  title: string;
  content: string;
  level: string;
}

const DocumentorAI = () => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [htmlData, setHtmlData] = useState("");
  const [pdfData, setPdfData] = useState<ArrayBuffer | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [loading, setLoading] = useState(false);
  const [documentMetadata, setDocumentMetadata] = useState({
    headers: {},
    footers: {},
  });
  // Section state
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedSectionIds, setSelectedSectionIds] = useState<number[]>([]);
  const [uploadedDoc, setUploadedDoc] = useState<any>(null);
  const [language, setLanguage] = useState("");
  const {
    uploadDocument,
    documentMessage,
    documentModal,
    setDocumentModal,
    processDocData,
    documentProgress,
  } = useDocumentProgress();

  // Cleanup URL on unmount
  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  // Trigger file input
  const triggerFileInput = () => {
    inputRef.current?.click();
  };

  // Extract sections from backend for DOCX files
  const extractSectionsFromBackend = async (file: File): Promise<Section[]> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axios.post(`/split-docx`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setDocumentMetadata({
      headers: response.data.headers || {},
      footers: response.data.footers || {},
    });

    return response.data.sections.map((sec: any, index: number) => ({
      id: index + 1,
      title: sec.heading,
      content: sec.content,

      level: sec.heading.match(/^\s*(\d+(?:\.\d+)+)/)?.[1] || "0.0",
    }));
  };

  const editorConfiguration = {
    htmlSupport: {
      allow: [
        {
          name: "img",
          attributes: {
            src: /.*/, // ✅ Allow any src (including data:image)
            alt: true,
            title: true,
            style: true,
          },
          classes: true,
        },
      ],
    },
  };

  // Handle file upload
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset previous state
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);
    setPdfData(null);
    setIsPdfModalOpen(false);
    setHtmlData("");
    setSections([]);
    setSelectedSectionIds([]);

    const SUPPORTED_EXTS = [".docx", ".doc", ".pdf", ".txt", ".rtf", ".html", ".htm", ".md", ".odt", ".pptx", ".xlsx"];
    const ext = file.name.toLowerCase().match(/\.[^.]+$/)?.[0] || "";
    if (!SUPPORTED_EXTS.includes(ext)) {
      alert(`Unsupported file type: ${ext}\nSupported formats: ${SUPPORTED_EXTS.join(", ")}`);
      return;
    }

    // Just store the file, don't process yet
    setUploadedDoc(file);
    if (event.target) event.target.value = "";
  };

  // ✅ Select All Sections
  const handleSelectAll = () => {
    setSelectedSectionIds(sections.map((s) => s.id));
  };

  // ✅ Deselect All Sections
  const handleDeselectAll = () => {
    setSelectedSectionIds([]);
  };

  // Send selected sections to backend
  const fetchSuggestion = async () => {
    setLoading(true);
    try {
      let selectedContents: string[] = [];

      if (sections.length > 0 && selectedSectionIds.length > 0) {
        const selectedSections = sections.filter((s) =>
          selectedSectionIds.includes(s.id)
        );
        selectedContents = selectedSections.map((s) => s.content);
      } else if (htmlData.trim() !== "") {
        selectedContents = [htmlData];
      } else {
        alert("Please upload a document or enter content to analyze.");
        setLoading(false);
        return;
      }

      const response = await axios.post(
        processEditor,
        { pages: selectedContents },
        { headers: { "Content-Type": "application/json" } }
      );

      navigate("/results", {
        state: {
          suggestion: response.data,
          fileName: uploadedDoc?.name,
          selectedSections:
            sections.length > 0 && selectedSectionIds.length > 0
              ? sections
                .filter((s) => selectedSectionIds.includes(s.id))
                .map((s) => s.title)
              : ["Custom Input"],
          headers: documentMetadata.headers,
          footers: documentMetadata.footers,
          originalHtml: htmlData, // Pass the original HTML for preview comparison
        },
      });
    } catch (err) {
      console.error("Analysis failed:", err);
      alert("Failed to analyze content.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Automatic Navigation when processing completes
  useEffect(() => {
    if (documentMessage === "Document processing completed." && processDocData?.results) {
      setLoading(false); // Stop the "Analyzing..." spinner ONLY when data is ready
      navigate("/results", {
        state: {
          suggestion: processDocData.results,
          fileName: uploadedDoc?.name,
          selectedSections:
            sections.length > 0 && selectedSectionIds.length > 0
              ? sections
                .filter((s) => selectedSectionIds.includes(s.id))
                .map((s) => s.title)
              : ["Custom Input"],
          headers: documentMetadata.headers,
          footers: documentMetadata.footers,
          originalHtml: htmlData, // Pass the original HTML for preview comparison
        },
      });
      setDocumentModal(false);
    } else if (documentMessage.includes("failed") || documentMessage.includes("error")) {
      setLoading(false); // Stop spinner on error
    }
  }, [documentMessage, processDocData, navigate, sections, selectedSectionIds, documentMetadata, uploadedDoc]);

  const analyzeWithAI = async () => {
    if (!uploadedDoc) return;
    setLoading(true);

    try {
      // 1. First perform the "Preview" processing (Split/Sections)
      // This logic was moved from handleFileChange
      const formData = new FormData();
      formData.append("file", uploadedDoc);
      try {
        // Universal endpoint handles all formats (docx, pdf, txt, rtf, html, md, odt, pptx, xlsx)
        const response = await axios.post(`/split-document`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const { html, sections: docSections } = response.data;
        setHtmlData(html || "");
        if (docSections?.length > 0) {
          const sectionsWithIds = docSections.map(
            (s: any, index: number) => ({
              id: index + 1,
              title: s.heading || s.title || `Section ${index + 1}`,
              content: s.content || "",
              level: s.level || "1.0",
            })
          );
          setSections(sectionsWithIds);
          setSelectedSectionIds(sectionsWithIds.map((s: Section) => s.id));
        } else {
          setSections([
            {
              id: 1,
              title: "Full Document",
              content: html || "",
              level: "1.0",
            },
          ]);
          setSelectedSectionIds([1]);
        }
      } catch (error) {
        console.error("Document preview failed:", error);
        alert("Failed to load document preview. Continuing with AI upload.");
      }

      // 2. Then proceed with AI Upload
      uploadDocument(uploadedDoc, (val: boolean) => {
        if (val === false) {
          // Error handled via callback if needed, but we rely on useEffect
        } else {
          setLoading(true);
        }
      });
    } catch (error) {
      console.error("Analysis preparation failed:", error);
      alert("Failed to prepare document for analysis.");
      setLoading(false);
    }
  };

  return (
    <>
      {/* Loading Overlays */}
      {loadingDoc && (
        <div className="loading-overlay">
          <LoadingSpinner content="Loading Your Document.." progress={documentProgress} />
        </div>
      )}
      {loading && (
        <div className="loading-overlay">
          <LoadingSpinner content="Analyzing..." progress={documentProgress} />
        </div>
      )}

      {/* Main Layout */}
      <div className="documentor-container">
        {/* Left: Illustration */}
        <div className="left-illustration">
          <img src="/logo_ai.png" alt="Illustration" />
        </div>

        {/* Right: Interaction Card */}
        <div className="right-section">
          <div className="right-card">
            {/* Header / Logo */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
              <img src="/logo.png" alt="Logo" style={{ height: "40px", width: "auto" }} />
            </div>

            <h1 className="card-title">Document<br />Corrector</h1>

            {/* Template Selection */}
            <div className="form-group">
              <label className="form-label">Choose Template : (Optional)</label>
              <select className="template-dropdown" defaultValue="Template">
                <option disabled>StandardTemplate</option>
                <option>Template 1</option>
                <option>Template 2</option>
                <option>Template 3</option>
              </select>
            </div>

            {/* Upload Area */}
            <div className="form-group" style={{ flexGrow: 1 }}>
              <label className="form-label">Upload Documents:</label>
              <div
                className="upload-drop-area"
                onClick={triggerFileInput}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    const event = { target: { files: [file] } } as any;
                    handleFileChange(event);
                  }
                }}
              >
                {React.createElement(HiOutlineCloudUpload as any, { className: "upload-icon", size: 40 })}
                <span className="upload-text">
                  {uploadedDoc ? uploadedDoc.name : "Drag and drop"}
                </span>
                {!uploadedDoc && (
                  <span style={{ fontSize: "11px", color: "#888", marginTop: "4px", display: "block" }}>
                    DOCX · DOC · PDF · TXT · RTF · HTML · MD · ODT · PPTX · XLSX
                  </span>
                )}
              </div>
              <input
                type="file"
                accept=".docx,.doc,.pdf,.txt,.rtf,.html,.htm,.md,.odt,.pptx,.xlsx"
                ref={inputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
            </div>

            {/* Primary Action */}
            <button
              onClick={analyzeWithAI}
              className="run-ai-btn"
              disabled={!uploadedDoc || loading}
              type="button"
            >
              Run AI Check
            </button>
          </div>
        </div>
      </div>

      {/* Optional: Error reporting via dialog, but skip successful completion dialog */}
      {documentModal && documentMessage !== "Document processing completed." && (
        <DocumentDialog
          open={documentModal}
          onClose={() => setDocumentModal(false)}
          message={documentMessage}
        />
      )}
    </>
  );
};

export default DocumentorAI;
