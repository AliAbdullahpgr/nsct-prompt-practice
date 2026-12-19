"use client";

import { useActionState } from "react";
import { saveProfile } from "@/app/actions";
import { InstitutionPicker } from "@/components/institution-picker";
import type { Institution } from "@/lib/students";

type Props = { name: string; institutions: Institution[]; institution: { id: number | null; name: string } };

export function ProfileForm({ name, institutions, institution }: Props) {
  const [state, action, isSaving] = useActionState(saveProfile, null);
  return (
    <form action={action} className="account profile-form">
      <label>
        Your full name
        <input name="name" autoComplete="name" required maxLength={80} defaultValue={name} />
        <small>Shown to the site admin with your results</small>
      </label>
      <div className="field">
        <label htmlFor="institution">Your university or institute</label>
        <InstitutionPicker institutions={institutions} initial={institution} />
        <small>Pick from the list of Multan institutions, or type yours if it isn&apos;t there</small>
      </div>
      {state?.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button className="button" disabled={isSaving}>
        {isSaving ? "Saving" : "Save and continue"}
      </button>
    </form>
  );
}
