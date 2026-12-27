import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FormPage, Panel } from "../forms/Fields";
import ResourceList from "./ResourceList";
import UploadResource from "./UploadResource";

const ResourcePage = () => {
  const { podId, podName } = useLocation().state ?? {};
  // Changing the key makes the list load again after an upload
  const [refreshKey, setRefreshKey] = useState(0);

  if (!podId) {
    return (
      <FormPage title="Files">
        <Panel>
          <p className="text-lg font-semibold">Open a pod to see its files.</p>
          <Link to="/pod" className="lp-btn lp-btn-main mt-4">
            Go to my pods
          </Link>
        </Panel>
      </FormPage>
    );
  }

  return (
    <FormPage wide title={`${podName} files`} intro="Notes, slides and anything else your pod shares.">
      <div className="grid items-start gap-8 min-[72rem]:grid-cols-[minmax(0,1fr)_21rem]">
        <ResourceList key={refreshKey} podId={podId} />
        <UploadResource podId={podId} onUploadSuccess={() => setRefreshKey((k) => k + 1)} />
      </div>
    </FormPage>
  );
};

export default ResourcePage;
