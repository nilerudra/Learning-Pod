import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { domain } from "../../utils/domain";
import { Field, FormError, Panel } from "../forms/Fields";

const UploadResource = ({ podId, onUploadSuccess }) => {
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const upload = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    body.append("uploaded_by", localStorage.getItem("userId"));
    body.append("podId", podId);

    setSending(true);
    setFailed(false);
    try {
      await axios.post(`${domain}/resource-share`, body);
      toast.success("File added");
      form.reset();
      onUploadSuccess();
    } catch (error) {
      console.error("Error uploading file:", error);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <Panel as="form" onSubmit={upload} className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Add a file</h2>
        <p className="mt-1 text-[var(--muted)]">AI reads it and picks a folder for it.</p>
      </div>
      <Field label="Name">
        <input
          name="resource_name"
          className="lp-input"
          placeholder="For example, Bread notes"
          pattern=".*\S.*"
          title="Please enter a name"
          required
        />
      </Field>
      <Field label="File">
        <input name="file" type="file" className="lp-input" required />
      </Field>
      {failed && <FormError>We couldn’t add the file. Please try again.</FormError>}
      <button type="submit" disabled={sending} className="lp-btn lp-btn-main">
        {sending ? "Adding…" : "Add file"}
      </button>
    </Panel>
  );
};

export default UploadResource;
