import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Box, Typography } from '@mui/material'

// ── SousChef mark (the chef's kiss) ─────────────────────────────────────
// The brand mark: light amber chef on portfolio orange, two colours.
// Source: public/images/souschef-mark.svg (same file as the app icons).
// Shown as a rounded tile beside the wordmark; decorative, so the wrapper's
// aria-label carries the name.
function MarkIcon({ size = 64 }) {
  return (
    <Box
      component="img"
      src="/images/souschef-mark.svg"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      sx={{ width: size, height: size, display: 'block', flexShrink: 0, borderRadius: '22.37%' }}
    />
  )
}

// ── Logo component ─────────────────────────────────────────────────────────
// Stacked, centred: the chef mark as a big rounded tile on top, then the
// "SousChef" wordmark set to exactly the tile's width, then "Cooking made easy".
// tier: optional pill under the subtitle (off by default; the tier shows
// next to the version in Settings and About).
const WORD_FONT = "'Georgia', serif"
const WORD_RATIO = 4.6 // first-paint guess of wordmark width / font size; measured and corrected below

export function Logo({ size = 'large', splashMode = false, tier = null }) {
  // Theme tokens, so the wordmark stays sharp on light and dark.
  const textColor   = 'var(--fg)'
  const accentColor = 'var(--accent)'
  const sousColor   = 'var(--accent-text)'
  const subColor    = 'var(--text-2)'

  const iconSize = size === 'large' ? 140 : 104
  const subSize  = size === 'large' ? 13  : 11

  // Fit the wordmark to the tile: measure it at a known size, then scale the font so
  // its width equals iconSize. Re-measure once web/system fonts have settled.
  const wordRef = useRef(null)
  const [wordSize, setWordSize] = useState(iconSize / WORD_RATIO)
  useLayoutEffect(() => {
    const el = wordRef.current
    if (!el) return
    let live = true
    const fit = () => {
      if (!live) return
      el.style.fontSize = '100px'
      const w = el.getBoundingClientRect().width
      el.style.fontSize = ''
      if (w > 0) setWordSize(Math.floor((100 * iconSize / w) * 100) / 100)
    }
    fit()
    document.fonts?.ready?.then(fit)
    return () => { live = false }
  }, [iconSize])

  return (
    // Adaptive wrapper: a soft drop-shadow lifts the tile + wordmark off any canvas.
    <Box role="img" aria-label={`SousChef${tier ? ` ${tier}` : ''}, cooking made easy`}
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', filter: splashMode ? 'none' : 'drop-shadow(0 2px 10px rgba(0,0,0,0.22))' }}>

      <MarkIcon size={iconSize} />

      {/* Wordmark: same width as the tile above it */}
      <Box ref={wordRef} component="span" sx={{
        display: 'inline-block', whiteSpace: 'nowrap',
        mt: size === 'large' ? '18px' : '14px',
        fontFamily: WORD_FONT, fontWeight: 700, fontSize: `${wordSize}px`, lineHeight: 1, letterSpacing: 0,
      }}>
        <Box component="span" sx={{ color: sousColor }}>Sous</Box><Box component="span" sx={{ color: textColor }}>Chef</Box>
      </Box>

      {/* Subtitle */}
      <Typography sx={{
        color: subColor,
        fontSize: subSize,
        fontWeight: 400,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        mt: size === 'large' ? '12px' : '8px',
      }}>
        Cooking made easy
      </Typography>

      {tier && (
        <Box component="span" sx={{
          mt: '10px', px: '10px', height: 22, display: 'inline-flex', alignItems: 'center',
          borderRadius: '11px', background: accentColor, color: 'var(--accent-fg)',
          fontSize: 11, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', lineHeight: 1,
        }}>
          {tier}
        </Box>
      )}
    </Box>
  )
}

// ── Splash screen ──────────────────────────────────────────────────────────
// Logo fades in 1.5s → hold → the whole splash (canvas + logo) dissolves 0.5s
// → removed. The overlay itself fades (not just the logo) and nothing on it
// uses filter / backdrop-filter: iOS could leave a filtered logo painted after
// its parent faded out.
export default function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState('start') // start | in | out

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('in'),  50)    // logo fades in
    const t2 = setTimeout(() => setPhase('out'), 2500)   // everything dissolves
    const t3 = setTimeout(() => onDone(),        3000)   // done (unmounted)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [onDone])

  return (
    <Box aria-hidden={phase === 'out'} sx={{
      position: 'fixed', inset: 0,
      background: 'var(--canvas)', backgroundColor: 'var(--canvas-base)', // same canvas as the app
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      opacity: phase === 'out' ? 0 : 1,
      visibility: phase === 'out' ? 'hidden' : 'visible',
      transition: phase === 'out' ? 'opacity 0.5s ease-out, visibility 0s linear 0.5s' : 'none',
      pointerEvents: phase === 'out' ? 'none' : 'auto',
    }}>
      <Box sx={{ opacity: phase === 'start' ? 0 : 1, transition: 'opacity 1.5s ease-in' }}>
        <Logo size="large" splashMode />
      </Box>
    </Box>
  )
}
