import { forwardRef, useEffect, useImperativeHandle } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import useIsMobile from '../hooks/useIsMobile'
import '../styles/editor.css'

const TOOLBAR_BUTTONS = [
  { label: 'B', command: 'toggleBold', mark: 'bold', style: { fontWeight: 700 } },
  { label: 'I', command: 'toggleItalic', mark: 'italic', style: { fontStyle: 'italic' } },
  { label: 'U', command: 'toggleUnderline', mark: 'underline', style: { textDecoration: 'underline' } },
]

// Tiptap-backed replacement for the prototype's contenteditable +
// document.execCommand formatting toolbar. Body is stored as Tiptap JSON.
const WritingEditor = forwardRef(function WritingEditor({ onContentChange, initialContent, editable = true }, ref) {
  const isMobile = useIsMobile()
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    editable,
    onUpdate: ({ editor }) => onContentChange(!editor.isEmpty),
  })

  useEffect(() => {
    editor?.setEditable(editable)
  }, [editor, editable])

  useImperativeHandle(ref, () => ({
    getJSON: () => editor?.getJSON(),
    isEmpty: () => editor?.isEmpty ?? true,
  }))

  if (!editor) return null

  return (
    <>
      {editable && (
      <div style={{ display: 'flex', gap: 8, marginBottom: isMobile ? 18 : 26, paddingBottom: isMobile ? 16 : 22, borderBottom: '1px solid rgba(59,70,81,0.1)' }}>
        {TOOLBAR_BUTTONS.map(({ label, command, mark, style }) => (
          <button
            key={command}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault()
              editor.chain().focus()[command]().run()
            }}
            style={{
              fontFamily: "'Inter', sans-serif",
              width: isMobile ? 40 : 34,
              height: isMobile ? 40 : 34,
              borderRadius: isMobile ? 10 : 8,
              fontSize: isMobile ? 15 : undefined,
              border: 'none',
              background: editor.isActive(mark) ? 'rgba(59,70,81,0.16)' : 'rgba(59,70,81,0.06)',
              cursor: 'pointer',
              color: '#3B4651',
              ...style,
            }}
          >
            {label}
          </button>
        ))}
      </div>
      )}
      <div className="tiptap-editor" style={{ position: 'relative', flex: 1 }}>
        {editor.isEmpty && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              fontFamily: "'Courier Prime', monospace",
              fontSize: isMobile ? 16 : 17,
              lineHeight: isMobile ? 1.8 : 1.85,
              color: isMobile ? 'rgba(59,70,81,0.38)' : 'rgba(59,70,81,0.3)',
              pointerEvents: 'none',
            }}
          >
            Start writing...
          </div>
        )}
        <EditorContent editor={editor} />
      </div>
    </>
  )
})

export default WritingEditor
