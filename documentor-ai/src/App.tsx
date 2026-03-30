import React from "react";
import AppRoute from "./AppRoutes/router";
import { DocumentProgressProvider } from "./context/NotificationContext";

const App = () => {
  return (
    <DocumentProgressProvider>
      <AppRoute />
    </DocumentProgressProvider>
  );
};

export default App;
