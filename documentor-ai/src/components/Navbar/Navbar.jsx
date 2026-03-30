import React, { useState } from "react";
import { Layout } from "antd";
import logo from "../../assets/logo.svg";
import { useLocation } from "react-router-dom";
import { CircularProgress, Button } from "@mui/material";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import PlayArrowOutlinedIcon from "@mui/icons-material/PlayArrowOutlined";

const { Header } = Layout;

const NavBar = () => {
  const location = useLocation();
  const isRoot = location?.pathname === "/";

  const [isDownloadLoading, setDownloadLoading] = useState(false);

  React.useEffect(() => {
    const onExportComplete = () => setDownloadLoading(false);
    window.addEventListener("DOC_EXPORT_COMPLETE", onExportComplete);
    return () => window.removeEventListener("DOC_EXPORT_COMPLETE", onExportComplete);
  }, []);

  const handleDownloadFullDocx = () => {
    setDownloadLoading(true);
    window.dispatchEvent(new CustomEvent("TRIGGER_DOC_EXPORT"));
    setTimeout(() => setDownloadLoading(false), 5000);
  };

  return (
    <Layout>
      <Header
        style={{
          backgroundColor: "#1967d2",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            color: "white",
            fontSize: "18px",
            fontWeight: "bold",
            marginRight: "20px",
          }}
        >
          <img
            src={logo}
            width={70}
            height={70}
            alt="Logo"
            style={{ margin: "0px", display: "inline" }}
          />
          DOCUMENTOR AI
        </div>

        {!isRoot && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              columnGap: "30px",
            }}
          >
            <Button
              startIcon={<PlayArrowOutlinedIcon />}
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("TOGGLE_DOC_PREVIEW", {
                    bubbles: true,
                    detail: { timestamp: Date.now() },
                  })
                );
              }}
              style={{
                fontSize: "16px",
                padding: "6px 12px",
                color: "#FFFFFF",
                fontWeight: "bold",
                textTransform: "none",
                borderRadius: "6px",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.18)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
              title="Preview changes"
            >
              Preview changes
            </Button>

            <Button
              startIcon={
                isDownloadLoading ? (
                  <CircularProgress size={14} style={{ color: "white" }} />
                ) : (
                  <DownloadOutlinedIcon />
                )
              }
              onClick={handleDownloadFullDocx}
              style={{
                fontSize: "16px",
                padding: "6px 12px",
                color: "#FFFFFF",
                fontWeight: "bold",
                textTransform: "none",
                borderRadius: "6px",
              }}
              size="small"
              title="Export"
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.18)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
            >
              Export
            </Button>
          </div>
        )}
      </Header>
    </Layout>
  );
};

export default NavBar;
