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
    if (file) {
      void processFile(file);
    }
    // Reset input so re-selecting the same file works cleanly
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const toggleItem = (tempId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(tempId)) {
        next.delete(tempId);
      } else {
        next.add(tempId);
      }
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
    <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{t.importer.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            {t.importer.subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
          ● {t.importer.localBadge}
        </span>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          isDragging
            ? "border-slate-900 bg-slate-100"
            : "border-slate-300 bg-slate-50/70 hover:border-slate-400"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,.json,text/csv,text/plain,application/json"
          onChange={handleFileChange}
          className="hidden"
        />
        <p className="text-sm font-semibold text-slate-800">
          {t.importer.dropzoneText}
        </p>
        <p className="text-xs text-slate-500 mt-1">{t.importer.dropzoneHint}</p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 px-4 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
        >
          {t.importer.chooseFile}
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}

      {warnings.length > 0 && (
        <ul className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
          {warnings.slice(0, 5).map((w, idx) => (
            <li key={idx}>• {w}</li>
          ))}
        </ul>
      )}

      {/* Preview Table Before Encryption */}
      {drafts.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
              {detectedFormat && (
                <span className="px-2 py-0.5 font-semibold bg-slate-100 text-slate-800 rounded">
                  {t.importer.detectedFormat}:{" "}
                  {t.importer.formatLabels[detectedFormat]}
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
                className="text-slate-700 hover:underline cursor-pointer"
              >
                {t.importer.selectAll}
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="text-slate-700 hover:underline cursor-pointer"
              >
                {t.importer.deselectAll}
              </button>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
            {drafts.map((draft) => {
              const checked = selectedIds.has(draft.tempId);
              return (
                <label
                  key={draft.tempId}
                  className="flex items-start gap-3 p-3 hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(draft.tempId)}
                    className="mt-1 accent-slate-900"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {draft.service}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {t.vault.categories[draft.category]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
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
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              {t.importer.cancel}
            </button>
            <button
              type="button"
              disabled={importing || selectedIds.size === 0}
              onClick={handleConfirmImport}
              className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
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
