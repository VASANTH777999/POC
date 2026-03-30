import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
  Chip,
  Card,
  CardContent,
  Divider,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  OutlinedInput
} from '@mui/material';
import { SelectChangeEvent } from '@mui/material/Select';
import {
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
  Translate as TranslateIcon,
  Download as DownloadIcon,
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import axios from 'axios';

const EUROPEAN_LANGUAGES = [
  { code: 'bg', name: 'Bulgarian' },
  { code: 'hr', name: 'Croatian' },
  { code: 'cs', name: 'Czech' },
  { code: 'da', name: 'Danish' },
  { code: 'nl', name: 'Dutch' },
  { code: 'en', name: 'English' },
  { code: 'et', name: 'Estonian' },
  { code: 'fi', name: 'Finnish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'el', name: 'Greek' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'ga', name: 'Irish' },
  { code: 'it', name: 'Italian' },
  { code: 'lv', name: 'Latvian' },
  { code: 'lt', name: 'Lithuanian' },
  { code: 'mt', name: 'Maltese' },
  { code: 'pl', name: 'Polish' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ro', name: 'Romanian' },
  { code: 'sk', name: 'Slovak' },
  { code: 'sl', name: 'Slovenian' },
  { code: 'es', name: 'Spanish' },
  { code: 'sv', name: 'Swedish' }
];

interface QRDProduct {
  invented_name: string;
  strength: string;
  pharmaceutical_form: string;
  route_of_administration: string;
  immediate_packaging: string;
  content_concentration: string;
  pack_size: string;
}

interface QRDResponse {
  status: string;
  data: {
    ema_procedure_number: string;
    ma_eu_number: string;
    products: QRDProduct[];
  };
  metadata: {
    source_file: string;
    template_file: string;
    output_file: string;
    total_products: number;
    model_used: string;
  };
}

interface TranslatedFile {
  language: string;
  filename: string;
  download_url: string;
  error?: string;
}

interface TranslationResponse {
  status: string;
  data: TranslatedFile[];
  metadata: {
    source_file: string;
    total_languages: number;
    languages: string[];
  };
}

const QRDTranslator = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [pilFile, setPilFile] = useState<any>(null);
  const [generatedQRD, setGeneratedQRD] = useState<QRDResponse | null>(null);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const [success, setSuccess] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [downloadingFiles, setDownloadingFiles] = useState<string[]>([]);
  
  const steps = ['Upload PIL PDF', 'Generate QRD', 'Translate (Optional)'];

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  // Handle PIL file upload
  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPilFile(file);
      setError(null);
      setSuccess(null);
      setGeneratedQRD(null);
      setActiveStep(0);
    } else {
      setError('Please select a valid PDF file');
      setPilFile(null);
    }
  };

  // Remove selected file
  const handleRemoveFile = () => {
    setPilFile(null);
    setGeneratedQRD(null);
    setSelectedLanguages([]);
    setActiveStep(0);
    setError(null);
    setSuccess(null);
  };

  const handleLanguageChange = (event: SelectChangeEvent<string[]>) => {
    const {
      target: { value },
    } = event;
    setSelectedLanguages(
      typeof value === 'string' ? value.split(',') : value,
    );
  };

  // Extract filename from path (handles both Windows and Unix paths)
  const extractFilename = (filepath: string): string => {
    return filepath.split(/[\\/]/).pop() || filepath;
  };

  // Download file from server
  const downloadFileFromServer = async (filename: string, downloadAs?: string) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/download/${encodeURIComponent(filename)}`,
        {
          responseType: 'blob',
        }
      );

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadAs || extractFilename(filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Download error:', err);
      throw new Error(`Failed to download ${filename}`);
    }
  };

  // Generate QRD from PIL
  const handleGenerateQRD = async () => {
    if (!pilFile) {
      setError('Please upload a PIL PDF file first');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', pilFile);

    try {
      const response = await axios.post<QRDResponse>(
        `${API_BASE_URL}/generate_qrd`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent: any) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          },
        }
      );

      // Store the JSON response
      setGeneratedQRD(response.data);
      setSuccess('QRD generated successfully!');
      setActiveStep(1);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error generating QRD. Please try again.');
      console.error('QRD generation error:', err);
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  // Translate QRD document
  const handleTranslate = async () => {
    if (!generatedQRD || selectedLanguages.length === 0) {
      setError('Please generate QRD and select at least one language');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setUploadProgress(0);
    setDownloadingFiles([]);

    const qrdFilename = extractFilename(generatedQRD.metadata.output_file);

    try {
      // First, download the QRD file to get it as a blob
      const qrdResponse = await axios.get(
        `${API_BASE_URL}/download/${encodeURIComponent(qrdFilename)}`,
        { responseType: 'blob' }
      );

      const qrdBlob = new Blob([qrdResponse.data], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });

      // Now send it for translation with multiple languages
      const formData = new FormData();
      formData.append('file', qrdBlob, qrdFilename);
      formData.append('languages', JSON.stringify(selectedLanguages));

      const response = await axios.post<TranslationResponse>(
        `${API_BASE_URL}/translate`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent: any) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          },
        }
      );

      // Check if response has translated files
      if (response.data?.data && Array.isArray(response.data.data)) {
        const translatedFiles = response.data.data;
        setLoading(false); // Stop main loading spinner
        
        // Show info about downloading files
        setSuccess(`Preparing to download ${translatedFiles.length} translated files...`);

        // Download files sequentially
        const results = {
          successful: [] as string[],
          failed: [] as string[]
        };

        for (let i = 0; i < translatedFiles.length; i++) {
          const fileInfo = translatedFiles[i];
          
          if (fileInfo.filename && !fileInfo.error) {
            try {
              // Update downloading status
              setDownloadingFiles(prev => [...prev, fileInfo.language]);
              
              // Download the file
              await downloadFileFromServer(fileInfo.filename, fileInfo.filename);
              results.successful.push(fileInfo.language);
              
              // Update progress message
              setSuccess(
                `Downloaded ${results.successful.length} of ${translatedFiles.length} files... (${fileInfo.language} ✓)`
              );
              
              // Small delay between downloads to prevent browser blocking
              if (i < translatedFiles.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 800));
              }
            } catch (err) {
              console.error(`Failed to download ${fileInfo.language}:`, err);
              results.failed.push(fileInfo.language);
            }
          } else {
            results.failed.push(fileInfo.language);
          }
        }

        // Final success message
        setDownloadingFiles([]);
        setSuccess(
          `✅ Download complete! ${results.successful.length} file(s) downloaded successfully.` +
          (results.failed.length > 0 
            ? ` ${results.failed.length} file(s) failed: ${results.failed.join(', ')}`
            : ''
          )
        );
        setActiveStep(2);
      } else {
        setError('Invalid response format from server');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error translating document. Please try again.');
      console.error('Translation error:', err);
    } finally {
      setLoading(false);
      setUploadProgress(0);
      setDownloadingFiles([]);
    }
  };

  // Download generated QRD
  const handleDownloadQRD = () => {
    if (generatedQRD?.metadata?.output_file) {
      const filename = extractFilename(generatedQRD.metadata.output_file);
      downloadFileFromServer(filename, `QRD_${pilFile.name.replace('.pdf', '.docx')}`);
    }
  };

  // Reset the entire process
  const handleReset = () => {
    setPilFile(null);
    setGeneratedQRD(null);
    setSelectedLanguages([]);
    setActiveStep(0);
    setError(null);
    setSuccess(null);
    setLoading(false);
    setUploadProgress(0);
    setDownloadingFiles([]);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Paper elevation={3} sx={{ p: 3, mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Typography variant="h4" component="h1" color="white" fontWeight="bold" align="center">
          PIL to QRD Converter
        </Typography>
        <Typography variant="subtitle1" color="white" align="center" sx={{ mt: 1 }}>
          Generate and Translate QRD Documents with AI
        </Typography>
      </Paper>

      {/* Stepper */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Alerts */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      {/* Progress Bar */}
      {loading && uploadProgress > 0 && (
        <Box sx={{ mb: 3 }}>
          <LinearProgress variant="determinate" value={uploadProgress} />
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
            {uploadProgress}% Complete
          </Typography>
        </Box>
      )}

      {/* Download Progress Indicator */}
      {downloadingFiles.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Alert severity="info" icon={<DownloadIcon />}>
            Downloading files... Currently: {downloadingFiles[downloadingFiles.length - 1]}
          </Alert>
          <LinearProgress sx={{ mt: 1 }} />
        </Box>
      )}

      <Box sx={{ display: 'grid', gap: 3 }}>
        {/* Step 1: Upload PIL */}
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <DescriptionIcon color="primary" />
              Step 1: Upload PIL PDF
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {!pilFile ? (
              <Box
                sx={{
                  border: '2px dashed #ccc',
                  borderRadius: 2,
                  p: 4,
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'action.hover',
                  },
                }}
                onClick={() => document?.getElementById('pil-upload')?.click()}
              >
                <input
                  id="pil-upload"
                  type="file"
                  accept=".pdf"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <CloudUploadIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Upload PIL PDF Document
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Click to browse or drag and drop your PDF file here
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                <DescriptionIcon sx={{ fontSize: 40, color: 'success.dark' }} />
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body1" fontWeight="bold">
                    {pilFile.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(pilFile.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                </Box>
                <Tooltip title="Remove file">
                  <IconButton onClick={handleRemoveFile} color="error">
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Step 2: Generate QRD */}
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircleIcon color="primary" />
              Step 2: Generate QRD
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <DescriptionIcon />}
              onClick={handleGenerateQRD}
              disabled={!pilFile || loading}
              sx={{ mb: 2 }}
            >
              {loading ? 'Generating QRD...' : 'Generate QRD Document'}
            </Button>

            {generatedQRD && (
              <Box sx={{ mt: 2 }}>
                <Alert severity="success" icon={<CheckCircleIcon />}>
                  QRD document generated successfully!
                </Alert>

                {/* Display extracted data */}
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    Extracted Information:
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Chip label={`EMA: ${generatedQRD.data.ema_procedure_number || 'N/A'}`} size="small" sx={{ mr: 1, mb: 1 }} />
                    <Chip label={`MA: ${generatedQRD.data.ma_eu_number || 'N/A'}`} size="small" sx={{ mb: 1 }} />
                    <Chip label={`Products: ${generatedQRD.data.products.length}`} color="primary" size="small" sx={{ ml: 1, mb: 1 }} />
                  </Box>

                  {/* Products table */}
                  <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell><strong>Name</strong></TableCell>
                          <TableCell><strong>Strength</strong></TableCell>
                          <TableCell><strong>Form</strong></TableCell>
                          <TableCell><strong>Route</strong></TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {generatedQRD.data.products.map((product, idx) => (
                          <TableRow key={idx}>
                            <TableCell>{product.invented_name}</TableCell>
                            <TableCell>{product.strength}</TableCell>
                            <TableCell>{product.pharmaceutical_form}</TableCell>
                            <TableCell>{product.route_of_administration}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<DownloadIcon />}
                  onClick={handleDownloadQRD}
                  sx={{ mt: 2 }}
                >
                  Download QRD Document
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Step 3: Translate */}
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TranslateIcon color="primary" />
              Step 3: Translate to European Languages (Optional)
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel id="language-select-label">Select Languages</InputLabel>
              <Select
                labelId="language-select-label"
                multiple
                value={selectedLanguages}
                onChange={handleLanguageChange}
                input={<OutlinedInput label="Select Languages" />}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} size="small" />
                    ))}
                  </Box>
                )}
                disabled={!generatedQRD || loading || downloadingFiles.length > 0}
              >
                {EUROPEAN_LANGUAGES.map((lang) => (
                  <MenuItem key={lang.code} value={lang.name}>
                    {lang.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              color="secondary"
              size="large"
              fullWidth
              startIcon={loading || downloadingFiles.length > 0 ? <CircularProgress size={20} color="inherit" /> : <TranslateIcon />}
              onClick={handleTranslate}
              disabled={!generatedQRD || selectedLanguages.length === 0 || loading || downloadingFiles.length > 0}
              sx={{ mb: 2 }}
            >
              {loading || downloadingFiles.length > 0 ? 'Translating & Downloading...' : 'Translate & Download'}
            </Button>

            {selectedLanguages.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary" gutterBottom>
                  Selected Languages ({selectedLanguages.length}):
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                  {selectedLanguages.map((lang) => (
                    <Chip
                      key={lang}
                      label={lang}
                      color="secondary"
                      variant="outlined"
                      size="small"
                    />
                  ))}
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Reset Button */}
      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleReset}
          disabled={loading || downloadingFiles.length > 0}
        >
          Start Over
        </Button>
      </Box>

      {/* Info Section */}
      <Paper elevation={1} sx={{ p: 3, mt: 4, bgcolor: 'info.light' }}>
        <Typography variant="body2" color="text.secondary" align="center">
          <strong>How it works:</strong> Upload your PIL PDF → Generate QRD with AI → 
          Select multiple European languages → Translated documents will download automatically
        </Typography>
      </Paper>
    </Container>
  );
};

export default QRDTranslator;
