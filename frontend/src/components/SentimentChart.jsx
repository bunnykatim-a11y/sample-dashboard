import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

/**
 * SentimentChart Component
 * Displays sentiment distribution as an animated pie chart
 */
export default function SentimentChart({ data }) {
    // Transform data for Recharts
    const chartData = [
        { name: 'Positive', value: data?.Positive || 0, color: '#10b981' },
        { name: 'Negative', value: data?.Negative || 0, color: '#ef4444' },
        { name: 'Neutral', value: data?.Neutral || 0, color: '#6b7280' }
    ].filter(item => item.value > 0);

    const total = chartData.reduce((sum, item) => sum + item.value, 0);

    if (total === 0) {
        return (
            <div className="card h-full flex items-center justify-center">
                <p className="text-gray-500 text-sm">No sentiment data available</p>
            </div>
        );
    }

    // Custom label renderer
    const renderLabel = ({ name, percent }) => {
        if (percent < 0.05) return null; // Don't show labels for very small slices
        return `${(percent * 100).toFixed(0)}%`;
    };

    // Custom tooltip
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 shadow-lg">
                    <p className="text-sm font-medium" style={{ color: data.color }}>
                        {data.name}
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
                <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                Sentiment Distribution
            </h3>

            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={3}
                            dataKey="value"
                            label={renderLabel}
                            labelLine={false}
                            animationBegin={0}
                            animationDuration={800}
                        >
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.color}
                                    stroke="transparent"
                                />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            formatter={(value) => (
                                <span className="text-gray-300 text-sm">{value}</span>
                            )}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Summary stats */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-800">
                {chartData.map((item) => (
                    <div key={item.name} className="text-center">
                        <p className="text-2xl font-bold" style={{ color: item.color }}>
                            {item.value}
                        </p>
                        <p className="text-xs text-gray-500">{item.name}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
