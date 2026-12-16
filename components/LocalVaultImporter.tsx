"use client";

import React, { useRef, useState } from "react";
import {
  DetectedImportFormat,
  ImportedVaultDraft,
  parseImportFile,
} from "@/lib/importers";
import { useLanguage } from "@/components/LanguageProvider";

interface LocalVaultImporterProps {
  onImportSelected: (drafts: ImportedVaultDraft[]) => Promise<void>;
}

export default function LocalVaultImporter({
  onImportSelected,
}: LocalVaultImporterProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [detectedFormat, setDetectedFormat] =
    useState<DetectedImportFormat | null>(null);
  const [drafts, setDrafts] = useState<ImportedVaultDraft[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [warnings, setWarnings] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const processFile = async (file: File) => {
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const content = await file.text();
      const result = parseImportFile(file.name, content);

      setDetectedFormat(result.format);
      setWarnings(result.warnings);
      setDrafts(result.items);
      setSelectedIds(new Set(result.items.map((item) => item.tempId)));

      if (result.items.length === 0) {
        setErrorMsg(t.importer.noItemsFound);
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to read file locally."
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const toggleItem = (tempId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(tempId)) next.delete(tempId);
      else next.add(tempId);
      return next;
    });
  };

  const handleConfirmImport = async () => {
    const chosen = drafts.filter((d) => selectedIds.has(d.tempId));
    if (chosen.length === 0) return;

    setImporting(true);
    setErrorMsg(null);
    try {
      await onImportSelected(chosen);
      setStatusMsg(`${t.importer.importedSuccess} (${chosen.length})`);
      setDrafts([]);
      setSelectedIds(new Set());
      setDetectedFormat(null);
      setWarnings([]);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to encrypt and save items."
      );
    } finally {
      setImporting(false);
    }
  };

  const handleClear = () => {
    setDrafts([]);
    setSelectedIds(new Set());
    setDetectedFormat(null);
    setWarnings([]);
    setErrorMsg(null);
  };

  return (
    <section className="bg-[#111824] p-6 rounded-2xl border border-white/10 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-white">{t.importer.title}</h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {t.importer.subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-semibold rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
          ● {t.importer.localBadge}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          isDragging
            ? "border-emerald-400 bg-emerald-500/10"
            : "border-white/15 bg-[#0B0F17]/70 hover:border-white/25"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,.json,text/csv,text/plain,application/json"
          onChange={handleFileChange}
          className="hidden"
        />
        <p className="text-sm font-semibold text-slate-100">
          {t.importer.dropzoneText}
        </p>
        <p className="text-xs text-slate-400 mt-1">{t.importer.dropzoneHint}</p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 px-4 py-2 text-xs font-semibold text-slate-950 bg-slate-50 rounded-lg hover:bg-white cursor-pointer"
        >
          {t.importer.chooseFile}
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm">
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs sm:text-sm">
          {errorMsg}
        </div>
      )}

      {warnings.length > 0 && (
        <ul className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1">
          {warnings.slice(0, 5).map((w, idx) => (
            <li key={idx}>• {w}</li>
          ))}
        </ul>
      )}

      {drafts.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
              {detectedFormat && (
                <span className="px-2 py-0.5 font-mono font-semibold bg-white/10 text-slate-100 rounded">
                  {t.importer.detectedFormat}: {t.importer.formatLabels[detectedFormat]}
                </span>
              )}
              <span>
                {selectedIds.size} / {drafts.length} {t.importer.previewCount}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  setSelectedIds(new Set(drafts.map((d) => d.tempId)))
                }
                className="text-slate-200 hover:underline cursor-pointer"
              >
                {t.importer.selectAll}
              </button>
              <span className="text-slate-600">|</span>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                {t.importer.deselectAll}
              </button>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto border border-white/10 rounded-xl divide-y divide-white/8 bg-[#0B0F17]">
            {drafts.map((draft) => {
              const checked = selectedIds.has(draft.tempId);
              return (
                <label
                  key={draft.tempId}
                  className="flex items-start gap-3 p-3 hover:bg-white/5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(draft.tempId)}
                    className="mt-1 accent-emerald-400"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-sm font-semibold text-white truncate">
                        {draft.service}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/8 text-slate-300">
                        {t.vault.categories[draft.category]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {draft.backupCodes && draft.backupCodes.length > 0
                        ? `${draft.backupCodes.length} ${t.importer.codesCount}`
                        : draft.notes || "••••••••"}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClear}
              disabled={importing}
              className="px-4 py-2 text-xs font-semibold text-slate-300 bg-[#172030] border border-white/10 rounded-lg hover:bg-[#1E2A3F] cursor-pointer"
            >
              {t.importer.cancel}
            </button>
            <button
              type="button"
              disabled={importing || selectedIds.size === 0}
              onClick={handleConfirmImport}
              className="px-5 py-2 text-xs font-bold text-slate-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
            >
              {importing
                ? t.importer.importing
                : `${t.importer.importButton} (${selectedIds.size})`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
