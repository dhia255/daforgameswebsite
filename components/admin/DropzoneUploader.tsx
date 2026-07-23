'use client';

import { useCallback, useState } from 'react';
import { UploadCloud, CheckCircle2, Loader2 } from 'lucide-react';

export function DropzoneUploader({
  label, accept, onUploaded, uploadFn,
}: {
  label: string;
  accept: string;
  onUploaded: (url: string) => void;
  uploadFn: (file: File) => Promise<{ url: string }>;
}) {
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [filename, setFilename] = useState('');

  const handleFile = useCallback(async (file: File) => {
    setFilename(file.name);
    setStatus('uploading');
    try {
      const { url } = await uploadFn(file);
      onUploaded(url);
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }, [uploadFn, onUploaded]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFile(file);
      }}
      className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer
        ${dragging ? 'border-signal bg-signal/5' : 'border-border bg-void hover:border-signal/40'}`}
    >
      <input
        type="file"
        accept={accept}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
      <div className="pointer-events-none flex flex-col items-center gap-2">
        {status === 'uploading' ? (
          <Loader2 className="animate-spin text-signal-glow" size={22} />
        ) : status === 'done' ? (
          <CheckCircle2 className="text-success" size={22} />
        ) : (
          <UploadCloud className="text-ink-faint" size={22} />
        )}
        <p className="text-sm text-ink-muted">{label}</p>
        {filename && <p className="text-xs text-ink-faint font-mono">{filename}</p>}
        {status === 'error' && <p className="text-xs text-danger">Upload failed — try again.</p>}
      </div>
    </div>
  );
}
