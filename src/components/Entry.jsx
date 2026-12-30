import { useEffect, useRef, useState } from 'react'
import { formatSeconds, formatDateLabel } from '../lib/dateUtils'
import { textToDoc, deriveTitle } from '../lib/tiptapText'
import useIsMobile, { useIsShort } from '../hooks/useIsMobile'
import WritingEditor from './WritingEditor'
import { color, slateAt, creamAt, dangerAt, whiteAt, font, overlay, radius, shadow, size, space } from '../lib/theme'

const PAPER_NOISE =
  "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48ZmlsdGVyIGlkPSJuIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iMC45IiBudW1PY3RhdmVzPSIyIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ibWF0cml4IiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAuMDM1IDAiLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsdGVyPSJ1cmwoI24pIi8+PC9zdmc+')"

const MIN_RECORDING_SECONDS = 1
const AUTO_SAVE_INTERVAL_MS = 2 * 60 * 1000

// Ported from the HTML prototype's entry screen. Writing mode uses a real
// Tiptap editor (WritingEditor). Speaking mode records via MediaRecorder,
// drives the orb from a live AnalyserNode, and auto-saves the instant a
// transcript comes back (no review-before-save step — see PROGRESS.md).
export default function Entry({ background, todayLabel, onGoHome, onSave, entry, onDelete }) {
  const isMobile = useIsMobile()
  const isShort = useIsShort()
  const isEditingExisting = !!entry
  const dateLabel = entry ? formatDateLabel(new Date(entry.created_at)) : todayLabel
  // Existing entries open read-only until the user asks to edit (via the
  // header CTA or by clicking into the draft itself); a brand-new entry is
  // editable immediately since there's nothing to "view" first.
  const [isEditingMode, setIsEditingMode] = useState(!isEditingExisting)
  const [entryMode, setEntryMode] = useState('writing')
  const [title, setTitle] = useState(entry?.title ?? '')
  const [bodyHasContent, setBodyHasContent] = useState(false)
  const [recording, setRecording] = useState(false)
  const [recordedSeconds, setRecordedSeconds] = useState(0)
  const [transcribing, setTranscribing] = useState(false)
  const [error, setError] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const editorRef = useRef(null)
  const timerRef = useRef(null)
  const secondsRef = useRef(0)
  const orbInnerRef = useRef(null)

  const streamRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const audioCtxRef = useRef(null)
  const analyserRef = useRef(null)
  const rafRef = useRef(null)
  const smoothedScaleRef = useRef(1)
  const discardRef = useRef(false)

  // Tracks the id of the entry this draft has been persisted as, so repeat
  // auto-saves (and an eventual explicit Save) update the same row instead of
  // creating a new one each time. Starts set for an existing entry; stays
  // null for a brand-new draft until the first auto-save (or Save) creates it.
  const persistedIdRef = useRef(entry?.id ?? null)
  // Snapshot of {title, body} as of the last successful save, so an
  // unchanged draft doesn't get needlessly re-saved every tick.
  const lastSavedSnapshotRef = useRef(
    entry ? JSON.stringify({ title: entry.title ?? '', body: entry.body }) : null
  )
  const autoSaveTickRef = useRef(null)

  const isWriting = entryMode === 'writing'
  const entryBackground = isWriting ? background : color.cream
  const entryHeaderBorder = isWriting ? `1px solid ${whiteAt(0.14)}` : `1px solid ${slateAt(0.08)}`
  const entryChromeColor = isWriting ? creamAt(0.8) : slateAt(0.6)
  const entryToggleBg = isMobile
    ? isWriting ? whiteAt(0.16) : slateAt(0.07)
    : isWriting ? whiteAt(0.14) : slateAt(0.06)
  // Phone design: on the gradient, the inactive tab reads in the light text
  // colour; on the cream speaking screen the active tab flips to dark, and so
  // does Save.
  const mobileTab = (tabIsWriting) => {
    const active = tabIsWriting === isWriting
    if (isWriting) return { background: active ? color.cream : 'transparent', color: active ? color.slate : color.cream }
    return { background: active ? color.slate : 'transparent', color: active ? color.cream : color.slateMid }
  }
  const mobileSave = isWriting ? { background: color.cream, color: color.slate } : { background: color.slate, color: color.cream }

  // Speaking mode saves itself the moment a transcript arrives; the header
  // Save button only ever applies to writing mode.
  const canSave = isWriting && ((title && title.trim().length > 0) || bodyHasContent)
  const showingEditButton = isEditingExisting && !isEditingMode

  function enterEditMode() {
    if (showingEditButton) setIsEditingMode(true)
  }

  function stopTracksAndAudio() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    audioCtxRef.current?.close().catch(() => {})
    audioCtxRef.current = null
    analyserRef.current = null
  }

  function animateOrb() {
    if (!analyserRef.current || !orbInnerRef.current) return
    const data = new Uint8Array(analyserRef.current.frequencyBinCount)
    analyserRef.current.getByteTimeDomainData(data)
    let sumSquares = 0
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128
      sumSquares += v * v
    }
    const rms = Math.sqrt(sumSquares / data.length)
    const target = 1 + Math.min(rms * 3.2, 0.42)
    smoothedScaleRef.current = smoothedScaleRef.current * 0.8 + target * 0.2
    orbInnerRef.current.style.transform = `scale(${smoothedScaleRef.current.toFixed(3)})`
    rafRef.current = requestAnimationFrame(animateOrb)
  }

  async function startRecording() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm'
      // Pinned (not left to the browser default) so a long entry has a
      // predictable upload size — comfortably speech-clear at 32kbps opus,
      // and keeps a 10-minute recording well under Vercel's ~4.5MB request cap.
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 })
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        stopTracksAndAudio()
        if (discardRef.current) {
          discardRef.current = false
          return
        }
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType })
        transcribeBlob(blob)
      }
      recorder.start()
      mediaRecorderRef.current = recorder

      const AudioCtx = window.AudioContext || window.webkitAudioContext
      const audioCtx = new AudioCtx()
      const source = audioCtx.createMediaStreamSource(stream)
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      audioCtxRef.current = audioCtx
      analyserRef.current = analyser
      smoothedScaleRef.current = 1

      secondsRef.current = 0
      setRecordedSeconds(0)
      timerRef.current = setInterval(() => {
        secondsRef.current += 1
        setRecordedSeconds(secondsRef.current)
      }, 1000)

      setRecording(true)
      rafRef.current = requestAnimationFrame(animateOrb)
    } catch {
      setError('Microphone access is needed to record. Please allow it and try again.')
    }
  }

  function stopRecording(discard = false) {
    discardRef.current = discard
    clearInterval(timerRef.current)
    timerRef.current = null
    cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    if (orbInnerRef.current) orbInnerRef.current.style.transform = ''
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setRecording(false)
  }

  function toggleRecording() {
    if (recording) {
      if (secondsRef.current < MIN_RECORDING_SECONDS) {
        stopRecording(true)
        setRecordedSeconds(0)
      } else {
        stopRecording(false)
      }
    } else {
      startRecording()
    }
  }

  async function transcribeBlob(blob) {
    setTranscribing(true)
    try {
      const form = new FormData()
      form.append('audio', blob, 'recording.webm')
      const res = await fetch('/api/transcribe', { method: 'POST', body: form })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Transcription failed')
      const text = (data.text || '').trim()
      onSave({ title: deriveTitle(text), body: textToDoc(text), input_method: 'voice' })
    } catch (err) {
      setError(err.message || 'Something went wrong transcribing your recording.')
      setTranscribing(false)
      setRecordedSeconds(0)
    }
  }

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current)
      cancelAnimationFrame(rafRef.current)
      stopTracksAndAudio()
    }
  }, [])

  function handleGoHome() {
    if (recording) stopRecording(true)
    onGoHome()
  }

  // Shared by the explicit Save button and auto-save. Passes the
  // already-persisted id (if any) so onSave updates that row instead of
  // creating a duplicate, and remembers the id a first save returns.
  async function performSave({ silent }) {
    const body = editorRef.current?.getJSON()
    const trimmedTitle = title.trim()
    const result = await onSave({
      id: persistedIdRef.current,
      title: trimmedTitle,
      body,
      input_method: 'typed',
      silent,
    })
    if (result?.id) persistedIdRef.current = result.id
    lastSavedSnapshotRef.current = JSON.stringify({ title: trimmedTitle, body })
    return result
  }

  function handleSave() {
    if (!canSave) return
    performSave({ silent: false })
  }

  // Latest auto-save check, refreshed every render so the interval below
  // (set up once) always runs against current state instead of a stale
  // closure from whenever the interval was created.
  autoSaveTickRef.current = () => {
    if (!isWriting || !isEditingMode || !canSave) return
    const body = editorRef.current?.getJSON()
    const snapshot = JSON.stringify({ title: title.trim(), body })
    if (snapshot === lastSavedSnapshotRef.current) return
    performSave({ silent: true })
  }

  useEffect(() => {
    const intervalId = setInterval(() => {
      autoSaveTickRef.current?.()
    }, AUTO_SAVE_INTERVAL_MS)
    return () => clearInterval(intervalId)
  }, [])

  async function handleConfirmDelete() {
    setDeleting(true)
    setError(null)
    try {
      await onDelete(entry)
    } catch (err) {
      setError(err.message || 'Something went wrong deleting this entry.')
      setDeleting(false)
    }
  }

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: entryBackground, animation: 'fadeUp 0.4s ease', paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)', paddingLeft: 'env(safe-area-inset-left, 0px)', paddingRight: 'env(safe-area-inset-right, 0px)', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: space.md, padding: isMobile ? '12px 16px' : 'clamp(16px, 5vw, 26px) clamp(16px, 5vw, 48px)', borderBottom: entryHeaderBorder, boxSizing: 'border-box', fontFamily: font.ui }}>
        <button type="button" onClick={handleGoHome} aria-label="Back" style={{ background: 'none', border: 'none', fontSize: size.icon, color: isMobile ? (isWriting ? color.cream : color.slate) : entryChromeColor, cursor: 'pointer', minWidth: isMobile ? 40 : 44, minHeight: isMobile ? 40 : 44, padding: isMobile ? 0 : undefined }}>
          ←
        </button>
        {!isEditingExisting && (
          <div style={{ display: 'flex', background: entryToggleBg, borderRadius: radius.pill, padding: space.xs, gap: space.xs }}>
            <button
              type="button"
              onClick={() => setEntryMode('writing')}
              style={{
                fontFamily: font.ui,
                padding: isMobile ? '8px 14px' : 'clamp(7px, 2vw, 9px) clamp(12px, 3.5vw, 22px)',
                borderRadius: radius.pill,
                border: 'none',
                fontSize: isMobile ? size.tab : size.label,
                fontWeight: 600,
                cursor: 'pointer',
                background: isWriting ? color.cream : 'transparent',
                color: isWriting ? color.slate : slateAt(0.5),
                ...(isMobile ? mobileTab(true) : {}),
              }}
            >
              Writing
            </button>
            <button
              type="button"
              onClick={() => setEntryMode('speaking')}
              style={{
                fontFamily: font.ui,
                padding: isMobile ? '8px 14px' : 'clamp(7px, 2vw, 9px) clamp(12px, 3.5vw, 22px)',
                borderRadius: radius.pill,
                border: 'none',
                fontSize: isMobile ? size.tab : size.label,
                fontWeight: 600,
                cursor: 'pointer',
                background: !isWriting ? color.cream : 'transparent',
                color: !isWriting ? color.slate : slateAt(0.5),
                ...(isMobile ? mobileTab(false) : {}),
              }}
            >
              Speaking
            </button>
          </div>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          {isEditingExisting && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              style={{
                fontFamily: font.ui,
                background: color.cream,
                color: color.danger,
                border: `1px solid ${dangerAt(0.35)}`,
                borderRadius: radius.pill,
                padding: 'clamp(7px, 2vw, 9px) clamp(12px, 3.5vw, 22px)',
                fontSize: size.label,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Delete
            </button>
          )}
          <button
            type="button"
            onClick={showingEditButton ? enterEditMode : handleSave}
            disabled={!showingEditButton && !canSave}
            style={{
              fontFamily: font.ui,
              background: color.cream,
              color: color.slate,
              border: isMobile ? 'none' : `1px solid ${slateAt(0.1)}`,
              borderRadius: radius.pill,
              padding: isMobile ? '9px 16px' : 'clamp(7px, 2vw, 9px) clamp(12px, 3.5vw, 22px)',
              fontSize: size.label,
              fontWeight: 700,
              cursor: 'pointer',
              ...(isMobile ? mobileSave : {}),
              opacity: showingEditButton || canSave ? 1 : 0.4,
              pointerEvents: showingEditButton || canSave ? 'auto' : 'none',
            }}
          >
            {showingEditButton ? 'Edit' : 'Save'}
          </button>
        </div>
      </div>

      {isWriting && (
        <div style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '16px 14px calc(env(safe-area-inset-bottom, 0px) + 16px)' : 'clamp(16px, 6vw, 48px) clamp(16px, 6vw, 64px)', boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
          <div
            onClick={enterEditMode}
            style={{
              width: isMobile ? '100%' : '70%',
              minWidth: isMobile ? 0 : 'min(520px, 100%)',
              boxSizing: 'border-box',
              maxWidth: isMobile ? 'none' : 900,
              margin: '0 auto',
              backgroundColor: color.paper,
              backgroundImage: PAPER_NOISE,
              backgroundSize: '200px 200px',
              borderRadius: isMobile ? radius.toolbar : radius.page,
              padding: isMobile ? '28px 22px' : 'clamp(24px, 6vw, 56px) clamp(20px, 6vw, 64px)',
              boxShadow: shadow.page,
              minHeight: isMobile ? '100%' : 'min(600px, 70dvh)',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
              cursor: showingEditButton ? 'text' : 'default',
            }}
          >
            <div style={{ fontFamily: font.ui, fontSize: isMobile ? size.caption : size.small, letterSpacing: isMobile ? 1.6 : 2, textTransform: isMobile ? 'uppercase' : 'none', color: isMobile ? color.slateSoft : slateAt(0.4), marginBottom: isMobile ? 14 : 18 }}>
              {dateLabel}
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              readOnly={showingEditButton}
              placeholder="Title"
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontFamily: font.title,
                fontWeight: 700,
                fontSize: isMobile ? size.title : size.entryTitleDesktop,
                color: color.espresso,
                marginBottom: isMobile ? space.lg : 22,
                padding: isMobile ? 0 : undefined,
                width: '100%',
                boxSizing: 'border-box',
              }}
            />
            <WritingEditor
              ref={editorRef}
              onContentChange={setBodyHasContent}
              initialContent={entry?.body}
              editable={isEditingMode}
            />
          </div>
        </div>
      )}

      {!isWriting && (
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: isShort ? space.md : isMobile ? 30 : 38, padding: isShort ? '12px 24px' : isMobile ? '32px 24px' : 'clamp(20px, 6vw, 48px)', boxSizing: 'border-box' }}>
          <div style={{ position: 'relative', flex: 'none', width: 'min(240px, 62vw, 40dvh)', height: 'min(240px, 62vw, 40dvh)', borderRadius: radius.circle, overflow: 'hidden', boxShadow: shadow.orb }}>
            <div
              ref={orbInnerRef}
              style={{
                position: 'absolute',
                width: '190%',
                height: '190%',
                top: '-45%',
                left: '-45%',
                background,
                animation: recording ? 'none' : 'orbIdle 8s ease-in-out infinite',
              }}
            />
            {!transcribing && (
              <button
                type="button"
                onClick={toggleRecording}
                aria-label="Toggle recording"
                style={{
                  position: 'absolute',
                  inset: 0,
                  margin: 'auto',
                  width: isMobile ? 72 : 44,
                  height: isMobile ? 72 : 44,
                  border: 'none',
                  cursor: 'pointer',
                  background: 'none',
                  color: entryBackground,
                  fontSize: isMobile ? size.title : size.large,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                }}
              >
                {recording ? '❚❚' : '▶'}
              </button>
            )}
          </div>

          <div style={{ fontFamily: font.title, fontSize: isMobile ? size.large : size.heading, fontWeight: 600, color: color.slate }}>{formatSeconds(recordedSeconds)}</div>

          {isMobile && !transcribing && !error && (
            <div style={{ fontFamily: font.ui, fontSize: size.label, color: color.slateMid, textAlign: 'center' }}>
              {recording ? 'Listening… tap to stop' : 'Tap the orb and start talking'}
            </div>
          )}

          {transcribing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: font.ui, color: slateAt(0.6), fontSize: size.body }}>
              <div style={{ width: 16, height: 16, border: `2px solid ${slateAt(0.2)}`, borderTopColor: color.rust, borderRadius: radius.circle, animation: 'spin 0.8s linear infinite' }} />
              Transcribing...
            </div>
          )}

          {error && (
            <div style={{ fontFamily: font.ui, color: color.danger, fontSize: size.label, maxWidth: 320, textAlign: 'center' }}>
              {error}
            </div>
          )}
        </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: overlay.modal,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 20,
            animation: 'fadeUp 0.25s ease',
          }}
        >
          <div
            style={{
              width: 'min(400px, 90vw)',
              background: color.cream,
              borderRadius: radius.modal,
              padding: 'clamp(28px, 8vw, 36px)',
              boxShadow: shadow.modal,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              boxSizing: 'border-box',
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: font.ui, fontSize: size.lead, color: color.espresso, lineHeight: 1.5 }}>
              Are you sure you want to delete this journal entry from the logs?
            </div>
            {error && (
              <div style={{ fontFamily: font.ui, color: color.danger, fontSize: size.label }}>{error}</div>
            )}
            <div style={{ display: 'flex', gap: space.md, marginTop: space.xs }}>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                style={{
                  fontFamily: font.ui,
                  background: 'transparent',
                  color: color.slate,
                  border: `1px solid ${slateAt(0.2)}`,
                  borderRadius: radius.pill,
                  padding: '9px 22px',
                  fontSize: size.label,
                  fontWeight: 700,
                  cursor: 'pointer',
                  opacity: deleting ? 0.5 : 1,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                style={{
                  fontFamily: font.ui,
                  background: color.danger,
                  color: color.cream,
                  border: 'none',
                  borderRadius: radius.pill,
                  padding: '9px 22px',
                  fontSize: size.label,
                  fontWeight: 700,
                  cursor: 'pointer',
                  opacity: deleting ? 0.6 : 1,
                }}
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
