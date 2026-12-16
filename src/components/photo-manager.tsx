"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Photo = { id: string; url: string; isPublic: boolean; isMain: boolean; createdAt: string };

export default function PhotoManager() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("Photo uploads need the NestJS API connection.");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/profiles/me/photos`, { credentials: "include" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Photos could not be loaded.");
      setPhotos(result as Photo[]);
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Photos could not be loaded.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("Photo uploads need the NestJS API connection.");
    const file = new FormData(form).get("photo");
    if (!(file instanceof File) || file.size === 0) return setStatus("Choose a photo to upload.");
    if (file.size > 5 * 1024 * 1024) return setStatus("Photos must be 5 MB or smaller.");
    setBusy("upload");
    setStatus("");
    try {
      const data = new FormData();
      data.set("photo", file);
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/profiles/me/photos`, {
        method: "POST",
        credentials: "include",
        body: data,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Photo upload failed.");
      setPhotos((current) => [result as Photo, ...current]);
      form.reset();
      setStatus("Photo uploaded privately. Choose whether to share it on your profile.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Photo upload failed.");
    } finally {
      setBusy("");
    }
  }

  async function update(photo: Photo, changes: { isPublic?: boolean; isMain?: boolean }) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("Photo settings need the NestJS API connection.");
    setBusy(photo.id);
    setStatus("");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/profiles/me/photos/${photo.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Photo settings could not be saved.");
      const updated = result as Photo;
      setPhotos((current) => current.map((item) => item.id === photo.id ? updated : changes.isMain ? { ...item, isMain: false } : item));
      setStatus("Photo sharing settings saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Photo settings could not be saved.");
    } finally {
      setBusy("");
    }
  }

  async function remove(photo: Photo) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("Photo removal needs the NestJS API connection.");
    setBusy(photo.id);
    setStatus("");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/profiles/me/photos/${photo.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Photo could not be removed.");
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
      setStatus("Photo removed.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Photo could not be removed.");
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="dashboard-card photo-manager">
      <div className="dashboard-section-heading"><div><span className="eyebrow">On your terms</span><h3>Profile photos</h3></div><span className="visibility-pill">Private until shared</span></div>
      <p className="dashboard-empty">JPEG, PNG, or WebP up to 5 MB. New photos stay private until you choose to share them.</p>
      <form className="photo-upload-form" onSubmit={upload}><label className="sr-only" htmlFor="profile-photo">Choose profile photo</label><input id="profile-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required /><button className="button button-plum" type="submit" disabled={busy !== ""}>{busy === "upload" ? "Uploading…" : "Upload photo"} <span>↗</span></button></form>
      {status && <p className="form-status" role="status">{status}</p>}
      {photos.length > 0 && <div className="photo-grid">{photos.map((photo) => <article className="photo-item" key={photo.id}>
        <div className="photo-preview"><Image src={photo.url} alt={photo.isMain ? "Main profile photo" : "Additional profile photo"} fill sizes="160px" /></div>
        <label className="consent-check"><input type="checkbox" checked={photo.isPublic} disabled={busy !== ""} onChange={(event) => void update(photo, { isPublic: event.target.checked, isMain: event.target.checked ? photo.isMain : false })} /><span>Share publicly</span></label>
        <label className="consent-check"><input type="radio" name="main-photo" checked={photo.isMain} disabled={!photo.isPublic || busy !== ""} onChange={() => void update(photo, { isPublic: true, isMain: true })} /><span>Main profile photo</span></label>
        <button type="button" className="photo-remove" disabled={busy !== ""} onClick={() => void remove(photo)}>Remove photo</button>
      </article>)}</div>}
    </section>
  );
}
