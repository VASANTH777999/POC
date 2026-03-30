import React, { useEffect, useState, useMemo } from "react";
import {
  Dialog,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  DialogContent,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";

interface PDFViewerModalProps {
  open: boolean;
  pdfData: ArrayBuffer | null;
  selectedPages: number[];
  onClose: () => void;
  onSelectionChange: (pages: number[]) => void;
  onSave: () => void;
}

const PDFViewerModal: React.FC<PDFViewerModalProps> = ({
  open,
  pdfData,
  selectedPages,
  onClose,
  onSelectionChange,
  onSave,
}) => {
  const [totalPages, setTotalPages] = useState<number>(0);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    if (pdfData) {
      const blob = new Blob([pdfData], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);

      return () => URL.revokeObjectURL(url);
    }
  }, [pdfData]);

  useEffect(() => {
    const loadPDF = async () => {
      if (!pdfData) return;
      try {
        const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise;
        setTotalPages(pdf.numPages);
      } catch (error) {
        console.error("Failed to load PDF:", error);
      }
    };
    loadPDF();
  }, [pdfData]);

  const handleTogglePage = (pageNum: number) => {
    const newSelection = selectedPages.includes(pageNum)
      ? selectedPages.filter((p) => p !== pageNum)
      : [...selectedPages, pageNum].sort((a, b) => a - b);
    onSelectionChange(newSelection);
  };

  const handleSelectAll = () => {
    const all = Array.from({ length: totalPages }, (_, i) => i + 1);
    onSelectionChange(all);
  };

  const handleDeselectAll = () => {
    onSelectionChange([]);
  };

  if (!pdfData || !pdfUrl) return null;

  return (
    <Dialog fullScreen open={open} onClose={onClose}>
      <AppBar sx={{ position: "relative", bgcolor: "#1976d2" }}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={onClose} aria-label="close">
            <CloseIcon />
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h6">
            Select Pages for Analysis
          </Typography>
          <Button color="inherit" onClick={handleDeselectAll} sx={{ mr: 1 }}>
            Deselect All
          </Button>
          <Button color="inherit" onClick={handleSelectAll} sx={{ mr: 2 }}>
            Select All
          </Button>
          <Button color="inherit" onClick={onSave} disabled={selectedPages.length === 0}>
            Proceed 
          </Button>
        </Toolbar>
      </AppBar>

      <DialogContent sx={{ display: "flex", p: 2, gap: 2, bgcolor: "#f5f5f5" }}>
        <Box
          sx={{
            width: 200,
            overflowY: "auto",
            borderRight: "1px solid #ddd",
            pr: 2,
            bgcolor: "white",
            borderRadius: 1,
          }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "bold" }}>
            Pages
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <Card
                key={pageNum}
                variant="outlined"
                sx={{
                  borderColor: selectedPages.includes(pageNum) ? "#1976d2" : "default",
                  bgcolor: selectedPages.includes(pageNum) ? "#e3f2fd" : "white",
                  cursor: "pointer",
                }}
                onClick={() => handleTogglePage(pageNum)}
              >
                <CardContent sx={{ p: 1, "&:last-child": { pb: 1 } }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedPages.includes(pageNum)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => handleTogglePage(pageNum)}
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontSize: "0.8rem" }}>
                        Page {pageNum}
                      </Typography>
                    }
                  />
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <iframe
            src={pdfUrl}
            title="PDF Preview"
            style={{
              width: "100%",
              height: "calc(100vh - 120px)",
              border: "1px solid #ddd",
              borderRadius: "8px",
            }}
            key={pdfUrl}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default PDFViewerModal;