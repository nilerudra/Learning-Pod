import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { apiGeneral } from "../../utils/urls";
import { LoadError, Loading } from "../dashboard/States";
import "../ui.css";

// Frame for the lesson and quiz pages. Both live at /…/:phaseId?roadmap=<id>, so they
// survive a refresh. Loads the roadmap, then calls children({ roadmap, phase, index, roadmapId }).
const StudyPage = ({ children }) => {
  const index = Number(useParams().phaseId);
  const [params] = useSearchParams();
  const roadmapId = params.get("roadmap");
  const [roadmap, setRoadmap] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await axios.get(`${apiGeneral.getRoadmapData}/${roadmapId}`);
      setRoadmap({ ...data.roadmap, phases: data.roadmap.phases ?? [] });
    } catch (error) {
      console.error("Error fetching roadmap:", error);
      setFailed(true);
    }
  }, [roadmapId]);

  useEffect(() => {
    if (roadmapId) load();
  }, [roadmapId, load]);

  if (!localStorage.getItem("userId")) return <Navigate to="/" replace />;
  if (!roadmapId) return <Navigate to="/career-path" replace />;
  const phase = roadmap?.phases[index];
  if (roadmap && !phase) return <Navigate to={`/roadmap/${roadmapId}`} replace />;

  return (
    // -m-5 cancels the padding of .content so the background fills the page
    <div className="ui -m-5 app-page bg-[#f5faf7] px-4 pb-20 pt-6 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to={`/roadmap/${roadmapId}`}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--violet)] hover:underline"
        >
          <ArrowLeft size={18} aria-hidden="true" /> Back to roadmap
        </Link>
        <div className="mt-1">
          {failed ? (
            <LoadError what="this roadmap" onRetry={load} />
          ) : !phase ? (
            <Loading label="Opening your roadmap" className="h-72" />
          ) : (
            children({ roadmap, phase, index, roadmapId })
          )}
        </div>
      </div>
    </div>
  );
};

export default StudyPage;
