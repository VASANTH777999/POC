import { useState, useEffect, useRef, useCallback } from "react";
import axios, { wsHost } from "../utils/interceptor";
import { upload } from "../utils/urls";

export const useDocumentProgressTracker = () => {
  const [documentModal, setDocumentModal] = useState(false);
  const [documentId, setDocumentId] = useState(null);
  const [notifications, setNotifications] = useState<any>([]);
  const [processDocData, setProcessDocData] = useState<any>(null);
  const [documentProgress, setDocumentProgress] = useState<number>(0);
  const [documentMessage, setDocumentMessage] = useState<string>("");
  const wsRef = useRef<any>(null);

  // Upload document and set documentId from response
  const uploadDocument = useCallback(async (file: any, setLoading: any) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      // ✅ Reset state for new upload
      setDocumentId(null);
      setProcessDocData(null);
      setDocumentProgress(0);
      setDocumentMessage("Uploading...");
      setDocumentModal(false);

      const response = await axios.post(upload, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const data = response.data;
      if (data.processing_id) {
        setDocumentId(data.processing_id);
        setDocumentMessage("Document uploaded successfully. Analyzing...");
        // setDocumentModal(true); // Don't show modal yet, keep spinner
      } else {
        throw new Error("No documentId in response");
      }
      // setLoading(false); // Do not stop loading here, wait for websocket
    } catch (error) {
      setLoading(false);
      setDocumentMessage("Upload failed. Please try again.");
      console.error("Upload failed:", error);
    }
  }, []);

  // Open WebSocket when documentId is set
  useEffect(() => {
    if (!documentId) return;

    const wsUrl = `${wsHost}/ws/${documentId}`;
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log("WebSocket connected:", wsUrl);
    };

    wsRef.current.onmessage = (event: any) => {
      console.log({ event });
      try {
        const data = JSON.parse(event.data);
        if (data.processing_id === documentId) {
          if (data.status === "completed") {
            setProcessDocData(data);
            setDocumentProgress(100);
            setDocumentMessage("Document processing completed.");
            setDocumentModal(true);
          } else if (data.status === "failed") {
            setDocumentMessage(`Processing failed: ${data.message || "Unknown error"}`);
            setDocumentModal(true);
          } else if (data.type === "progress_update" || data.status === "processing") {
            if (data.progress !== undefined) {
              setDocumentProgress(data.progress);
            }
            setDocumentMessage(data.message || "Processing...");
          }
        } else if (data.type === "error") {
          setDocumentMessage(`Error: ${data.message}`);
          setDocumentModal(true);
        }
      } catch (e) {
        console.error("Failed to parse WebSocket message:", e);
      }
    };

    wsRef.current.onerror = (error: any) => {
      console.error("WebSocket error:", error);
    };

    wsRef.current.onclose = () => {
      console.log("WebSocket disconnected");
    };

    return () => {
      wsRef.current.close();
    };
  }, [documentId]);

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((prev: any) =>
      prev.map((n: any) => ({ ...n, read: true }))
    );
  };

  return {
    setDocumentModal,
    uploadDocument,
    markAllAsRead,
    documentId,
    notifications,
    documentModal,
    processDocData,
    documentMessage,
    documentProgress,
  };
};
