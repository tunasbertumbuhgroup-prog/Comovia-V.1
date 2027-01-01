import React, { useMemo, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Plus,
  Search,
  ExternalLink,
  Video,
  Paperclip,
  Pencil,
  X,
  Loader2,
} from 'lucide-react';
import type {
  CatalogMediaFile,
  MarketDivision,
  PublishedCatalogItem,
  StockStatus,
} from '../../types/domain';
import {
  calculatePublicPrice,
  formatBytes,
  formatMoney,
  getStockCopy,
  processCatalogUploadFile,
  type CompressionOutcome,
} from '../../utils/catalogPricing';
import { validateSafeMediaUrl } from '../../utils/partnerHub/documentAccess';
import { useLanguage } from '../../i18n/LanguageContext';
import { getWorkspaceText } from '../../i18n/workspaceText';
import { getFirebaseAuthHeaders } from '../../services/authHeaders';

interface Props {
  items: PublishedCatalogItem[];
  onPublishItem: (
    item: Omit<PublishedCatalogItem, 'recordId' | 'orgId' | 'createdAt' | 'updatedAt'>
  ) => void;
  onUpdateItemStock: (recordId: string, stockStatus: StockStatus) => void;
  onUpdateItem?: (
    recordId: string,
    patch: Partial<
      Pick<
        PublishedCatalogItem,
        'name' | 'summary' | 'imageUrl' | 'videoUrl' | 'pdfAssetUrl' | 'mediaFiles'
      >
    >
  ) => void;
  onTogglePublish: (recordId: string) => void;
  onDeleteItem: (recordId: string) => void;
}

interface StagingProductRow {
  tempId: string;
  selected: boolean;
  division: MarketDivision;
  supplierCompany: string;
  productCategory: string;
  name: string;
  summary: string;
  specsText: string;
  unit: string;
  moqLabel: string;
  currency: 'IDR' | 'USD';
  supplierBasePrice: number;
  feePercent: number;
  stockStatus: StockStatus;
  imageUrl?: string;
  photoSourceNote?: string;
  suggestedPhotoQuery?: string;
  confidenceNote?: string;
  assetKind?: PublishedCatalogItem['assetKind'];
}

interface PhotoResearchResult {
  summary: string;
  sources: Array<{ url: string; title?: string }>;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file untuk ekstraksi AI.'));
    reader.readAsDataURL(file);
  });
}

