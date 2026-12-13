import { Camera, Flag, ImagePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import Button from "../ui/Button";

interface Props {
  slug: string;
  busy: boolean;
  /** Errore dell'ultimo tentativo (mostrato qui, sopra ai pulsanti) */
  error?: string | null;
  onConfirm: (file: File | null) => void;
  onClose: () => void;
  /** Foto già pronta (scatto della Fotocamera con "USA COME PROVA") */
  initialFile?: File | null;
}

/**
 * Conferma "missione compiuta". La foto è facoltativa: il pulsante oro conclude sempre,
 * con o senza foto. Centrato e scorrevole, così i pulsanti non finiscono sotto le barre del browser.
 */
export default function ProofDialog({
  slug,
  busy,
  error,
  onConfirm,
  onClose,
  initialFile = null,
}: Props) {
  const [file, setFile] = useState<File | null>(initialFile);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const photoBtn =
    "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border border-line bg-navy-700 px-3 font-display text-base font-bold uppercase tracking-[0.06em] hover:border-pink";

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-3"
      onClick={() => !busy && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="proof-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in relative max-h-[calc(100dvh-24px)] w-full max-w-md overflow-y-auto rounded-sm border border-line border-t-[3px] border-t-gold bg-navy-800 text-ink"
      >
        <div className="p-5 pb-3">
          <button
            type="button"
            aria-label="Chiudi"
            onClick={onClose}
            disabled={busy}
            className="absolute right-3 top-3 text-muted hover:text-ink"
          >
            <X size={18} aria-hidden />
          </button>
          <p className="font-display text-sm font-bold uppercase tracking-[0.08em] text-gold">
            Ultimo passo
          </p>
          <h2
            id="proof-title"
            className="mt-1 font-display text-3xl font-extrabold uppercase leading-none"
          >
            Missione compiuta?
          </h2>

          <p className="field-label mt-4">Foto prova · facoltativa</p>
          {preview ? (
            <div className="relative mt-1.5">
              <img
                src={preview}
                alt="Anteprima foto prova"
                className="max-h-48 w-full rounded-sm object-cover"
              />
              <button
                type="button"
                onClick={() => setFile(null)}
                disabled={busy}
                className="absolute right-2 top-2 rounded-sm bg-navy-900/85 px-2 py-1 text-xs text-ink"
              >
                Togli foto
              </button>
            </div>
          ) : (
            <>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <label className={photoBtn}>
                  <ImagePlus size={18} aria-hidden /> Carica foto
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      setFile(e.target.files?.[0] ?? null);
                      e.target.value = "";
                    }}
                  />
                </label>
                <Link to={`/fotocamera?missione=${slug}`} className={photoBtn}>
                  <Camera size={18} aria-hidden /> Fotocamera
                </Link>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                Se la aggiungi la vedrete solo tu e chi ti ha dato la missione.
              </p>
            </>
          )}
          {error && (
            <p
              role="alert"
              className="mt-3 rounded-sm border-l-4 border-red bg-red/10 px-3 py-2 text-sm text-ink"
            >
              {error}
            </p>
          )}
        </div>

        <div className="sticky bottom-0 flex flex-col gap-2 border-t border-line bg-navy-800 p-5 pt-3">
          <Button
            block
            className="!bg-gold !text-navy-900 hover:!brightness-110"
            disabled={busy}
            onClick={() => onConfirm(file)}
            icon={<Flag size={18} aria-hidden />}
          >
            {busy
              ? "Invio…"
              : file
                ? "Conferma con foto"
                : "Concludi senza foto"}
          </Button>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Annulla
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
