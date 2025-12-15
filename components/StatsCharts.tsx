import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { LanguageStats } from '../types';
import { COLORS } from '../constants';

interface StatsChartsProps {
  languages: LanguageStats;
}

const StatsCharts: React.FC<StatsChartsProps> = ({ languages }) => {
  const data = Object.entries(languages)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8); // Top 8 languages

  const totalBytes = data.reduce((acc, curr) => acc + curr.value, 0);

  const formattedData = data.map(item => ({
    ...item,
    percentage: ((item.value / totalBytes) * 100).toFixed(1)
  }));

  if (formattedData.length === 0) {
      return <div className="text-text-muted text-sm text-center py-10">No language data available</div>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
      {/* Donut Chart */}
      <div className="bg-surface p-4 rounded-xl border border-border flex flex-col items-center justify-center min-h-[300px] shadow-sm">
        <h3 className="text-sm font-semibold text-text-muted mb-4 w-full text-left">Language Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={formattedData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {formattedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgb(var(--c-surface))" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip 
                contentStyle={{ backgroundColor: 'rgb(var(--c-surface))', borderColor: 'rgb(var(--c-border))', borderRadius: '8px', color: 'rgb(var(--c-text-main))' }}
                itemStyle={{ color: 'rgb(var(--c-text-main))' }}
                formatter={(value: number) => `${(value / totalBytes * 100).toFixed(1)}%`}
            />
            <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px', color: 'rgb(var(--c-text-muted))' }} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
       <div className="bg-surface p-4 rounded-xl border border-border flex flex-col items-center justify-center min-h-[300px] shadow-sm">
        <h3 className="text-sm font-semibold text-text-muted mb-4 w-full text-left">Codebase Composition (Bytes)</h3>
         <ResponsiveContainer width="100%" height={250}>
          <BarChart data={formattedData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" width={80} tick={{ fill: 'rgb(var(--c-text-muted))', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip 
                 cursor={{fill: 'rgb(var(--c-highlight) / 0.1)'}}
                 contentStyle={{ backgroundColor: 'rgb(var(--c-surface))', borderColor: 'rgb(var(--c-border))', borderRadius: '8px', color: 'rgb(var(--c-text-main))' }}
                 itemStyle={{ color: 'rgb(var(--c-text-main))' }}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
              {formattedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StatsCharts;