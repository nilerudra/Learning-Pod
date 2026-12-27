import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { ExternalLink, FileText, Image } from "lucide-react";
import { domain } from "../../utils/domain";
import { apiGeneral } from "../../utils/urls";
import { LoadError, Loading } from "../dashboard/States";
import { Field, FormError, FormPage, Panel } from "../forms/Fields";

const TaskSubmission = () => {
  const userId = localStorage.getItem("userId");
  const [params] = useSearchParams();
  const podId = params.get("pod");
  const [submissions, setSubmissions] = useState(null);
  const [listFailed, setListFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setListFailed(false);
    try {
      const { data } = await axios.get(apiGeneral.submissions);
      // The API returns everyone's work, so keep only this person's
      setSubmissions(data.data.filter((item) => item.userId === userId));
    } catch (error) {
      console.error("Error fetching submissions:", error);
      setListFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) load();
  }, [userId, load]);

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    body.append("userId", userId);
    if (podId) body.append("podId", podId);

    setSending(true);
    setFailed(false);
    try {
      await axios.post(`${domain}/files/upload`, body);
      toast.success("Your work is in");
      form.reset();
      load();
    } catch (error) {
      console.error("Error submitting task:", error);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <FormPage title="Hand in your work" intro="Add a file and say a little about what you did.">
      <Panel as="form" onSubmit={submit} className="space-y-6">
        <Field label="Task title">
          <input name="title" className="lp-input" pattern=".*\S.*" title="Please enter a title" required />
        </Field>
        <Field label="About your work">
          <textarea name="description" rows={4} className="lp-input" required />
        </Field>
        <Field label="Your file">
          <input name="file" type="file" className="lp-input" required />
        </Field>
        {failed && (
          <FormError>We couldn’t send your work. Nothing you typed was lost, so please try again.</FormError>
        )}
        <button type="submit" disabled={sending} className="lp-btn lp-btn-main">
          {sending ? "Sending…" : "Hand in"}
        </button>
      </Panel>

      <h2 className="mb-3 mt-10 text-2xl font-bold">Work you’ve handed in</h2>
      {listFailed ? (
        <LoadError what="your work" onRetry={load} />
      ) : !submissions ? (
        <Loading label="Loading your work" className="h-24" />
      ) : submissions.length === 0 ? (
        <p className="text-[var(--muted)]">Nothing yet.</p>
      ) : (
        <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-white">
          {[...submissions].reverse().map((item) => {
            const Icon = item.contentType?.includes("image") ? Image : FileText;
            return (
              <li key={item._id}>
                <a
                  href={item.file}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-4 px-5 py-4"
                >
                  <Icon size={22} className="shrink-0 text-[var(--violet)]" aria-hidden="true" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block font-semibold group-hover:text-[var(--violet)]">{item.title}</span>
                    <span className="block text-sm text-[var(--muted)]">{item.description}</span>
                  </span>
                  <ExternalLink size={18} className="shrink-0 text-[var(--muted)]" aria-label="Opens in a new tab" />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </FormPage>
  );
};

export default TaskSubmission;
