import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';

interface EditorProps { code: string; onChange: (code: string) => void; onRun?: () => void }

export default function Editor({ code, onChange, onRun }: EditorProps) {
  const box = useRef<HTMLDivElement>(null), view = useRef<EditorView>(null), calls = useRef({ onChange, onRun });
  useEffect(() => { calls.current = { onChange, onRun }; });
  useEffect(() => {
    const v = new EditorView({
      parent: box.current!,
      state: EditorState.create({ doc: code, extensions: [
        keymap.of([{ key: 'Mod-Enter', run: () => { calls.current.onRun?.(); return true; } }]), basicSetup, keymap.of([indentWithTab]), cpp(), oneDark, EditorView.lineWrapping,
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
  return <div className="flex h-full min-h-72 flex-col overflow-hidden rounded-xl border border-zinc-700 bg-black shadow-2xl">
    <div className="flex items-center gap-2 border-b border-zinc-800 px-4 py-2">
      {['#cf6679', '#ffcc00', '#33cc33'].map(c => <span key={c} className="size-3 rounded-full" style={{ background: c }} />)}
      <span className="ml-2 font-mono text-xs text-zinc-400">main.cpp</span><span className="ml-auto text-xs text-zinc-500">Ctrl + Enter = go</span>
    </div>
    <div ref={box} className="min-h-0 flex-1 overflow-auto" />
  </div>;
}
