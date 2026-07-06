// src/components/form/CriteriaCard.jsx
import { useRef, forwardRef, useImperativeHandle, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Badge from '../ui/Badge'
import { SCALE_LABELS } from '../../constants/criteria'
import { SCALE_DESCRIPTIONS } from '../../constants/scaleDescriptions'
import styles from './CriteriaCard.module.css'

const SCALE_ENTRIES = Object.entries(SCALE_LABELS).map(([val, label]) => ({
  value: Number(val),
  label,
}))

const CriteriaCard = forwardRef(function CriteriaCard(
  { criteria, walletName, value, onChange, onAdvanceFocus },
  ref
) {
  const questionRefs = useRef([])
  const [activeIdx, setActiveIdx] = useState(null)

  useImperativeHandle(ref, () => ({
    focusQuestion(idx) {
      questionRefs.current[idx]?.focus()
    },
    get questionCount() {
      return criteria.questions.length
    },
  }))

  const handleKeyDown = (e, qIdx) => {
    const num = Number(e.key)
    if (num >= 1 && num <= 5) {
      e.preventDefault()
      onChange({ ...(value || {}), [qIdx]: num })
      const nextRef = questionRefs.current[qIdx + 1]
      if (nextRef) {
        nextRef.focus()
      } else {
        onAdvanceFocus?.()
      }
    }
  }

  const handleSelect = (qIdx, num) => {
    onChange({ ...(value || {}), [qIdx]: num })
    setTimeout(() => {
      const nextRef = questionRefs.current[qIdx + 1]
      if (nextRef) {
        nextRef.focus()
      } else {
        onAdvanceFocus?.()
      }
    }, 80)
  }

  return (
    <div className={styles.card}>
      {/* Card header */}
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h3 className={styles.criteriaTitle}>{criteria.label}</h3>
          <Badge variant={criteria.category === 'Ekonomi' ? 'ekonomi' : 'teknis'}>
            {criteria.category}
          </Badge>
        </div>
        <p className={styles.desc}>{criteria.desc}</p>
      </div>

      {/* Scale legend */}
      <div className={styles.legend}>
        {SCALE_ENTRIES.map(({ value: v, label }) => (
          <span key={v} className={styles.legendItem}>
            <span className={styles.legendNum}>{v}</span>
            <span className={styles.legendLabel}>{label}</span>
          </span>
        ))}
      </div>

      {/* Questions */}
      <div className={styles.inputArea}>
        {criteria.questions.map((q, idx) => {
          const currentVal = (value || {})[idx] || 0
          const descData = SCALE_DESCRIPTIONS[criteria.id]?.[idx]

          return (
            <div
              key={idx}
              ref={el => (questionRefs.current[idx] = el)}
              tabIndex={0}
              className={`${styles.questionRow} ${currentVal > 0 ? styles.answered : ''} ${activeIdx === idx ? styles.activeRow : ''}`}
              onKeyDown={e => handleKeyDown(e, idx)}
              onFocus={() => setActiveIdx(idx)}
              onBlur={(e) => {
                // Only blur if focus leaves the row entirely (e.g. to another row or outside)
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setActiveIdx(null)
                }
              }}
              role="group"
              aria-label={`Pertanyaan ${idx + 1}`}
            >
              {/* Main content wrapper */}
              <div className={styles.questionMain}>
                {/* Left: nomor + teks */}
                <div className={styles.questionLeft}>
                  <span className={styles.qNum}>{idx + 1}</span>
                  <p className={styles.questionText}>
                    {q.replace(/{wallet}/g, walletName)}
                  </p>
                </div>

                {/* Right: pill buttons 1–5 */}
                <div className={styles.pillGroup} role="radiogroup">
                  {SCALE_ENTRIES.map(({ value: v, label }) => (
                    <button
                      key={v}
                      type="button"
                      aria-label={`${v} – ${label}`}
                      title={label}
                      className={`${styles.pill} ${currentVal === v ? styles.pillActive : ''}`}
                      onClick={e => {
                        e.stopPropagation()
                        handleSelect(idx, v)
                      }}
                      tabIndex={-1}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Detail rubrik (Framer Motion) */}
              <AnimatePresence initial={false}>
                {descData && activeIdx === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className={styles.detailBlock}
                  >
                    <p className={styles.penilaianText}>
                      {descData.penilaian.replace(/{wallet}/g, walletName)}
                    </p>
                    <div className={styles.scaleOptionsGrid}>
                      {Object.entries(descData.scales).map(([v, labelText]) => {
                        const valNum = Number(v)
                        const isSelected = currentVal === valNum
                        return (
                          <div
                            key={v}
                            className={`${styles.scaleOptionDetail} ${
                              isSelected ? styles.selectedScaleDetail : ''
                            }`}
                          >
                            <span className={styles.scaleOptionNum}>{v}</span>
                            <span className={styles.scaleOptionLabel}>{labelText}</span>
                          </div>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
})

export default CriteriaCard

