// src/components/result/DetailTable.jsx
import { WALLETS } from '../../constants/wallets'
import Badge from '../ui/Badge'
import ClickNum from '../ui/ClickNum'
import { distSection, ciSection } from '../../utils/calcSections'

/**
 * DetailTable — tabel D+, D−, Ci dengan ClickNum interaktif
 * Props:
 *   ranking : array dari results.ranking
 *   results : object lengkap dari runTOPSIS (opsional; jika tidak ada, hanya tampil angka)
 */
export default function DetailTable({ ranking, results }) {
  const sorted = [...ranking].sort((a, b) => a.rank - b.rank)

  // Jika results diberikan, kita bisa buat sections lengkap
  const hasResults = !!results

  return (
    <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>E-Wallet</th>
            <th>Jarak Solusi Ideal Positif (D⁺)</th>
            <th>Jarak Solusi Ideal Negatif (D⁻)</th>
            <th>Nilai Preferensi (Ci)</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={row.wallet}>
              <td style={{ fontWeight: 'bold' }}>
                <Badge variant={`rank${row.rank}`}>#{row.rank}</Badge>
              </td>
              <td>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                  <span style={{
                    width: 16, height: 16, borderRadius: 4,
                    background: WALLETS[row.wallet].bgColor,
                    color: WALLETS[row.wallet].color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '10px',
                  }}>
                    {WALLETS[row.wallet].label[0]}
                  </span>
                  {WALLETS[row.wallet].label}
                </span>
              </td>

              {/* D+ */}
              <td style={{ fontFamily: 'var(--font-mono)' }}>
                {hasResults ? (
                  <ClickNum
                    title={`D⁺ — ${WALLETS[row.wallet].label}`}
                    sections={distSection(
                      row.wallet, true,
                      results.weightedMatrix,
                      results.idealSolutions.A_plus,
                      results.criteria,
                      row.dPlus,
                    )}
                    accent="red"
                  >
                    {String(row.dPlus)}
                  </ClickNum>
                ) : (
                  String(row.dPlus)
                )}
              </td>

              {/* D- */}
              <td style={{ fontFamily: 'var(--font-mono)' }}>
                {hasResults ? (
                  <ClickNum
                    title={`D⁻ — ${WALLETS[row.wallet].label}`}
                    sections={distSection(
                      row.wallet, false,
                      results.weightedMatrix,
                      results.idealSolutions.A_minus,
                      results.criteria,
                      row.dMinus,
                    )}
                    accent="green"
                  >
                    {String(row.dMinus)}
                  </ClickNum>
                ) : (
                  String(row.dMinus)
                )}
              </td>

              {/* Ci */}
              <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                {hasResults ? (
                  <ClickNum
                    title={`Ci — ${WALLETS[row.wallet].label}`}
                    sections={ciSection(row.wallet, row.dPlus, row.dMinus, row.ci, row.rank)}
                    accent="primary"
                  >
                    {String(row.ci)}
                  </ClickNum>
                ) : (
                  String(row.ci)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
