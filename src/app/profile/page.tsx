"use client";
import { useEffect, useState } from "react";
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
  pin: string; // not stored; only for encryption input
};

const emptyProfile: Profile = {
  name: "",
  age: undefined,
  bloodType: "",
  allergies: "",
  conditions: "",
  contacts: [{ name: "", phone: "" }],
  pin: ""
};

export default function ProfilePage() {
  const { t } = useTranslation();
  const { profileCipher, setProfileCipher, setPinHash, pinHash } = useStore();
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [pinInput, setPinInput] = useState("");

  // If we have cipher saved, prompt PIN to decrypt
  useEffect(() => {
    if (profileCipher && !profile.name) {
      // show quick PIN prompt
      const ask = async () => {
        const pin = prompt(t("profile.enterPIN") as string) || "";
        if (!pin) return;
        try {
          const data = await decryptProfile(profileCipher, pin);
          setPinInput(pin);
          setProfile({ ...data, pin: "" });
          setPinHash(await hashPIN(pin));
        } catch (e) {
          alert(t("profile.badPIN") as string);
        }
      };
      ask();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileCipher]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    const pin = profile.pin || pinInput;
    if (!pin) {
      alert(t("profile.needPIN") as string);
      return;
    }
    const { pin: _omit, ...rest } = profile;
    const cipher = await encryptProfile(rest, pin);
    setProfileCipher(cipher);
    setPinHash(await hashPIN(pin));
    alert(t("profile.saved") as string);
    setProfile(p => ({ ...p, pin: "" }));
  }

  function updateContact(i: number, field: "name"|"phone", v: string) {
    setProfile(p => {
      const contacts = [...p.contacts];
      contacts[i] = { ...contacts[i], [field]: v };
      return { ...p, contacts };
    });
  }

  return (
    <div className="py-4 space-y-4">
      <h1 className="text-xl font-semibold">{t("profile.title")}</h1>
      <form onSubmit={onSave} className="space-y-3">
        <div className="card grid grid-cols-2 gap-3">
          <label className="col-span-2 text-sm">{t("profile.name")}
            <input className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.name} onChange={e => setProfile(p => ({...p, name: e.target.value}))} required />
          </label>
          <label className="text-sm">{t("profile.age")}
            <input type="number" className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.age ?? ""} onChange={e => setProfile(p => ({...p, age: e.target.value ? parseInt(e.target.value) : undefined}))} />
          </label>
          <label className="text-sm">{t("profile.blood")}
            <input className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.bloodType} onChange={e => setProfile(p => ({...p, bloodType: e.target.value}))} />
          </label>
          <label className="col-span-2 text-sm">{t("profile.allergies")}
            <input className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.allergies} onChange={e => setProfile(p => ({...p, allergies: e.target.value}))} />
          </label>
          <label className="col-span-2 text-sm">{t("profile.conditions")}
            <input className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              value={profile.conditions} onChange={e => setProfile(p => ({...p, conditions: e.target.value}))} />
          </label>
        </div>

        <div className="card space-y-2">
          <div className="font-medium">{t("profile.contacts")}</div>
          {profile.contacts.map((c, i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <input className="rounded-lg bg-neutral-800 p-2" placeholder={t("profile.contactName") as string}
                value={c.name} onChange={e => updateContact(i, "name", e.target.value)} />
              <input className="rounded-lg bg-neutral-800 p-2" placeholder={t("profile.contactPhone") as string}
                value={c.phone} onChange={e => updateContact(i, "phone", e.target.value)} />
            </div>
          ))}
          <button type="button" className="button px-3 py-2 bg-neutral-800 rounded-lg"
            onClick={() => setProfile(p => ({...p, contacts: [...p.contacts, {name:"", phone:""}]}))}>
            {t("profile.addContact")}
          </button>
        </div>

        <div className="card space-y-2">
          <label className="text-sm">{t("profile.pinLabel")}
            <input type="password" className="w-full mt-1 rounded-lg bg-neutral-800 p-2"
              placeholder="****"
              value={profile.pin}
              onChange={e => setProfile(p => ({...p, pin: e.target.value}))}
            />
          </label>
          <div className="text-xs text-neutral-400">{t("profile.pinHint")}</div>
          <button className="button rounded-xl bg-brand-red text-white py-2">{t("profile.save")}</button>
        </div>
      </form>

      {pinHash && (
        <div className="text-xs text-neutral-500">{t("profile.pinSet")}</div>
      )}
    </div>
  );
}
