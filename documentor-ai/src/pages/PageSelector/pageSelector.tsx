import "./index.css";
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  SelectAll as SelectAllIcon,
  Clear as ClearIcon,
  Description as DocumentIcon,
} from "@mui/icons-material";

interface Page {
  id: number;
  content: string;
}

interface PageSelectorProps {
  pages: Page[];
  selectedPageIds: number[];
  onSelectPage: (pageId: number) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

const PageSelector: React.FC<PageSelectorProps> = ({
  pages,
  selectedPageIds,
  onSelectPage,
  onSelectAll,
  onDeselectAll,
}) => {
  const allSelected =
    pages.length > 0 && selectedPageIds.length === pages.length;
  const someSelected = selectedPageIds.length > 0 && !allSelected;

  return (
    <Card 
      sx={{ 
        maxWidth: 400, 
        maxHeight: '88vh', 
        margin: "0 auto 16px",
        display: "flex",
        flexDirection: "column"
      }}
      variant="outlined"
    >
      <CardHeader
        title={
          <Typography component="div">
            Select Pages to AI-nize
          </Typography>
        }
        action={
          <Box sx={{ display: "flex", gap: 1, mr: 1 }}>
            <Tooltip title="Select All">
              <IconButton
                onClick={onSelectAll}
                disabled={allSelected}
                size="small"
                color="primary"
              >
                <SelectAllIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Deselect All">
              <IconButton
                onClick={onDeselectAll}
                disabled={selectedPageIds.length === 0}
                size="small"
                color="secondary"
              >
                <ClearIcon />
              </IconButton>
            </Tooltip>
          </Box>
        }
        sx={{ 
          bgcolor: "background.default",
          pb: 1 
        }}
      />

      <CardContent 
        sx={{ 
          flexGrow: 1, 
          overflow: "auto",
          p: 2,
          "&:last-child": { pb: 2 }
        }}
      >
        {pages.length > 0 ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: 2,
            }}
          >
            {pages.map((page) => (
              <Card
                key={page.id}
                variant="outlined"
                sx={{
                  p: 1.5,
                  minHeight: 120,
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.2s",
                  borderColor: selectedPageIds.includes(page.id)
                    ? "primary.main"
                    : "divider",
                  
                  "&:hover": {
                    boxShadow: 2,
                    borderColor: "primary.main",
                  },
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedPageIds.includes(page.id)}
                      onChange={() => onSelectPage(page.id)}
                      size="small"
                    />
                  }
                  label={
                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                      <Typography 
                        variant="subtitle2" 
                        color="primary"
                        sx={{ fontWeight: 600 }}
                      >
                        Page {page.id}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          mt: 1,
                          color: "text.secondary",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                        }}
                      >
                        {page.content.replace(/<[^>]*>/g, "").substring(0, 100)}...
                      </Typography>
                    </Box>
                  }
                  sx={{ 
                    margin: 0,
                    flexGrow: 1,
                    alignItems: "flex-start"
                  }}
                />
              </Card>
            ))}
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              color: "text.disabled",
              py: 4,
            }}
          >
            <DocumentIcon sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
            <Typography variant="body2">
              No pages available. Import a document first.
            </Typography>
          </Box>
        )}
      </CardContent>

      <CardActions 
        sx={{ 
          bgcolor: "background.default",
          borderTop: 1,
          borderColor: "divider",
          p: 2
        }}
      >
        <Box sx={{ 
          display: "flex", 
          justifyContent: "space-between", 
          width: "100%",
          alignItems: "center"
        }}>
          <Typography variant="caption" color="text.secondary">
            {selectedPageIds.length} of {pages.length} pages selected
          </Typography>
          <Box>
            {allSelected && (
              <Chip 
                label="All Selected" 
                size="small" 
                color="success" 
                variant="outlined" 
              />
            )}
            
          </Box>
        </Box>
      </CardActions>
    </Card>
  );
};

export default PageSelector;