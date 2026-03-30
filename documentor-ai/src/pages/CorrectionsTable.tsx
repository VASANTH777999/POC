import React from "react";
import "./corrections-tables.css";

export const CorrectionsTable = ({ correctionsData }: any) => {
  const {
    total_paragraphs,
    corrected_paragraphs,
    total_corrections,
    corrections_by_paragraph,
  } = correctionsData;

  return (
    <div className="corrections-container">
      {/* Summary Section */}
      <div className="corrections-summary">
        <h3>Corrections Summary</h3>
        <div className="summary-stats mt-3">
          <span style={{ marginRight: 10 }}>
            <strong>Total Paragraphs:</strong> {total_paragraphs}
          </span>
          <span style={{ marginRight: 10 }}>
            <strong>Corrected Paragraphs:</strong> {corrected_paragraphs}
          </span>
          <span style={{ marginRight: 10 }}>
            <strong>Total Corrections:</strong> {total_corrections}
          </span>
        </div>
      </div>

      {/* Detailed Corrections Table */}
      <div className="corrections-table-container mt-3">
        <h4>Detailed Corrections</h4>
        <table className="corrections-table">
          <thead>
            <tr>
              <th>Paragraph ID</th>
              <th>Original Text</th>
              <th>Old Text</th>
              <th>New Text</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(corrections_by_paragraph).map(
              ([paragraphId, data]: any) =>
                data.corrections.map((correction: any, index: any) => (
                  <tr key={`${paragraphId}-${index}`}>
                    {index === 0 && (
                      <>
                        <td
                          rowSpan={data.corrections.length}
                          className="paragraph-id"
                        >
                          {paragraphId}
                        </td>
                        <td
                          rowSpan={data.corrections.length}
                          className="original-text"
                        >
                          {data.original_text}
                        </td>
                      </>
                    )}
                    <td className="old-text">{correction.old}</td>
                    <td className="new-text">{correction.new}</td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
