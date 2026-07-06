// src/components/result/RadarChartCriteria.jsx
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { CRITERIA } from '../../constants/criteria'
import { WALLETS } from '../../constants/wallets'

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#050505', border: '1px solid #CCFF00', padding: '10px 14px' }}>
        <p style={{ margin: '0 0 8px', fontWeight: 'bold', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>{payload[0].payload.subject}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ margin: '2px 0', color: entry.color, fontSize: '0.9rem', fontFamily: 'var(--font-mono)' }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function RadarChartCriteria({ decisionMatrix }) {
  // Format data for Recharts Spider Chart
  // We want each axis to be a criterion, and each polygon to be a wallet
  const allWallets = Object.keys(WALLETS)
  
  const data = CRITERIA.map(c => {
    const row = { subject: c.id }
    allWallets.forEach(wId => {
      const val = decisionMatrix?.[wId]?.[c.id] || 0
      row[WALLETS[wId].label] = Number(val.toFixed(2))
    })
    return row
  })

  return (
    <div style={{ width: '100%', height: 400 }}>
      <ResponsiveContainer>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#333333" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#F4F4F0', fontSize: 11, fontFamily: 'var(--font-mono)' }} />
          <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: '#888888', fontSize: 10, fontFamily: 'var(--font-mono)' }} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ paddingTop: '20px', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase' }} 
            iconType="square"
          />
          
          {allWallets.map((wId, i) => {
            const wallet = WALLETS[wId]
            return (
              <Radar
                key={wId}
                name={wallet.label}
                dataKey={wallet.label}
                stroke={wallet.color}
                strokeWidth={2}
                fill={wallet.color}
                fillOpacity={0.2}
              />
            )
          })}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
