import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, DollarSign, TrendingUp, ShoppingCart } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import api from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/analytics/kpi');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-white text-center mt-20">Loading Dashboard...</div>;
  }

  if (!data || !data.kpis) {
    return <div className="text-gray-400 text-center mt-20">No data available. Please upload a dataset.</div>;
  }

  const kpis = [
    { title: 'Total Customers', value: data.kpis.total_customers, icon: Users, color: 'text-blue-400' },
    { title: 'Avg Spending Score', value: data.kpis.avg_spending_score, icon: TrendingUp, color: 'text-green-400' },
    { title: 'Avg Annual Income', value: `$${data.kpis.avg_annual_income.toLocaleString()}`, icon: DollarSign, color: 'text-purple-400' },
    { title: 'Customer Segments', value: data.kpis.segment_count, icon: ShoppingCart, color: 'text-accent' },
  ];

  const doughnutData = {
    labels: Object.keys(data.segments),
    datasets: [
      {
        data: Object.values(data.segments),
        backgroundColor: [
          '#06B6D4', '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'
        ],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    plugins: {
      legend: { position: 'right', labels: { color: '#E2E8F0' } }
    },
    cutout: '70%',
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Executive Dashboard</h1>
        <p className="text-gray-400 mt-1">Overview of your customer intelligence</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-panel p-6 rounded-xl"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-400">{kpi.title}</p>
                <h3 className="text-2xl font-bold text-white mt-2">{kpi.value}</h3>
              </div>
              <div className={`p-3 rounded-lg bg-white/5 ${kpi.color}`}>
                <kpi.icon size={24} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="glass-panel p-6 rounded-xl">
          <h3 className="text-lg font-medium text-white mb-6">Segment Distribution</h3>
          <div className="h-[300px] flex items-center justify-center">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl flex flex-col items-center justify-center text-center">
          <h3 className="text-lg font-medium text-white mb-4">Detailed Insights Engine</h3>
          <p className="text-gray-400 max-w-md">
            Go to the Segmentation Studio to run ML models, view 2D PCA cluster scatter plots, and explore deep customer insights.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
