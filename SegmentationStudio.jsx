import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Settings2 } from 'lucide-react';
import { Chart as ChartJS, Tooltip, Legend, CategoryScale, LinearScale, PointElement } from 'chart.js';
import { Scatter } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(Tooltip, Legend, CategoryScale, LinearScale, PointElement);

const SegmentationStudio = () => {
  const [algorithm, setAlgorithm] = useState('kmeans');
  const [clusters, setClusters] = useState(4);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [scatterData, setScatterData] = useState(null);

  const fetchCustomerData = async () => {
    try {
      const res = await api.get('/analytics/data');
      setData(res.data);
      
      if (res.data && res.data.length > 0 && res.data[0].pca_x !== null) {
        formatScatterData(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCustomerData();
  }, []);

  const formatScatterData = (customers) => {
    // Group by segment
    const segments = {};
    customers.forEach(c => {
      const seg = c.segment || 'Unsegmented';
      if (!segments[seg]) segments[seg] = [];
      segments[seg].push({ x: c.pca_x, y: c.pca_y, customer: c });
    });

    const colors = ['#06B6D4', '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'];
    
    const datasets = Object.keys(segments).map((seg, idx) => ({
      label: seg,
      data: segments[seg],
      backgroundColor: colors[idx % colors.length],
      pointRadius: 6,
      pointHoverRadius: 8,
    }));

    setScatterData({ datasets });
  };

  const handleRunSegmentation = async () => {
    setLoading(true);
    try {
      await api.post('/segmentation/run', { algorithm, n_clusters: clusters });
      await fetchCustomerData();
    } catch (err) {
      alert(err.response?.data?.error || 'Segmentation failed');
    } finally {
      setLoading(false);
    }
  };

  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#E2E8F0' } },
      tooltip: {
        callbacks: {
          label: (context) => {
            const cust = context.raw.customer;
            return `${cust.name} | Income: $${cust.annual_income} | Spend: ${cust.spending_score}`;
          }
        }
      }
    },
    scales: {
      x: { 
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#94A3B8' },
        title: { display: true, text: 'PCA Dimension 1', color: '#94A3B8' }
      },
      y: { 
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#94A3B8' },
        title: { display: true, text: 'PCA Dimension 2', color: '#94A3B8' }
      }
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col space-y-6">
      <div className="mb-2">
        <h1 className="text-3xl font-bold text-white">Segmentation Studio</h1>
        <p className="text-gray-400 mt-1">Configure and run machine learning models</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
        {/* Controls */}
        <div className="glass-panel p-6 rounded-xl flex flex-col h-full">
          <div className="flex items-center space-x-2 mb-6">
            <Settings2 className="text-accent" />
            <h3 className="text-lg font-medium text-white">Model Parameters</h3>
          </div>

          <div className="space-y-6 flex-1">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Algorithm</label>
              <select 
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value)}
                className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="kmeans">K-Means Clustering</option>
                <option value="dbscan">DBSCAN</option>
                <option value="hierarchical">Hierarchical Clustering</option>
              </select>
            </div>

            {algorithm !== 'dbscan' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Number of Clusters: {clusters}
                </label>
                <input 
                  type="range" 
                  min="2" max="10" 
                  value={clusters}
                  onChange={(e) => setClusters(parseInt(e.target.value))}
                  className="w-full accent-accent"
                />
              </div>
            )}
          </div>

          <button 
            onClick={handleRunSegmentation}
            disabled={loading}
            className="w-full mt-6 bg-accent hover:bg-accent/90 text-white font-medium py-3 rounded-lg flex items-center justify-center space-x-2 transition-all"
          >
            <Play size={18} />
            <span>{loading ? 'Running Model...' : 'Run Segmentation'}</span>
          </button>
        </div>

        {/* Visualization */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-xl flex flex-col min-h-[500px]">
          <h3 className="text-lg font-medium text-white mb-6">Cluster Visualization (2D PCA)</h3>
          <div className="flex-1 w-full relative">
            {scatterData ? (
              <Scatter data={scatterData} options={scatterOptions} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-500 border-2 border-dashed border-white/10 rounded-xl">
                Run segmentation to view 2D PCA clusters
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SegmentationStudio;
