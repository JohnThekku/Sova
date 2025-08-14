"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStore } from "@/lib/store";
import { encryptProfile, decryptProfile, hashPIN } from "@/lib/crypto";

type Profile = {
  name: string;
  age?: number;
  bloodType?: string;
  allergies?: string;
  conditions?: string;
  contacts: { name: string; phone: string }[];
  pin: string; // not stored; only used to encrypt on save
};

const emptyProfile: Profile = {
  name: "",
  age: undefined,
  bloodType: "",
  allergies: "",
  conditions: "",
  contacts: [{ name: "", phone: "" }],
  pin: "",
};

export default function ProfilePage() {
  const { t } = useTranslation();
  const {
    profileCipher,
    setProfileCipher,
    setPinHash,
    pinHash,
    authorities,
    setAuthorities,
  } = useStore();

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [pinInput, setPinInput] = useState("");

  // --- Ask for PIN exactly once; sanitize decrypted data ---
  const promptedOnceRef = useRef(false);
  useEffect(() => {
    if (!profileCipher) return;
    if (profile.name) return;
    if (promptedOnceRef.current) return;
    promptedOnceRef.current = true;

    (async () => {
      const pin = prompt(t("profile.enterPIN") as string) || "";
      if (!pin) {
        promptedOnceRef.current = false; // allow retry next visit
        return;
      }
      try {
        const raw = (await decryptProfile(profileCipher, pin)) as Profile;

        // remove empty contacts and cap to 10
        const cleanContacts = (raw.contacts || [])
          .filter((c) => (c.phone || "").trim().length > 0)
          .slice(0, 10);
        if (cleanContacts.length === 0) cleanContacts.push({ name: "", phone: "" });

        setPinInput(pin);
        setProfile({ ...raw, contacts: cleanContacts, pin: "" });
        setPinHash(await hashPIN(pin));
      } catch {
        alert(t("profile.badPIN") as string);
        promptedOnceRef.current = false; // allow retry
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileCipher, profile.name]);

  // ---- Contacts helpers ----
  function updateContact(i: number, field: "name" | "phone", v: string) {
    setProfile((p) => {
      const next = [...p.contacts];
      next[i] = { ...next[i], [field]: v };
      return { ...p, contacts: next };
    });
  }
  function addContact() {
    setProfile((p) => ({ ...p, contacts: [...p.contacts, { name: "", phone: "" }] }));
  }
  function removeContact(i: number) {
    setProfile((p) => ({ ...p, contacts: p.contacts.filter((_, idx) => idx !== i) }));
  }

  // ---- Authorities helpers ----
  function updateAuthority(i: number, field: "label" | "phone", v: string) {
    const list = [...(authorities || [])];
    // @ts-ignore
    list[i] = { ...(list[i] || { label: "", phone: "" }), [field]: v };
    setAuthorities(list);
  }
  function addAuthority() {
    setAuthorities([...(authorities || []), { label: "", phone: "" }]);
  }
  function removeAuthority(i: number) {
    setAuthorities((authorities || []).filter((_, idx) => idx !== i));
  }

  // ---- Save with validation rules ----
  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    const pin = profile.pin || pinInput;
    if (!pin) {
      alert(t("PIN is required") as string);
      return;
    }

    // Contacts: keep only rows with a phone; cap at 10
    const cleanContacts = profile.contacts
      .filter((c) => (c.phone || "").trim().length > 0)
      .slice(0, 10);

    // Authorities: must have at least one phone
    const hasAuthority = (authorities || []).some((a) => (a.phone || "").trim().length > 0);
    if (!hasAuthority) {
      alert(t("Atleast one authority is required") as string);
      return;
    }

    const payload: Omit<Profile, "pin"> = { ...profile, contacts: cleanContacts };
    const cipher = await encryptProfile(payload, pin);
    setProfileCipher(cipher);
    setPinHash(await hashPIN(pin));
    alert(t("profile.saved") as string);
    setProfile((p) => ({ ...p, pin: "" }));
  }

  // Button disabled logic
  const lastContactNeedsPhone =
    profile.contacts.length > 0 &&
    !(profile.contacts[profile.contacts.length - 1].phone || "").trim();
  const lastAuthorityNeedsPhone =
    (authorities || []).length > 0 &&
    !(((authorities || [])[authorities!.length - 1]?.phone || "").trim());

  return (
    <div className="py-4 space-y-4">
      <h1 className="text-xl font-semibold">{t("profile.title")}</h1>

      <form onSubmit={onSave} className="space-y-3">
        {/* Basic info */}
        <div className="card grid grid-cols-2 gap-3">
          <label className="col-span-2 text-sm">
            {t("profile.name")}
            <input
              className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </label>
          <label className="text-sm">
            {t("profile.age")}
            <input
              type="number"
              className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.age ?? ""}
              onChange={(e) =>
                setProfile((p) => ({
                  ...p,
                  age: e.target.value ? parseInt(e.target.value) : undefined,
                }))
              }
            />
          </label>
          <label className="text-sm">
            {t("profile.blood")}
            <input
              className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.bloodType}
              onChange={(e) => setProfile((p) => ({ ...p, bloodType: e.target.value }))}
            />
          </label>
          <label className="col-span-2 text-sm">
            {t("profile.allergies")}
            <input
              className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.allergies}
              onChange={(e) => setProfile((p) => ({ ...p, allergies: e.target.value }))}
            />
          </label>
          <label className="col-span-2 text-sm">
            {t("profile.conditions")}
            <input
              className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.conditions}
              onChange={(e) => setProfile((p) => ({ ...p, conditions: e.target.value }))}
            />
          </label>
        </div>

        {/* Contacts */}
        <div className="card space-y-2">
          <div className="font-medium">{t("profile.contacts")}</div>

          {profile.contacts.map((c, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input
                className="col-span-5 rounded-lg bg-neutral-800 p-2"
                placeholder={t("profile.contactName") as string}
                value={c.name}
                onChange={(e) => updateContact(i, "name", e.target.value)}
              />
              <input
                className="col-span-5 rounded-lg bg-neutral-800 p-2"
                placeholder={t("profile.contactPhone") as string}
                value={c.phone}
                onChange={(e) => updateContact(i, "phone", e.target.value)}
              />
              <button
                type="button"
                className="col-span-2 button rounded-lg bg-neutral-800 px-3 py-2"
                onClick={() => removeContact(i)}
              >
                {t("DEL")}
              </button>
            </div>
          ))}

          <button
            type="button"
            className="button px-3 py-2 rounded-lg bg-neutral-800
                       disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={profile.contacts.length >= 10 || lastContactNeedsPhone}
            onClick={addContact}
          >
            {t("profile.addContact")}
          </button>
          <div className="text-xs text-neutral-400">
            {t("Add up to 10 contacts")}
          </div>
        </div>

        {/* Authorities (country helplines) */}
        <div className="card space-y-2">
          <div className="font-medium">{t("Authorities")}</div>

          {(authorities || []).map((a, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input
                className="col-span-6 rounded-lg bg-neutral-800 p-2"
                placeholder={t("Authority Name") as string}
                value={a.label ?? ""}
                onChange={(e) => updateAuthority(i, "label", e.target.value)}
              />
              <input
                className="col-span-4 rounded-lg bg-neutral-800 p-2"
                placeholder={t("Phone") as string}
                value={a.phone ?? ""}
                onChange={(e) => updateAuthority(i, "phone", e.target.value)}
              />
              <button
                type="button"
                className="col-span-2 button rounded-lg bg-neutral-800 px-3 py-2
                           disabled:opacity-40 disabled:cursor-not-allowed"
                onClick={() => removeAuthority(i)}
                disabled={(authorities || []).length <= 1} // keep at least one visible
                title={(authorities || []).length <= 1 ? (t("profile.mustHaveOne") as string) : ""}
              >
                {t("DEL")}
              </button>
            </div>
          ))}

          <button
            type="button"
            className="button px-3 py-2 rounded-lg bg-neutral-800
                       disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={lastAuthorityNeedsPhone}
            onClick={addAuthority}
          >
            {t("Add Authority")}
          </button>
          <div className="text-xs text-neutral-400">
            {t("Add up to 10 authorities")}
          </div>
        </div>

        {/* PIN + Save */}
        <div className="card space-y-2">
          <label className="text-sm">
            {t("profile.pinLabel")}
            <input
              type="password"
              className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              placeholder="****"
              value={profile.pin}
              onChange={(e) => setProfile((p) => ({ ...p, pin: e.target.value }))}
            />
          </label>
          <div className="text-xs text-neutral-400">{t("profile.pinHint")}</div>
          <button className="button rounded-xl bg-brand-red text-white py-2">
            {t("profile.save")}
          </button>
        </div>
      </form>

      {pinHash && (
        <div className="text-xs text-neutral-500">
          {t("profile.pinSet")}
        </div>
      )}
    </div>
  );
}
