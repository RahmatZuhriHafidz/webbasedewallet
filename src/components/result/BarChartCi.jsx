// src/components/result/BarChartCi.jsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { WALLETS } from '../../constants/wallets'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div style={{ background: '#050505', border: '1px solid #CCFF00', padding: '10px 14px' }}>
        <p style={{ margin: '0 0 4px', fontWeight: 'bold', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>{data.name}</p>
        <p style={{ margin: 0, color: '#CCFF00', fontFamily: 'var(--font-mono)' }}>
          Ci: {String(data.ci)}
        </p>
      </div>
    );
  }
  return null;
}

export default function BarChartCi({ ranking }) {
  // Format data for Recharts
  const data = ranking.map(r => ({
    name: WALLETS[r.wallet].label,
    ci: r.ci,
    color: WALLETS[r.wallet].color
  }))

  return (
    <div style={{ width: '100%', height: 350 }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="0" stroke="#333333" vertical={false} />
          <XAxis 
            dataKey="name" 
            tick={{ fill: '#888888', fontFamily: 'var(--font-mono)', fontSize: 11 }}
            axisLine={{ stroke: '#333333' }}
            tickLine={{ stroke: '#333333' }}
          />
          <YAxis 
            tick={{ fill: '#888888', fontFamily: 'var(--font-mono)', fontSize: 11 }}
            axisLine={{ stroke: '#333333' }}
            tickLine={{ stroke: '#333333' }}
            domain={[0, 1]}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(204, 255, 0, 0.05)' }} />
          <Bar dataKey="ci">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="#000" strokeWidth={1} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
