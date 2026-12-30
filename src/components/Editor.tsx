import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { Decoration, EditorView, keymap, type DecorationSet } from '@codemirror/view';
import { EditorState, StateEffect, StateField } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';

interface EditorProps { code: string; line?: number; onChange: (code: string) => void; onRun?: () => void }

/** one line in orange: where the coach is looking */
const look = StateEffect.define<number>();
const looked = StateField.define<DecorationSet>({
  create: () => Decoration.none, provide: f => EditorView.decorations.from(f),
  update: (d, t) => { let now = d.map(t.changes); for (const e of t.effects) if (e.is(look)) now = e.value > 0 && e.value <= t.state.doc.lines ? Decoration.set([Decoration.line({ attributes: { style: 'background:#7c2d12' } }).range(t.state.doc.line(e.value).from)]) : Decoration.none; return now; },
});

export default function Editor({ code, line, onChange, onRun }: EditorProps) {
  const box = useRef<HTMLDivElement>(null), view = useRef<EditorView>(null), calls = useRef({ onChange, onRun });
  useEffect(() => { calls.current = { onChange, onRun }; });
  useEffect(() => {
    const v = new EditorView({
      parent: box.current!,
      state: EditorState.create({ doc: code, extensions: [
        keymap.of([{ key: 'Mod-Enter', run: () => { calls.current.onRun?.(); return true; } }]), basicSetup, keymap.of([indentWithTab]), cpp(), oneDark, looked, EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': 'C++ code. Press Escape, then Tab to leave.' }),
        EditorView.updateListener.of(u => { if (u.docChanged) calls.current.onChange(u.state.doc.toString()); })] }),
    });
    view.current = v;
    return () => v.destroy();
    // made once; new text comes in below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== code) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: code } });
  }, [code]);
  useEffect(() => { const v = view.current; if (v) {
      v.dispatch({ effects: look.of(line ?? 0) });
      // move only the editor, never the page: the reader may be further down in the steps
      if (line && line <= v.state.doc.lines) v.scrollDOM.scrollTop = v.lineBlockAt(v.state.doc.line(line).from).top - v.scrollDOM.clientHeight / 2;
    } }, [line]);
  return <div className="flex h-full min-h-72 flex-col overflow-hidden rounded-xl border border-zinc-700 bg-black shadow-2xl">
    <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-2">
      {['#cf6679', '#ffcc00', '#33cc33'].map(c => <span key={c} className="size-3 rounded-full" style={{ background: c }} />)}
      <span className="ml-2 font-mono text-xs text-zinc-400">main.cpp</span><span className="ml-auto text-xs text-zinc-500">Ctrl + Enter = go</span>
    </div>
    <div ref={box} className="min-h-0 flex-1 overflow-auto" />
  </div>;
}
