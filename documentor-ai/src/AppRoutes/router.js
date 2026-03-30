import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import DocumentorAI from "../pages/DocumentorAI";
import AInizedDocResults from "../pages/AInizedDocResults";
import NavBar from "../components/Navbar/Navbar";
import QRDTanslator from "../pages/QRDTranslator";

export default function AppRoute() {
  return (
    <Router>
      <NavBar />
      <Routes>
        <Route path="/" element={<DocumentorAI />} />
        <Route path="/translate" element={<QRDTanslator />} />
        <Route path="/results" element={<AInizedDocResults />} />
      </Routes>
    </Router>
  );
}
