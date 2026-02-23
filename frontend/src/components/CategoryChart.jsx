import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';

/**
 * CategoryChart Component
 * Displays category distribution as an animated bar chart
 */
export default function CategoryChart({ data }) {
    // Category configuration
    const categories = [
        { key: 'Bug Report', icon: '🐛', color: '#ef4444' },
        { key: 'Feature Request', icon: '✨', color: '#8b5cf6' },
        { key: 'Praise', icon: '👏', color: '#10b981' },
        { key: 'Other', icon: '💬', color: '#6b7280' }
    ];

    // Transform data for Recharts
    const chartData = categories.map(cat => ({
        name: cat.key,
        shortName: cat.key.split(' ')[0],
        icon: cat.icon,
        value: data?.[cat.key] || 0,
        color: cat.color
    }));

    const total = chartData.reduce((sum, item) => sum + item.value, 0);

    if (total === 0) {
        return (
            <div className="card h-full flex items-center justify-center">
                <p className="text-gray-500 text-sm">No category data available</p>
            </div>
        );
    }

    // Custom tooltip
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 shadow-lg">
                    <p className="text-sm font-medium" style={{ color: data.color }}>
                        {data.icon} {data.name}
                    </p>
                    <p className="text-xs text-gray-400">
                        {data.value} reviews ({((data.value / total) * 100).toFixed(1)}%)
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="card h-full">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                Category Breakdown
            </h3>

            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
                    >
                        <XAxis
                            type="number"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 12 }}
                        />
                        <YAxis
                            type="category"
                            dataKey="shortName"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9ca3af', fontSize: 12 }}
                            width={80}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                        <Bar
                            dataKey="value"
                            radius={[0, 6, 6, 0]}
                            animationBegin={0}
                            animationDuration={800}
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Category legend */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-800">
                {chartData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                        <span className="text-lg">{item.icon}</span>
                        <div>
                            <p className="text-sm font-medium" style={{ color: item.color }}>
                                {item.value}
                            </p>
                            <p className="text-xs text-gray-500">{item.name}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
