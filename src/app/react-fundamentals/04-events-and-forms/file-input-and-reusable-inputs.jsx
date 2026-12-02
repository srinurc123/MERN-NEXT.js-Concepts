"use client";

// ============================================================
// A. CONCEPT NAME: File Input Handling & Reusable Form Inputs
// ============================================================

/*
B. WHAT IS IT?
1. **File Input (`<input type="file">`)**: In React, file inputs are ALWAYS
   **uncontrolled** (for browser security, JS cannot set `value` programmatically).
   You read selected files via `e.target.files[0]` and send them using `FormData`.
2. **Reusable Form Input**: Wrapping `<label>`, `<input>`, and error display in
   one clean `<FormField />` component so you don't repeat markup across 10 forms.

C. WHY DO WE NEED IT?
Profile avatar uploads, resume PDF uploads, and consistent accessible forms.

D. REAL-LIFE EXAMPLE
A reusable `<FormField>` is like a pre-printed form box (Label + Box + Red Error
Line) you stamp onto any page instead of drawing each box from scratch.

E. SYNTAX
<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
*/

// ============================================================
// F. EXAMPLES
// ============================================================
import React, { useEffect, useState } from "react";

// Example 1: Reusable Accessible Form Field Component
export function FormField({ label, id, error, ...inputProps }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <input id={id} {...inputProps} className="border px-2 py-1 rounded" />
      {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
    </div>
  );
}

// Example 2: Image File Upload with Size Validation & Safe Preview URL Cleanup
export function AvatarUploader() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > 2 * 1024 * 1024) {
      setError("File must be under 2 MB");
      return;
    }
    setError("");
    setFile(selected);
  }

  // Create & revoke temporary object URL cleanly so browser doesn't leak memory!
  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const [uploadStatus, setUploadStatus] = useState("");

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) return;
    const formData = new FormData();
    formData.append("avatar", file);
    // await fetch("/api/upload", { method: "POST", body: formData });
    // Note: Do NOT manually set Content-Type header when sending FormData!
    setUploadStatus(`Prepared FormData for ${file.name} (${Math.round(file.size / 1024)} KB)`);
  }

  return (
    <form onSubmit={handleUpload}>
      {uploadStatus && <p role="status">{uploadStatus}</p>}
      <FormField
        id="avatar-file"
        label="Upload Avatar"
        type="file"
        accept="image/png, image/jpeg"
        onChange={handleFileChange}
        error={error}
      />
      {previewUrl && <img src={previewUrl} alt="Preview" width={80} height={80} />}
      <button type="submit" disabled={!file}>Upload</button>
    </form>
  );
}

/*
G. STEP-BY-STEP EXECUTION
1. User picks a file -> `e.target.files[0]` is checked for max 2MB size.
2. `useEffect` generates a temporary `blob:` preview URL via `URL.createObjectURL(file)`
   and revokes it on change/unmount with `URL.revokeObjectURL(url)`.
3. Submitting appends `file` to `FormData` for `fetch`.

H. COMMON MISTAKES
- Mistake 1: Setting `value={file}` on `<input type="file" />` (throws DOM error!).
- Mistake 2: Manually setting `"Content-Type": "multipart/form-data"` in `fetch`
  headers when sending `FormData`—browser MUST auto-set it with the boundary string!

I. WHEN SHOULD I USE IT?
Reusable `<FormField>` in every form; `FormData` + `URL.createObjectURL` for uploads.

J. IMPORTANT INTERVIEW POINTS
1. Why is `<input type="file">` always uncontrolled in React? Browser security forbids
   scripts from setting a file input's value programmatically.
2. Why call `URL.revokeObjectURL(url)` in `useEffect` cleanup? Frees browser blob memory.

K. QUICK REVISION
- File inputs are uncontrolled: read `e.target.files[0]` and upload via `FormData`.
- Never manually set `Content-Type` header on `FormData` `fetch` requests.
- Revoke `URL.createObjectURL` in `useEffect` cleanup.

L. PRACTICE QUESTIONS
1. How do you allow selecting multiple files in React? (`multiple` attribute + `[...e.target.files]`)
2. Why does setting `headers: { "Content-Type": "multipart/form-data" }` break `FormData` uploads?
*/