function createEmptyRow(defaultCompany = '', defaultFee = 15): StagingProductRow {
  return {
    tempId: `STG-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    selected: true,
    division: 'fmcg',
    supplierCompany: defaultCompany,
    productCategory: '',
    name: '',
    summary: '',
    specsText: '',
    unit: 'pcs',
    moqLabel: 'Min. 10 pcs',
    currency: 'IDR',
    supplierBasePrice: 0,
    feePercent: defaultFee,
    stockStatus: 'in_stock',
    assetKind: 'seeded',
  };
}

export const CatalogUploadView: React.FC<Props> = ({
  items,
  onPublishItem,
  onUpdateItemStock,
  onUpdateItem,
  onTogglePublish,
  onDeleteItem,
}) => {
  const { activeLanguage } = useLanguage();
  const wt = useMemo(() => getWorkspaceText(activeLanguage.baseCode), [activeLanguage.baseCode]);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editPdfUrl, setEditPdfUrl] = useState('');
  const [editFiles, setEditFiles] = useState<CatalogMediaFile[]>([]);
  const [newFileLabel, setNewFileLabel] = useState('');
  const [newFileUrl, setNewFileUrl] = useState('');

  const openMediaEditor = (item: PublishedCatalogItem) => {
    setEditingItemId(item.recordId);
    setEditImageUrl(item.imageUrl || '');
    setEditVideoUrl(item.videoUrl || '');
    setEditPdfUrl(item.pdfAssetUrl || '');
    setEditFiles(item.mediaFiles ? [...item.mediaFiles] : []);
    setNewFileLabel('');
    setNewFileUrl('');
    setError('');
  };

  const handleSaveMediaEdit = (recordId: string) => {
    if (editImageUrl.trim() && !validateSafeMediaUrl(editImageUrl)) {
      setError('URL foto tidak valid. Gunakan https://, http://, atau /assets/.');
      return;
    }
    if (editVideoUrl.trim() && !validateSafeMediaUrl(editVideoUrl)) {
      setError('URL video tidak valid. Gunakan https:// atau http://.');
      return;
    }
    if (editPdfUrl.trim() && !validateSafeMediaUrl(editPdfUrl)) {
      setError('URL dokumen/PDF tidak valid.');
      return;
    }
    onUpdateItem?.(recordId, {
      imageUrl: editImageUrl.trim() || undefined,
      videoUrl: editVideoUrl.trim() || undefined,
      pdfAssetUrl: editPdfUrl.trim() || undefined,
      mediaFiles: editFiles,
    });
    setEditingItemId(null);
    setSuccessMsg('Media foto, video & file katalog berhasil diperbarui.');
  };

  const handleUploadReplacementPhoto = async (file?: File) => {
    if (!file) return;
    try {
      const compressed = await processCatalogUploadFile(file);
      if (compressed.kind === 'pdf_vector_preserved') {
        setError('Pilih berkas gambar (JPG, PNG, WebP) untuk mengganti foto.');
        return;
      }
      setEditImageUrl(compressed.dataUrl);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto.');
    }
  };

  const handleAddAttachmentFile = () => {
    if (!newFileLabel.trim() || !newFileUrl.trim()) return;
    if (!validateSafeMediaUrl(newFileUrl)) {
      setError('URL file lampiran tidak aman atau tidak valid.');
      return;
    }
    setEditFiles((prev) => [
      ...prev,
      {
        id: `MF-${Date.now().toString(36)}`,
        name: newFileLabel.trim(),
        url: newFileUrl.trim(),
        mimeType: 'application/octet-stream',
        sizeLabel: 'URL',
      },
    ]);
    setNewFileLabel('');
    setNewFileUrl('');
    setError('');
  };

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [asset, setAsset] = useState<CompressionOutcome | null>(null);
  const [rawText, setRawText] = useState('');
  const [defaultCompany, setDefaultCompany] = useState('');
  const [defaultCurrency, setDefaultCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [bulkFee, setBulkFee] = useState<number>(15);
  const [publishImmediately, setPublishImmediately] = useState(true);

  const [stagingRows, setStagingRows] = useState<StagingProductRow[]>([
    createEmptyRow('', 15),
  ]);

  const [processing, setProcessing] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [researchingId, setResearchingId] = useState<string | null>(null);
  const [photoResearch, setPhotoResearch] = useState<Record<string, PhotoResearchResult>>({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    setError('');
    setSuccessMsg('');
    setSourceFile(file);
    try {
      const outcome = await processCatalogUploadFile(file);
      setAsset(outcome);
      if (stagingRows.length === 1 && !stagingRows[0].name.trim()) {
        setStagingRows([
          {
            ...stagingRows[0],
            name: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
            imageUrl:
              outcome.kind === 'image_compressed' || outcome.kind === 'svg_vector_optimized'
                ? outcome.dataUrl
                : undefined,
            assetKind: outcome.kind,
            photoSourceNote: outcome.summary,
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses file katalog.');
    } finally {
      setProcessing(false);
    }
  };

  const handleAiExtractAll = async () => {
    if (!sourceFile && !rawText.trim()) {
      setError('Upload file katalog (gambar/PDF) atau tempel teks pricelist terlebih dahulu.');
      return;
    }
    setExtracting(true);
    setError('');
    setSuccessMsg('');
    try {
      let base64Data = '';
      let mimeType = '';
      if (sourceFile) {
        if (sourceFile.type === 'image/svg+xml' || sourceFile.name.toLowerCase().endsWith('.svg')) {
          throw new Error(
            'Ekstraksi AI otomatis mendukung JPG, PNG, WebP, dan PDF. Untuk SVG vektor, tempel daftar teks atau tambah baris manual.'
          );
        }
        base64Data = await fileToBase64(sourceFile);
        mimeType =
          sourceFile.type ||
          (sourceFile.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
      }

      const authHeaders = await getFirebaseAuthHeaders();
      const resp = await fetch('/api/catalog/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          mimeType: mimeType || undefined,
          base64Data: base64Data || undefined,
          fileName: sourceFile?.name,
          rawText: rawText.trim() || undefined,
          defaultCompany: defaultCompany.trim() || undefined,
          defaultCurrency,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Gagal mendeteksi produk dari katalog.');
      }

      const detected = Array.isArray(data.products) ? data.products : [];
      if (detected.length === 0) {
        setError('AI tidak menemukan daftar produk yang jelas. Anda dapat menambah baris manual.');
        return;
      }

      if (data.detectedCompany && !defaultCompany.trim()) {
        setDefaultCompany(String(data.detectedCompany));
      }

      const mapped: StagingProductRow[] = detected.map((p: Record<string, unknown>, idx: number) => {
        const specs = Array.isArray(p.specifications)
          ? p.specifications.map((s) => String(s)).filter(Boolean)
          : [];
        return {
          tempId: `EXT-${Date.now().toString(36)}-${idx}`,
          selected: true,
          division: 'fmcg',
          supplierCompany: String(p.supplierCompany || data.detectedCompany || defaultCompany || 'Mitra Supplier'),
          productCategory: String(p.productCategory || 'Produk Umum'),
          name: String(p.name || `Produk #${idx + 1}`),
          summary: String(p.summary || ''),
          specsText: specs.join('\n'),
          unit: String(p.unit || 'pcs'),
          moqLabel: String(p.moqLabel || 'Hubungi Admin'),
          currency: p.currency === 'USD' ? 'USD' : 'IDR',
          supplierBasePrice: Number(p.supplierBasePrice) > 0 ? Number(p.supplierBasePrice) : 0,
          feePercent: bulkFee,
          stockStatus: 'in_stock',
          imageUrl:
            asset && (asset.kind === 'image_compressed' || asset.kind === 'svg_vector_optimized')
              ? asset.dataUrl
              : undefined,
          assetKind: asset ? asset.kind : 'seeded',
          suggestedPhotoQuery: String(p.suggestedPhotoQuery || ''),
          confidenceNote: String(p.confidenceNote || ''),
        };
      });

      setStagingRows(mapped);
      setSuccessMsg(
        `AI mendeteksi ${mapped.length} produk dari katalog! Silakan periksa/edit harga modal, fee %, foto, dan spek sebelum menerbitkan.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menjalankan ekstraksi katalog.');
    } finally {
      setExtracting(false);
    }
  };

  const updateRow = (tempId: string, patch: Partial<StagingProductRow>) => {
    setStagingRows((prev) =>
      prev.map((row) => (row.tempId === tempId ? { ...row, ...patch } : row))
    );
  };

  const removeRow = (tempId: string) => {
    setStagingRows((prev) => (prev.length > 1 ? prev.filter((r) => r.tempId !== tempId) : prev));
  };

  const handleApplyBulkFee = () => {
    setStagingRows((prev) => prev.map((r) => ({ ...r, feePercent: bulkFee })));
  };

  const handleRowPhotoUpload = async (tempId: string, file?: File) => {
    if (!file) return;
    try {
      const compressed = await processCatalogUploadFile(file);
      if (compressed.kind === 'pdf_vector_preserved') {
        setError('Untuk foto thumbnail produk, pilih JPG, PNG, WebP, atau SVG vektor.');
        return;
      }
      updateRow(tempId, {
        imageUrl: compressed.dataUrl,
        assetKind: compressed.kind,
        photoSourceNote: `${compressed.summary} (${formatBytes(compressed.originalBytes)} → ${formatBytes(compressed.outputBytes)})`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengompres foto produk.');
    }
  };

  const handleResearchPhoto = async (row: StagingProductRow) => {
    if (!row.name.trim()) {
      setError('Isi nama produk dulu sebelum mencari referensi foto.');
      return;
    }
    setResearchingId(row.tempId);
    setError('');
    try {
      const authHeaders = await getFirebaseAuthHeaders();
      const resp = await fetch('/api/catalog/research-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          productName: row.name,
          supplierCompany: row.supplierCompany,
          productCategory: row.productCategory,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Gagal mencari referensi foto.');
      }
      setPhotoResearch((prev) => ({
        ...prev,
        [row.tempId]: {
          summary: String(data.summary || ''),
          sources: Array.isArray(data.sources) ? data.sources : [],
        },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pencarian referensi gagal.');
    } finally {
      setResearchingId(null);
    }
  };

  const handlePublishSelected = () => {
    const selected = stagingRows.filter((r) => r.selected && r.name.trim());
    if (selected.length === 0) {
      setError('Pilih minimal 1 baris produk yang memiliki nama untuk diterbitkan.');
      return;
    }

    for (const row of selected) {
      const pricing = calculatePublicPrice(row.supplierBasePrice, row.feePercent, row.currency);
      const specs = row.specsText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);
      const company = row.supplierCompany.trim() || defaultCompany.trim() || 'Mitra Supplier COMOVIA';
      const cat = row.productCategory.trim() || row.division.toUpperCase();

      onPublishItem({
        division: row.division,
        isCoreFocus: row.division === 'commodities',
        supplierCompany: company,
        productCategory: cat,
        categoryLabel: `${company} · ${cat}`,
        name: row.name.trim(),
        summary:
          row.summary.trim() ||
          'Produk dari katalog mitra terverifikasi COMOVIA® siap dipesan melalui Admin.',
        specifications: specs.length > 0 ? specs : undefined,
        photoSourceNote: row.photoSourceNote || asset?.summary,
        unit: row.unit.trim() || 'pcs',
        moqLabel: row.moqLabel.trim() || 'Hubungi Admin',
        originOrVendor: company,
        currency: row.currency,
        supplierBasePrice: pricing.baseCost,
        feePercent: pricing.feePercent,
        publicPrice: pricing.publicPrice,
        stockStatus: row.stockStatus,
        publishedToPublic: publishImmediately,
        imageUrl: row.imageUrl,
        pdfAssetUrl: asset && asset.kind === 'pdf_vector_preserved' ? asset.dataUrl : undefined,
        assetKind: row.assetKind || (asset ? asset.kind : 'seeded'),
        assetFileName: asset?.fileName,
        compressionNote: asset?.summary,
        vectorSafe: asset?.vectorSafe,
        source: 'supplier_upload',
      });
    }

    setSuccessMsg(
      publishImmediately
        ? `${selected.length} produk berhasil diterbitkan ke menu publik (${selected[0].supplierCompany || 'Multi-Divisi'})!`
        : `${selected.length} produk tersimpan sebagai draft internal.`
    );
    setStagingRows([createEmptyRow(defaultCompany, bulkFee)]);
    setRawText('');
    setError('');
  };

  const selectedCount = stagingRows.filter((r) => r.selected && r.name.trim()).length;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#0E1525]/10 pb-5">
        <p className="text-xs font-medium text-[#7A1F33]">{wt.catalogUpload.eyebrow}</p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
          {wt.catalogUpload.title}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#475569]">{wt.catalogUpload.subtitle}</p>
      </div>

      {/* Step 1: Upload Source File or Paste Text + AI Extract */}
      <section className="rounded-sm border border-[#0E1525]/12 bg-white p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-3">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed border-[#0E1525]/25 bg-[#FAF9F6] px-4 py-6 text-center transition-colors hover:border-[#7A1F33]">
              <UploadCloud className="h-7 w-7 text-[#7A1F33]" />
              <span className="mt-2 text-xs font-semibold text-[#0B1220]">
                {processing ? 'Memproses & mengompres file…' : wt.catalogUpload.dropTitle}
              </span>
              <span className="mt-1 text-[11px] text-[#64748B]">{wt.catalogUpload.dropHint}</span>
              <input
                type="file"
                accept="image/*,.svg,application/pdf,.pdf"
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>

            {asset && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                <div className="flex items-start gap-2 min-w-0">
                  {asset.kind === 'pdf_vector_preserved' ? (
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1F33]" />
                  ) : (
                    <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{asset.fileName}</p>
                    <p className="font-mono text-[11px] tabular-nums">
                      {formatBytes(asset.originalBytes)} → {formatBytes(asset.outputBytes)}
                      {asset.savedPercent > 0 ? ` (hemat ${asset.savedPercent}%)` : ''}
                      {asset.vectorSafe ? ' · Vektor Utuh' : ''}
                    </p>
                  </div>
                </div>
                {(asset.kind === 'image_compressed' || asset.kind === 'svg_vector_optimized') && (
                  <img
                    src={asset.dataUrl}
                    alt="Preview katalog"
                    className="h-12 w-12 rounded-sm border border-emerald-200 bg-white object-cover"
                  />
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-medium text-[#0E1525]">
                  {wt.catalogUpload.supplierCompany} (Default)
                </label>
                <input
                  value={defaultCompany}
                  onChange={(e) => setDefaultCompany(e.target.value)}
                  placeholder="Contoh: PT. Mayora Indah Tbk"
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 focus:border-[#7A1F33] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-[#0E1525]">Mata Uang Default</label>
                <select
                  value={defaultCurrency}
                  onChange={(e) => setDefaultCurrency(e.target.value as 'IDR' | 'USD')}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-white px-3 py-2"
                >
                  <option value="IDR">IDR (Rupiah)</option>
                  <option value="USD">USD (Dollar)</option>
                </select>
              </div>
            </div>

            <textarea
              rows={3}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={wt.catalogUpload.pasteTextPlaceholder}
              className="w-full rounded-sm border border-[#0E1525]/20 px-3 py-2 focus:border-[#7A1F33] focus:outline-none"
            />

            <button
              type="button"
              onClick={handleAiExtractAll}
              disabled={extracting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B1220] px-4 py-2.5 text-xs font-semibold text-[#DAC088] hover:bg-[#1E293B] disabled:opacity-60"
            >
              {extracting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{wt.catalogUpload.aiExtracting}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{wt.catalogUpload.aiExtractBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-sm border border-[#7A1F33]/30 bg-[#7A1F33]/5 px-4 py-2.5 text-xs font-medium text-[#7A1F33]">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Step 2: Editable Multi-Product Staging Queue + Live Inventory */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="space-y-4 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#C5A25D]/45 bg-[#FAF8F4] px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#9B7B3A]" />
              <span className="font-semibold text-[#0B1220]">
                {wt.catalogUpload.bulkFeeLabel}:
              </span>
              <input
                type="number"
                min={0}
                max={300}
                step="0.5"
                value={bulkFee}
                onChange={(e) => setBulkFee(Number(e.target.value) || 0)}
                className="w-20 rounded-sm border border-[#0E1525]/20 bg-white px-2 py-1 font-mono tabular-nums"
              />
              <span className="text-[#475569]">%</span>
              <button
                type="button"
                onClick={handleApplyBulkFee}
                className="rounded-sm bg-[#0B1220] px-3 py-1 font-semibold text-white hover:bg-[#1E293B]"
              >
                {wt.catalogUpload.applyFeeAll}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStagingRows((prev) => [...prev, createEmptyRow(defaultCompany, bulkFee)])}
              className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/20 bg-white px-3 py-1 font-semibold text-[#0B1220] hover:bg-[#F5F6F8]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{wt.catalogUpload.addManualRow}</span>
            </button>
          </div>

          <div className="space-y-4">
            {stagingRows.map((row, idx) => {
              const pricing = calculatePublicPrice(row.supplierBasePrice, row.feePercent, row.currency);
              const research = photoResearch[row.tempId];
              return (
                <article
                  key={row.tempId}
                  className={`rounded-sm border bg-white p-4 space-y-3 text-xs ${
                    row.selected ? 'border-[#0E1525]/15' : 'border-[#0E1525]/10 opacity-60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E1525]/8 pb-2.5">
                    <label className="inline-flex items-center gap-2 font-semibold text-[#0B1220]">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        onChange={(e) => updateRow(row.tempId, { selected: e.target.checked })}
                        className="h-4 w-4 accent-[#7A1F33]"
                      />
                      <span>Produk #{idx + 1}</span>
                      {row.confidenceNote && (
                        <span className="font-normal text-[11px] text-[#9B7B3A]">
                          · {row.confidenceNote}
                        </span>
                      )}
                    </label>
                    <button
                      type="button"
                      onClick={() => removeRow(row.tempId)}
                      title="Hapus baris"
                      className="rounded-sm p-1 text-[#7A1F33] hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    {/* Photo Thumbnail & Actions */}
                    <div className="sm:col-span-3 space-y-2">
                      <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-sm border border-[#0E1525]/12 bg-[#FAF9F6]">
                        {row.imageUrl ? (
                          <img
                            src={row.imageUrl}
                            alt={row.name || 'Preview produk'}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-7 w-7 text-[#94A3B8]" />
                        )}
                      </div>
                      <label className="block cursor-pointer rounded-sm border border-[#0E1525]/20 bg-white px-2 py-1.5 text-center text-[11px] font-medium text-[#0B1220] hover:bg-[#F5F6F8]">
                        {wt.catalogUpload.uploadPhotoBtn}
                        <input
                          type="file"
                          accept="image/*,.svg"
                          className="sr-only"
                          onChange={(e) => handleRowPhotoUpload(row.tempId, e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleResearchPhoto(row)}
                        disabled={researchingId === row.tempId}
                        className="inline-flex w-full items-center justify-center gap-1 rounded-sm bg-[#FAF8F4] border border-[#C5A25D]/50 px-2 py-1.5 text-[11px] font-medium text-[#7A1F33] hover:bg-[#F5EFE2]"
                      >
                        {researchingId === row.tempId ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Search className="h-3 w-3" />
                        )}
                        <span>{wt.catalogUpload.researchPhotoBtn}</span>
                      </button>
                    </div>

                    {/* Editable Metadata & Pricing */}
                    <div className="sm:col-span-9 space-y-2.5">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <div>
                          <label className="block text-[11px] font-medium text-[#475569]">
                            {wt.catalogUpload.supplierCompany}
                          </label>
                          <input
                            value={row.supplierCompany}
                            onChange={(e) => updateRow(row.tempId, { supplierCompany: e.target.value })}
                            placeholder="Mis. PT. Mayora Indah Tbk"
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/20 px-2.5 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#475569]">
                            {wt.catalogUpload.productCategory}
                          </label>
                          <input
                            value={row.productCategory}
                            onChange={(e) => updateRow(row.tempId, { productCategory: e.target.value })}
                            placeholder="Mis. Biscuits & Wafer"
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/20 px-2.5 py-1.5"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#475569]">
                            Divisi Publik
                          </label>
                          <select
                            value={row.division}
                            onChange={(e) =>
                              updateRow(row.tempId, { division: e.target.value as MarketDivision })
                            }
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/20 bg-white px-2 py-1.5"
                          >
                            <option value="fmcg">FMCG & Produk Jadi</option>
                            <option value="commodities">Commodities ★</option>
                            <option value="tech">Tech & Digital</option>
                            <option value="future">Ekspansi Mendatang</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-medium text-[#475569]">
                            {wt.catalogUpload.productName} *
                          </label>
                          <input
                            value={row.name}
                            onChange={(e) => updateRow(row.tempId, { name: e.target.value })}
                            placeholder="Nama produk lengkap"
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/20 px-2.5 py-1.5 font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#475569]">
                            Status Stok
                          </label>
                          <select
                            value={row.stockStatus}
                            onChange={(e) =>
                              updateRow(row.tempId, { stockStatus: e.target.value as StockStatus })
                            }
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/20 bg-white px-2 py-1.5"
                          >
                            <option value="in_stock">{wt.catalogUpload.statusInStock}</option>
                            <option value="low_stock">{wt.catalogUpload.statusLowStock}</option>
                            <option value="out_of_stock">{wt.catalogUpload.statusOutOfStock}</option>
                          </select>
                        </div>
                      </div>

                      {/* Pricing Strip (Base Cost -> Fee % -> Public Price) */}
                      <div className="grid grid-cols-2 gap-2.5 rounded-sm bg-[#FAF8F4] p-2.5 sm:grid-cols-5">
                        <div>
                          <label className="block text-[10px] text-[#64748B]">Mata Uang</label>
                          <select
                            value={row.currency}
                            onChange={(e) =>
                              updateRow(row.tempId, { currency: e.target.value as 'IDR' | 'USD' })
                            }
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/15 bg-white px-1.5 py-1 text-[11px]"
                          >
                            <option value="IDR">IDR</option>
                            <option value="USD">USD</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#64748B]">
                            {wt.catalogUpload.basePrice}
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={row.supplierBasePrice}
                            onChange={(e) =>
                              updateRow(row.tempId, {
                                supplierBasePrice: Number(e.target.value) || 0,
                              })
                            }
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/15 bg-white px-2 py-1 font-mono text-[11px] tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#64748B]">
                            {wt.catalogUpload.feePercent}
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={300}
                            step="0.5"
                            value={row.feePercent}
                            onChange={(e) =>
                              updateRow(row.tempId, { feePercent: Number(e.target.value) || 0 })
                            }
                            className="mt-0.5 w-full rounded-sm border border-[#0E1525]/15 bg-white px-2 py-1 font-mono text-[11px] tabular-nums"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-[10px] text-[#64748B]">
                            {wt.catalogUpload.publicPrice} (Tampil Publik)
                          </label>
                          <p className="mt-1 font-mono text-sm font-bold text-[#7A1F33] tabular-nums">
                            {formatMoney(pricing.publicPrice, row.currency)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <input
                          value={row.unit}
                          onChange={(e) => updateRow(row.tempId, { unit: e.target.value })}
                          placeholder="Satuan (mis. karton 24 pcs)"
                          className="w-full rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5"
                        />
                        <input
                          value={row.moqLabel}
                          onChange={(e) => updateRow(row.tempId, { moqLabel: e.target.value })}
                          placeholder="MOQ (mis. Min. 5 karton)"
                          className="w-full rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={row.specsText}
                        onChange={(e) => updateRow(row.tempId, { specsText: e.target.value })}
                        placeholder={wt.catalogUpload.specsLabel}
                        className="w-full rounded-sm border border-[#0E1525]/15 px-2.5 py-1.5"
                      />

                      {research && (
                        <div className="rounded-sm border border-[#C5A25D]/40 bg-[#FAF8F4] p-2.5 text-[11px] space-y-1.5">
                          <p className="font-semibold text-[#0B1220]">
                            Hasil Referensi Google Search (Hak cipta tetap terjaga):
                          </p>
                          <p className="text-[#334155] whitespace-pre-line">{research.summary}</p>
                          {research.sources.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {research.sources.map((s) => (
                                <a
                                  key={s.url}
                                  href={s.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-sm border border-[#0E1525]/15 bg-white px-2 py-0.5 text-[#7A1F33] hover:underline"
                                >
                                  <span className="max-w-[180px] truncate">{s.title || s.url}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 rounded-sm border border-[#0E1525]/12 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-2 text-xs text-[#0E1525]">
              <input
                type="checkbox"
                checked={publishImmediately}
                onChange={(e) => setPublishImmediately(e.target.checked)}
                className="h-4 w-4 accent-[#7A1F33]"
              />
              <span>Otomatis tayangkan ke laman publik (harga modal tetap tersembunyi)</span>
            </label>
            <button
              type="button"
              onClick={handlePublishSelected}
              className="rounded-sm bg-[#7A1F33] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#932A41] transition-colors"
            >
              {wt.catalogUpload.publishAllBtn} ({selectedCount})
            </button>
          </div>
        </section>

        {/* Live Published Inventory & Quick Stock Switcher */}
        <aside className="xl:col-span-4">
          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-5">
            <h2 className="text-sm font-semibold text-[#0B1220]">
              {wt.catalogUpload.existingTitle} ({items.length})
            </h2>
            <p className="mt-1 text-[11px] text-[#64748B]">{wt.catalogUpload.existingSubtitle}</p>

            <ul className="clean-scroll mt-4 max-h-[680px] space-y-3 overflow-y-auto pr-1">
              {items.map((item) => {
                const sc = getStockCopy(item.stockStatus);
                return (
                  <li
                    key={item.recordId}
                    className="rounded-sm border border-[#0E1525]/10 bg-[#FAF9F6] p-3 text-xs space-y-2"
                  >
                    <div className="flex items-start gap-2.5">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-11 w-11 shrink-0 rounded-sm border border-[#0E1525]/10 object-cover bg-white"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-[#0B1220]">{item.name}</p>
                        <p className="truncate text-[11px] text-[#64748B]">
                          {item.supplierCompany || item.originOrVendor}
                        </p>
                        <p className="truncate text-[10px] text-[#9B7B3A]">
                          {item.productCategory || item.categoryLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onTogglePublish(item.recordId)}
                          title={item.publishedToPublic ? 'Sembunyikan' : 'Tayangkan'}
                          className="rounded-sm border border-[#0E1525]/15 bg-white p-1"
                        >
                          {item.publishedToPublic ? (
                            <Eye className="h-3.5 w-3.5 text-emerald-700" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-[#94A3B8]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openMediaEditor(item)}
                          title="Kelola Foto, Video & File"
                          className="rounded-sm border border-[#0E1525]/15 bg-white p-1 text-[#0B1220] hover:bg-[#FAF8F4]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.recordId)}
                          title="Hapus item"
                          className="rounded-sm border border-[#0E1525]/15 bg-white p-1 text-[#7A1F33] hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {(item.videoUrl || (item.mediaFiles && item.mediaFiles.length > 0)) && (
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#475569]">
                        {item.videoUrl && (
                          <span className="inline-flex items-center gap-1">
                            <Video className="h-3 w-3 text-[#7A1F33]" /> Video
                          </span>
                        )}
                        {item.mediaFiles && item.mediaFiles.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Paperclip className="h-3 w-3 text-[#9B7B3A]" /> {item.mediaFiles.length} file
                          </span>
                        )}
                      </div>
                    )}

                    {editingItemId === item.recordId && (
                      <div className="space-y-2 rounded-sm border border-[#C5A25D]/40 bg-white p-2.5 text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#0B1220]">Media &amp; File Katalog</span>
                          <button type="button" onClick={() => setEditingItemId(null)} aria-label="Tutup editor media">
                            <X className="h-3.5 w-3.5 text-[#64748B]" />
                          </button>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] text-[#64748B]">Foto Produk (URL atau Upload)</label>
                          <div className="flex gap-1.5">
                            <input
                              value={editImageUrl}
                              onChange={(e) => setEditImageUrl(e.target.value)}
                              placeholder="https://... atau /assets/..."
                              className="min-w-0 flex-1 rounded-sm border border-[#0E1525]/20 px-2 py-1 font-mono text-[10px]"
                            />
                            {editImageUrl && (
                              <button
                                type="button"
                                onClick={() => setEditImageUrl('')}
                                className="rounded-sm border border-rose-300 px-1.5 text-[10px] text-rose-700"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                          <label className="inline-block cursor-pointer text-[10px] font-semibold text-[#7A1F33] underline">
                            Ganti dari perangkat
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => void handleUploadReplacementPhoto(e.target.files?.[0])}
                            />
                          </label>
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#64748B]">URL Video Produk</label>
                          <div className="flex gap-1.5">
                            <input
                              value={editVideoUrl}
                              onChange={(e) => setEditVideoUrl(e.target.value)}
                              placeholder="https://... (.mp4 / YouTube)"
                              className="min-w-0 flex-1 rounded-sm border border-[#0E1525]/20 px-2 py-1 font-mono text-[10px]"
                            />
                            {editVideoUrl && (
                              <button
                                type="button"
                                onClick={() => setEditVideoUrl('')}
                                className="rounded-sm border border-rose-300 px-1.5 text-[10px] text-rose-700"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#64748B]">URL PDF Katalog</label>
                          <input
                            value={editPdfUrl}
                            onChange={(e) => setEditPdfUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full rounded-sm border border-[#0E1525]/20 px-2 py-1 font-mono text-[10px]"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] text-[#64748B]">Lampiran File Lainnya</label>
                          {editFiles.map((f) => (
                            <div key={f.id} className="flex items-center justify-between gap-1 text-[10px]">
                              <span className="truncate">{f.name}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditFiles((prev) => prev.filter((x) => x.id !== f.id))
                                }
                                className="text-rose-700"
                              >
                                Hapus
                              </button>
                            </div>
                          ))}
                          <div className="flex gap-1">
                            <input
                              value={newFileLabel}
                              onChange={(e) => setNewFileLabel(e.target.value)}
                              placeholder="Label"
                              className="w-1/3 rounded-sm border border-[#0E1525]/20 px-1.5 py-0.5 text-[10px]"
                            />
                            <input
                              value={newFileUrl}
                              onChange={(e) => setNewFileUrl(e.target.value)}
                              placeholder="https://..."
                              className="min-w-0 flex-1 rounded-sm border border-[#0E1525]/20 px-1.5 py-0.5 font-mono text-[10px]"
                            />
                            <button
                              type="button"
                              onClick={handleAddAttachmentFile}
                              className="rounded-sm bg-[#0B1220] px-2 py-0.5 text-[10px] text-white"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingItemId(null)}
                            className="rounded-sm border border-[#0E1525]/15 px-2.5 py-1 text-[10px]"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveMediaEdit(item.recordId)}
                            className="rounded-sm bg-[#7A1F33] px-2.5 py-1 text-[10px] font-semibold text-white"
                          >
                            Simpan Media
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                      <span className="text-[#475569]">
                        Modal {formatMoney(item.supplierBasePrice, item.currency)} + {item.feePercent}%
                      </span>
                      <span className="font-bold text-[#7A1F33]">
                        Publik{' '}
                        {item.publicPrice > 0
                          ? formatMoney(item.publicPrice, item.currency)
                          : 'Inquiry'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[11px] text-[#475569]">{sc.labelId}</span>
                      <select
                        aria-label={`Status stok ${item.name}`}
                        value={item.stockStatus}
                        onChange={(e) =>
                          onUpdateItemStock(item.recordId, e.target.value as StockStatus)
                        }
                        className="rounded-sm border border-[#0E1525]/20 bg-white px-2 py-1 text-[11px]"
                      >
                        <option value="in_stock">{wt.catalogUpload.statusInStock}</option>
                        <option value="low_stock">{wt.catalogUpload.statusLowStock}</option>
                        <option value="out_of_stock">{wt.catalogUpload.statusOutOfStock}</option>
                      </select>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};
