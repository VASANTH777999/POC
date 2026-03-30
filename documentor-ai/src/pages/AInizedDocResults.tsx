// @ts-nocheck
import React, { useEffect, useState, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import axios from "../utils/interceptor";

import UndoIcon from "@mui/icons-material/Undo";
import RedoIcon from "@mui/icons-material/Redo";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import PlayArrowOutlinedIcon from "@mui/icons-material/PlayArrowOutlined";

import "../styles/analysis-results.css";
import "../styles/preview-split.css";
import CustomCKEditor from "../components/CustomCKEditor";

const cleanHTML = (html) => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "table", "thead", "tbody", "tfoot", "tr", "th", "td", "p", "strong", "em", "u", "ol", "ul", "li", "br", "span", "div", "img", "sub", "sup", "h1", "h2", "h3", "h4", "h5", "h6"
    ],
    ALLOWED_ATTR: [
      "style", "align", "border", "cellpadding", "cellspacing", "colspan", "rowspan", "width", "height", "valign", "halign", "src", "alt", "class", "id"
    ],
    ADD_TAGS: ["sub", "sup"],
    ADD_ATTR: ["style", "id"],
  });
};

const inferCategory = (original, corrected, message) => {
  const o = (original || "").trim();
  const c = (corrected || "").trim();
  const msg = (message || "").toLowerCase();

  // 1. Explicit keyword check in message (covers explicit "Correct spacing in...")
  if (msg.match(/space|spacing|symbol|punctua/)) return 'Format';

  // 2. Logic Check: Spacing only
  // Remove all whitespace and compare
  if (o.replace(/\s+/g, '') === c.replace(/\s+/g, '')) {
    return 'Format'; // It's just a spacing change
  }

  // 3. Logic Check: Symbols
  // specific common replacements
  if ((o === '&' && c === 'and') || (o === 'and' && c === '&')) return 'Format';
  if ((o === '%' && c === 'percent') || (o === 'percent' && c === '%')) return 'Format';

  // 4. Logic Check: Punctuation
  // If the only difference is punctuation characters
  const stripPunct = (s) => s.replace(/[.,;:"'?!()\-[\]{}]/g, '');
  if (stripPunct(o) === stripPunct(c)) {
    return 'Format';
  }

  return null; // No override
};

const AInizedDocResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { suggestion, fileName, selectedSections: initialSections, originalHtml: passedOriginalHtml } = location.state || {};

  // Use a derived variable for the title to be explicit
  const displayTitle = (fileName && fileName.trim()) ? fileName.trim() : "Document Analysis";
  const [editorData, setEditorData] = useState("");
  const [allSuggestions, setAllSuggestions] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [acceptedIds, setAcceptedIds] = useState([]);
  const [rejectedIds, setRejectedIds] = useState([]);
  const [bulkHandledIds, setBulkHandledIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [dynamicSections, setDynamicSections] = useState([]);
  const [focusedSuggestionId, setFocusedSuggestionId] = useState(null);
  const [isSearchAccordionOpen, setIsSearchAccordionOpen] = useState(true);
  const [originalHtml, setOriginalHtml] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const editorRef = useRef(null);
  const suggestionCardsRef = useRef({});
  const editorDataRef = useRef("");
  const leftPanelRef = useRef(null);
  const rightPanelRef = useRef(null);

  // Initialize data
  useEffect(() => {
    if (suggestion) {
      const initialContent = suggestion.html_results || suggestion.corrected_version || "";
      const processedHtml = updateDynamicSections(initialContent);
      setEditorData(processedHtml);
      editorDataRef.current = processedHtml;
      // Store original HTML for preview comparison - use processedHtml to show mistake highlights on the left
      setOriginalHtml(processedHtml);

      let allIssues = [];
      if (Array.isArray(suggestion.issues)) {
        allIssues = suggestion.issues;
      } else if (suggestion.corrections?.corrections_by_paragraph) {
        // Flatten background-processed corrections with explicit IDs and categories from backend
        Object.entries(suggestion.corrections.corrections_by_paragraph).forEach(([pid, data]: [string, any]) => {
          data.corrections?.forEach((corr: any) => {
            allIssues.push({
              id: corr.id,
              original: corr.old,
              corrected: corr.new,
              message: `Change "${corr.old}" to "${corr.new}"`,
              type: corr.category.charAt(0).toUpperCase() + corr.category.slice(1)
            });
          });
        });
      }

      const issuesWithIds = allIssues.map((issue, index) => {
        let type = issue.type || 'Format';

        // Use smarter inference
        const inferred = inferCategory(issue.original, issue.corrected, issue.message);
        if (inferred) {
          type = inferred;
        } else {
          // Fallback for spelling
          const textToCheck = (issue.message || issue.issues?.[0] || "").toLowerCase();
          if (type === 'Format' && textToCheck.includes('spell')) {
            type = 'Spelling';
          }
        }

        return {
          ...issue,
          id: issue.id || `issue-${index}`,
          type: type
        };
      });

      setAllSuggestions(issuesWithIds);
    }
  }, [suggestion]);

  // Export Logic via Custom Event
  const handleExport = useCallback(async () => {
    try {
      const currentContent = editorDataRef.current;
      if (!currentContent) {
        console.warn("No content to export");
        window.dispatchEvent(new CustomEvent('DOC_EXPORT_COMPLETE'));
        return;
      }

      console.log("Exporting current content using surgical modification...");
      const response = await axios.post(
        `/download-custom-corrected-docx`,
        {
          processing_id: suggestion.processing_id,
          accepted_ids: acceptedIds
        },
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;

      // Use original filename with prefix, or fallback
      const originalBase = fileName || "document";
      const downloadName = `corrected_${originalBase.replace(/\.[^/.]+$/, "")}.docx`;

      link.setAttribute('download', downloadName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);

      console.log("Export success");
      window.dispatchEvent(new CustomEvent('DOC_EXPORT_COMPLETE'));
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export document. Check console for details.");
      window.dispatchEvent(new CustomEvent('DOC_EXPORT_COMPLETE'));
    }
  }, [acceptedIds, suggestion]);

  useEffect(() => {
    const onExportTrigger = () => handleExport();
    window.addEventListener('TRIGGER_DOC_EXPORT', onExportTrigger);
    return () => window.removeEventListener('TRIGGER_DOC_EXPORT', onExportTrigger);
  }, [handleExport]);

  // Listen for preview trigger from navbar
  useEffect(() => {
    const onPreviewTrigger = () => {
      console.log('TOGGLE_DOC_PREVIEW event received');
      setIsPreviewOpen(prev => !prev);
    };

    // Attach only to window to avoid double-toggle
    window.addEventListener('TOGGLE_DOC_PREVIEW', onPreviewTrigger);

    return () => {
      window.removeEventListener('TOGGLE_DOC_PREVIEW', onPreviewTrigger);
    };
  }, []); // Functional update doesn't need isPreviewOpen in deps

  // Extract headings for dynamic sections
  const updateDynamicSections = (html) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const headings = Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6"));

    const sections = headings.map((h, index) => {
      // Use existing ID if present, otherwise generate one
      const sectionId = h.id || `section-fallback-${index}`;
      if (!h.id) h.id = sectionId;
      return {
        id: sectionId,
        title: h.innerText.trim() || `Untitled Section ${index + 1}`,
        tag: h.tagName.toLowerCase()
      };
    });

    setDynamicSections(sections);
    return doc.body.innerHTML;
  };

  const handleEditorChange = (event, editor) => {
    const data = editor.getData();
    setEditorData(data);
    editorDataRef.current = data;
    updateDynamicSections(data);
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleHighlightFocus = (id) => {
    setFocusedSuggestionId(id);

    // Find the issue to determine which tab it belongs to
    // Use loose equality (==) because id from DOM is string, but issue.id might be number
    const issue = allSuggestions.find(i => i.id == id);
    if (issue) {
      const issueId = issue.id;
      if (acceptedIds.includes(issueId)) {
        if (activeTab !== "Accepted") setActiveTab("Accepted");
      } else if (rejectedIds.includes(issueId)) {
        if (activeTab !== "Rejected") setActiveTab("Rejected");
      } else {
        // For pending issues, check if it's in the current tab
        const currentTabIssues = categorizedSuggestions[activeTab] || [];
        const isInCurrentTab = currentTabIssues.some(i => i.id == id);

        if (!isInCurrentTab) {
          // Switch to "All" or the specific type tab
          const type = issue.type?.toLowerCase();
          if (type === 'grammar' || type === 'spelling') {
            setActiveTab("Grammar");
          } else if (type === 'format') {
            setActiveTab("Format");
          } else {
            setActiveTab("All");
          }
        }
      }
    }

    // Delay scroll to allow tab switching and rendering to complete
    setTimeout(() => {
      const card = suggestionCardsRef.current[id];
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 200);
  };

  const handleSuggestionClick = (id) => {
    setFocusedSuggestionId(id);
    if (editorRef.current) {
      editorRef.current.focusHighlight(id);
    }
  };

  const handleAccept = (issueId, original, corrected) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(editorData, 'text/html');
    let span = doc.querySelector(`span[data-id="${issueId}"]`);

    // Robust Fallback: Search by content if ID look up fails
    if (!span) {
      console.warn(`Span with data-id="${issueId}" not found. Trying text content fallback.`);
      const allSpans = Array.from(doc.querySelectorAll('span[class*="issue-highlight"]'));
      // Find span that exactly matches the original text or contains it meaningfully
      span = allSpans.find(s => s.textContent === original || s.textContent.trim() === original?.trim());
      if (span) span.setAttribute('data-id', issueId);
    }

    if (span) {
      // Update the span to show it's corrected and highlight it green
      span.innerHTML = corrected;
      span.className = 'correction-highlight';
      // KEEP data-id for highlighting
      // Remove issue-highlight classes
      span.classList.remove('issue-highlight', 'issue-highlight-grammar', 'issue-highlight-format', 'issue-highlight-spelling');

      const newData = doc.body.innerHTML;
      setEditorData(newData);
      editorDataRef.current = newData;

      if (editorRef.current?.editor) {
        editorRef.current.editor.setData(newData);
      }
    } else {
      console.error("Could not find span for issue:", issueId, original);
      // Last Resort: String replacement
      let targetOriginal = original;
      if (typeof original === 'string') {
        targetOriginal = original.replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      }

      let updatedData = editorData;
      if (targetOriginal && corrected) {
        updatedData = updatedData.replace(targetOriginal, corrected);
      }
      setEditorData(updatedData);
      editorDataRef.current = updatedData;

      if (editorRef.current?.editor) {
        editorRef.current.editor.setData(updatedData);
      }
    }

    setAcceptedIds(prev => [...prev, issueId]);
    if (focusedSuggestionId === issueId) setFocusedSuggestionId(null);
  };

  const handleIgnore = (issueId) => {
    setRejectedIds(prev => [...prev, issueId]);
    const issue = allSuggestions.find(i => i.id === issueId);
    const parser = new DOMParser();
    const doc = parser.parseFromString(editorData, 'text/html');
    let span = doc.querySelector(`span[data-id="${issueId}"]`);

    // Robust Fallback
    if (!span) {
      if (issue && issue.original) {
        const allSpans = Array.from(doc.querySelectorAll('span[class*="issue-highlight"]'));
        span = allSpans.find(s => s.textContent === issue.original || s.textContent.trim() === issue.original?.trim());
        if (span) span.setAttribute('data-id', issueId);
      }
    }

    if (span) {
      // Keep as a span but change type to ignored so it looks like plain text
      span.className = 'ignored-highlight';
      const newData = doc.body.innerHTML;
      setEditorData(newData);
      editorDataRef.current = newData;

      if (editorRef.current?.editor) {
        editorRef.current.editor.setData(newData);
      }
    }

    if (focusedSuggestionId === issueId) setFocusedSuggestionId(null);
  };

  const handleUndo = () => {
    if (editorRef.current) {
      editorRef.current.undo();
    }
  };

  const handleRedo = () => {
    if (editorRef.current) {
      editorRef.current.redo();
    }
  };

  const handleScroll = (sourceRef, targetRef) => {
    if (sourceRef.current && targetRef.current) {
      // Small threshold to prevent feedback loops/jitter
      if (Math.abs(targetRef.current.scrollTop - sourceRef.current.scrollTop) > 1) {
        targetRef.current.scrollTop = sourceRef.current.scrollTop;
      }
    }
  };

  const handleAcceptAll = () => {
    const pending = allSuggestions.filter(i => !acceptedIds.includes(i.id) && !rejectedIds.includes(i.id));
    if (pending.length === 0) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(editorData, 'text/html');

    // Process all suggestions
    pending.forEach(issue => {
      const span = doc.querySelector(`span[data-id="${issue.id}"]`);
      if (span) {
        span.innerHTML = issue.corrected;
        span.className = 'correction-highlight';
        // KEEP data-id
      }
    });

    let newData = doc.body.innerHTML;

    // Second pass: catch-all string replacement
    pending.forEach(issue => {
      const spanTest = doc.querySelector(`span[data-id="${issue.id}"]`);
      if (!spanTest && issue.original && issue.corrected) {
        let targetOriginal = issue.original;
        if (typeof issue.original === 'string') {
          targetOriginal = issue.original.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        }

        if (targetOriginal) {
          newData = newData.replace(targetOriginal, issue.corrected);
        }
      }
    });

    setEditorData(newData);
    editorDataRef.current = newData;
    if (editorRef.current?.editor) {
      editorRef.current.editor.setData(newData);
    }
    const newlyAcceptedIds = pending.map(issue => issue.id);
    setAcceptedIds(prev => [...prev, ...newlyAcceptedIds]);
    setBulkHandledIds(prev => [...prev, ...newlyAcceptedIds]);
    setFocusedSuggestionId(null);
  };

  const handleRejectAll = () => {
    const pending = allSuggestions.filter(i => !acceptedIds.includes(i.id) && !rejectedIds.includes(i.id));
    if (pending.length === 0) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(editorData, 'text/html');

    pending.forEach(issue => {
      const span = doc.querySelector(`span[data-id="${issue.id}"]`);
      if (span) {
        span.className = 'ignored-highlight';
      }
    });

    const newData = doc.body.innerHTML;
    setEditorData(newData);
    editorDataRef.current = newData;
    if (editorRef.current?.editor) {
      editorRef.current.editor.setData(newData);
    }

    const newlyRejectedIds = pending.map(i => i.id);
    setRejectedIds(prev => [...prev, ...newlyRejectedIds]);
    setBulkHandledIds(prev => [...prev, ...newlyRejectedIds]);
    setFocusedSuggestionId(null);
  };

  // Group issues by type
  const categorizedSuggestions = {
    All: allSuggestions.filter(i => !acceptedIds.includes(i.id) && !rejectedIds.includes(i.id) || bulkHandledIds.includes(i.id)),
    Grammar: allSuggestions.filter(i => {
      const t = i.type?.toLowerCase();
      const isPendingOrBulk = !acceptedIds.includes(i.id) && !rejectedIds.includes(i.id) || bulkHandledIds.includes(i.id);
      return isPendingOrBulk && (t === 'grammar' || t === 'spelling');
    }),
    Format: allSuggestions.filter(i => {
      const isPendingOrBulk = !acceptedIds.includes(i.id) && !rejectedIds.includes(i.id) || bulkHandledIds.includes(i.id);
      return isPendingOrBulk && (i.type?.toLowerCase() === 'format');
    }),
    Accepted: allSuggestions.filter(i => acceptedIds.includes(i.id)),
    Rejected: allSuggestions.filter(i => rejectedIds.includes(i.id)),
  };

  const currentIssues = categorizedSuggestions[activeTab] || [];

  // Pending issues are those not accepted and not rejected
  const pendingSuggestions = allSuggestions.filter(i => !acceptedIds.includes(i.id) && !rejectedIds.includes(i.id));

  return (
    <div className="analysis-results-page">
      {/* HEADER */}
      <div className="analysis-results-container-fluid">
        {/* LEFT SIDEBAR - Hidden in preview mode */}
        {!isPreviewOpen && (
          <aside className="results-sidebar">
            <div className="sidebar-section" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', borderTop: '1px solid #f8fafc', paddingTop: '24px' }}>
              <div className="sidebar-item-header">
                <span style={{ color: '#1e293b' }}>Sections</span>
              </div>
              <div className="sections-list" style={{ overflowY: 'auto' }}>
                {dynamicSections.length > 0 ? (
                  dynamicSections.map((section, idx) => (
                    <div
                      key={idx}
                      className="section-item"
                      onClick={() => scrollToSection(section.id)}
                      style={{ paddingLeft: section.tag === 'h1' ? '12px' : section.tag === 'h2' ? '24px' : '36px' }}
                    >
                      <span>{section.title}</span>
                    </div>
                  ))
                ) : (
                  <div className="section-item disabled">
                    <span>No sections found</span>
                  </div>
                )}
              </div>
            </div>

            <div className="sidebar-footer">
              <div className="issue-summary">
                <ErrorOutlineIcon style={{ color: '#ef4444', fontSize: '20px' }} />
                <span>Total issues in the document (<b>{pendingSuggestions.length}</b>)</span>
              </div>
            </div>
          </aside>
        )}

        {/* MAIN EDITOR AREA */}
        <main className={`results-middle-panel ${isPreviewOpen ? 'full-width' : ''}`}>
          {!isPreviewOpen && (
            <div className="header-center">
              <div className="doc-title-container">
                <span className="doc-title">{displayTitle}</span>
              </div>
              <div className="header-controls">
                <button className="control-btn" onClick={handleUndo}><UndoIcon style={{ fontSize: '20px' }} /> Undo</button>
                <button className="control-btn" onClick={handleRedo}><RedoIcon style={{ fontSize: '20px' }} /> Redo</button>
              </div>
            </div>
          )}
          <div className={`editor-dashboard-wrapper ${isPreviewOpen ? 'preview-mode' : ''}`}>
            {isPreviewOpen ? (
              <div className="preview-split-container">
                <div className="preview-split-panel preview-split-left">
                  <div className="preview-split-header">
                    <h3>Original Document</h3>
                  </div>
                  <div
                    className="preview-split-body"
                    ref={leftPanelRef}
                    onScroll={() => handleScroll(leftPanelRef, rightPanelRef)}
                    dangerouslySetInnerHTML={{ __html: originalHtml || '<p>Loading original content...</p>' }}
                  />
                </div>
                <div className="preview-split-divider"></div>
                <div className="preview-split-panel preview-split-right">
                  <div className="preview-split-header">
                    <h3>Edited Document</h3>
                  </div>
                  <div
                    className="preview-split-body"
                    ref={rightPanelRef}
                    onScroll={() => handleScroll(rightPanelRef, leftPanelRef)}
                    dangerouslySetInnerHTML={{ __html: editorData || '<p>No edited content available.</p>' }}
                  />
                </div>
              </div>
            ) : (
              <CustomCKEditor
                ref={editorRef}
                data={editorData}
                highlights={pendingSuggestions}
                onHighlightFocus={handleHighlightFocus}
                onChange={handleEditorChange}
              />
            )}
          </div>
        </main>

        {/* RIGHT SUGGESTIONS PANEL - Hidden in preview mode */}
        {!isPreviewOpen && (
          <aside className="results-right-panel">
            <div className="suggestions-header">
              <h3>AI Suggestions</h3>
              <div className="suggestions-actions">
                <button
                  className="btn-accept-all"
                  onClick={handleAcceptAll}
                  disabled={pendingSuggestions.length === 0}
                >
                  Accept All
                </button>
                <button
                  className="btn-reject-all"
                  onClick={handleRejectAll}
                  disabled={pendingSuggestions.length === 0}
                >
                  Reject All
                </button>
              </div>
            </div>
            <div className="suggestions-tabs">
              {[
                { id: 'All', label: 'All', dotClass: 'dot-all' },
                { id: 'Grammar', label: 'Grammar', dotClass: 'dot-grammar' },
                { id: 'Format', label: 'Format', dotClass: 'dot-format' },
                { id: 'Accepted', label: 'Accepted', dotClass: 'dot-accepted' },
                { id: 'Rejected', label: 'Rejected', dotClass: 'dot-rejected' }
              ].map(tab => (
                <div
                  key={tab.id}
                  className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <div className="tab-count-wrapper">
                    <span className="tab-count">{categorizedSuggestions[tab.id].length}</span>
                  </div>
                  <div className="tab-label-wrapper">
                    <span className={`type-dot ${tab.dotClass}`}></span>
                    <span className="tab-label">{tab.label}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="suggestions-list">
              {currentIssues.length > 0 ? (
                currentIssues.map((issue, index) => (
                  <div
                    key={issue.id}
                    ref={el => suggestionCardsRef.current[issue.id] = el}
                    className={`suggestion-card card-${issue.type?.toLowerCase() || 'format'} ${focusedSuggestionId === issue.id ? 'focused' : ''} ${(acceptedIds.includes(issue.id) || rejectedIds.includes(issue.id)) ? 'read-only' : ''}`}
                    onClick={() => handleSuggestionClick(issue.id)}
                  >
                    <div className="suggestion-type">
                      <span className={`type-dot dot-${issue.type?.toLowerCase() || 'format'}`}></span>
                      {issue.type || 'Format'}
                    </div>
                    <div className="suggestion-description">
                      {issue.message || issue.description || (issue.issues && issue.issues[0]) || 'Potential improvement found'}
                    </div>

                    {!(acceptedIds.includes(issue.id) || rejectedIds.includes(issue.id)) && (
                      <div className="suggestion-actions">
                        <button
                          className="btn-accept"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAccept(issue.id, issue.original, issue.corrected);
                          }}
                        >
                          Accept
                        </button>
                        <button
                          className="btn-ignore"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleIgnore(issue.id);
                          }}
                        >
                          Ignore
                        </button>
                      </div>
                    )}

                    {acceptedIds.includes(issue.id) && (
                      <div className="suggestion-status accepted">
                        <CheckCircleOutlineIcon style={{ fontSize: '18px' }} /> Accepted
                      </div>
                    )}
                    {rejectedIds.includes(issue.id) && (
                      <div className="suggestion-status rejected">
                        <ErrorOutlineIcon style={{ fontSize: '18px' }} /> Ignored
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="empty-suggestions">
                  <CheckCircleOutlineIcon className="empty-icon" style={{ fontSize: '48px', color: '#10b981' }} />
                  <p>No issues detected.</p>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default AInizedDocResults;
