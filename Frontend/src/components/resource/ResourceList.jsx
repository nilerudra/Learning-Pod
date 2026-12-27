import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { ExternalLink, FileText, Folder } from "lucide-react";
import { apiGeneral } from "../../utils/urls";
import { LoadError, Loading } from "../dashboard/States";

const ResourceList = ({ podId }) => {
  const [files, setFiles] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await axios.get(`${apiGeneral.getResources}${podId}`);
      setFiles(data.resources ?? []);
    } catch (error) {
      console.error("Error fetching resources:", error);
      setFailed(true);
    }
  }, [podId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) return <LoadError what="the files" onRetry={load} />;
  if (!files) return <Loading label="Loading files" className="h-48" />;
  if (files.length === 0) {
    return (
      <div className="rounded-xl bg-[var(--mint)] p-6">
        <p className="lp-display text-xl font-bold">No files yet</p>
        <p className="mt-1 text-[var(--muted)]">Add the first one for your pod.</p>
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const folders = new Map();
  for (const file of files) {
    const folder = file.folder_name?.trim() || "Other";
    if (!`${file.resource_name} ${folder}`.toLowerCase().includes(query)) continue;
    folders.set(folder, [...(folders.get(folder) ?? []), file]);
  }

  return (
    <div className="min-w-0">
      <input
        type="search"
        aria-label="Search files"
        placeholder="Search files"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="lp-input"
      />
      {folders.size === 0 && (
        <p className="mt-5 text-[var(--muted)]">No files match “{search.trim()}”.</p>
      )}
      {[...folders].map(([folder, items]) => (
        <section key={folder} className="mt-6">
          <h2 className="flex items-center gap-2 text-lg font-bold [overflow-wrap:anywhere]">
            <Folder size={20} className="shrink-0 text-[var(--violet)]" aria-hidden="true" /> {folder}
          </h2>
          <ul className="mt-2 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-white">
            {items.map((file) => (
              <li key={file._id}>
                <a
                  href={file.resource_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-4 py-3.5 font-medium hover:text-[var(--violet)]"
                >
                  <FileText size={20} className="shrink-0 text-[var(--muted)]" aria-hidden="true" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{file.resource_name}</span>
                  <ExternalLink size={17} className="shrink-0 text-[var(--muted)]" aria-label="Opens in a new tab" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export default ResourceList;
