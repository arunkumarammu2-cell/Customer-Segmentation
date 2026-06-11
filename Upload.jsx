import { useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../services/api';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    setLoading(true);
    setError('');
    
    try {
      const res = await api.post('/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data.summary);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Data Pipeline</h1>
        <p className="text-gray-400 mt-1">Upload and validate your customer dataset</p>
      </div>

      <div className="max-w-3xl glass-panel p-8 rounded-2xl">
        <div 
          className="border-2 border-dashed border-white/20 rounded-xl p-10 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors cursor-pointer"
          onClick={() => document.getElementById('fileUpload').click()}
        >
          <input 
            id="fileUpload" 
            type="file" 
            className="hidden" 
            accept=".csv,.xlsx" 
            onChange={handleFileChange} 
          />
          <UploadCloud size={48} className="text-accent mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">
            {file ? file.name : 'Click to upload CSV or Excel file'}
          </h3>
          <p className="text-sm text-gray-400">
            Ensure your dataset contains Customer_ID, Annual_Income, and Spending_Score
          </p>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            {loading ? 'Processing...' : 'Upload & Validate Data'}
          </button>
        </div>

        {error && (
          <div className="mt-6 bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg flex items-center space-x-3">
            <AlertTriangle size={20} />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-success/10 border border-success/30 rounded-xl p-6"
          >
            <div className="flex items-center space-x-3 text-success mb-4">
              <CheckCircle size={24} />
              <h3 className="text-lg font-semibold">Validation Successful</h3>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-background/50 p-4 rounded-lg">
                <p className="text-sm text-gray-400">Total Records</p>
                <p className="text-xl text-white font-bold">{result.total_records}</p>
              </div>
              <div className="bg-background/50 p-4 rounded-lg">
                <p className="text-sm text-gray-400">Duplicates</p>
                <p className="text-xl text-white font-bold">{result.duplicates_found}</p>
              </div>
              <div className="bg-background/50 p-4 rounded-lg">
                <p className="text-sm text-gray-400">Missing Values</p>
                <p className="text-xl text-white font-bold">{result.missing_values}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default Upload;
