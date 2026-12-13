import { ChevronDown, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import {
  listProfiles,
  type PublicProfile,
} from "../../services/profileService";
import { isSupabaseConfigured } from "../../services/supabaseClient";
import FieldLabel from "../ui/FieldLabel";

interface Props {
  label: string;
  forLabel: string;
  assigneeId: string | null;
  myId?: string;
  maxLength: number;
  onChange: (forLabel: string, assigneeId: string | null) => void;
}

const FREE = "__free__";

/**
 * Campo "PER": menu a tendina con i profili registrati (la missione viene assegnata a
 * quell'account e gli arriva un'email) oppure "Scrivi un nome…" per un testo libero (es. "Lui").
 */
export default function RecipientField({
  label,
  forLabel,
  assigneeId,
  myId,
  maxLength,
  onChange,
}: Props) {
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);

  useEffect(() => {
    if (!isSupabaseConfigured || !myId) return;
    let cancelled = false;
    listProfiles(myId)
      .then((r) => !cancelled && setProfiles(r))
      .catch(() => !cancelled && setProfiles([]));
    return () => {
      cancelled = true;
    };
  }, [myId]);

  // un profilo scelto prima ma non più in elenco resta selezionabile
  const options =
    assigneeId && !profiles.some((p) => p.id === assigneeId)
      ? [{ id: assigneeId, nickname: forLabel }, ...profiles]
      : profiles;
  const value = assigneeId ?? FREE;

  return (
    <div className="min-w-0">
      <FieldLabel htmlFor="per">{label}</FieldLabel>
      <div className="flex gap-2">
        <div
          className={`relative flex h-12 min-w-0 flex-1 items-center rounded-sm border bg-navy-700 focus-within:border-pink ${assigneeId ? "border-pink" : "border-line"}`}
        >
          {assigneeId && (
            <UserCheck
              size={15}
              className="pointer-events-none absolute left-2.5 text-pink"
              aria-hidden
            />
          )}
          <select
            id="per"
            value={value}
            onChange={(e) => {
              const v = e.target.value;
              if (v === FREE) onChange("Lui", null);
              else
                onChange(
                  options
                    .find((p) => p.id === v)
                    ?.nickname.slice(0, maxLength) ?? "Lui",
                  v,
                );
            }}
            className={`h-full w-full min-w-0 appearance-none bg-transparent pr-8 text-ink focus:outline-none ${assigneeId ? "pl-8" : "pl-2.5"}`}
          >
            <option value={FREE}>Scrivi un nome…</option>
            {options.length > 0 && (
              <optgroup label="Profili registrati">
                {options.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nickname}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-2.5 text-muted"
            aria-hidden
          />
        </div>
        {!assigneeId && (
          <input
            aria-label="Nome del destinatario"
            value={forLabel}
            maxLength={maxLength}
            placeholder="Lui"
            autoComplete="off"
            onChange={(e) => onChange(e.target.value.slice(0, maxLength), null)}
            className="h-12 min-w-0 flex-1 rounded-sm border border-line bg-navy-700 px-2.5 text-ink focus:border-pink focus:outline-none"
          />
        )}
      </div>
      {assigneeId && (
        <p className="mt-1 text-xs text-muted">
          Gli arriva nel suo account e via email.
        </p>
      )}
    </div>
  );
}
