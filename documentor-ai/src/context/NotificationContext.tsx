// DocumentProgressContext.tsx
import React, { createContext, useContext, ReactNode } from "react";
import { useDocumentProgressTracker as useTracker } from "../hooks/useWebsocket";

interface Notification {
  id: number;
  message: string;
  read: boolean;
}

interface DocumentProgressContextType {
  uploadDocument: (file: any, setLoading: any) => Promise<void>;
  documentId: string | null;
  notifications: Notification[];
  markAllAsRead: () => void;
  setDocumentModal: (value: any) => void;
  documentModal: boolean;
  processDocData: any;
  documentMessage: string;
  documentProgress: number;
}

const DocumentProgressContext = createContext<
  DocumentProgressContextType | undefined
>(undefined);

export const useDocumentProgress = () => {
  const context = useContext(DocumentProgressContext);
  if (!context)
    throw new Error(
      "useDocumentProgress must be used within a DocumentProgressProvider"
    );
  return context;
};

export const DocumentProgressProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const {
    uploadDocument,
    documentId,
    notifications,
    markAllAsRead,
    documentMessage,
    documentModal,
    processDocData,
    setDocumentModal,
    documentProgress,
  } = useTracker();

  return (
    <DocumentProgressContext.Provider
      value={{
        uploadDocument,
        documentId,
        notifications,
        markAllAsRead,
        documentMessage,
        documentModal,
        processDocData,
        setDocumentModal,
        documentProgress,
      }}
    >
      {children}
    </DocumentProgressContext.Provider>
  );
};
