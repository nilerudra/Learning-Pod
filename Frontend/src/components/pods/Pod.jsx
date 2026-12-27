import React from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useUserPods } from "../../utils/pods";
import { Loading } from "../dashboard/States";
import PodList from "./PodList";
import ChatContainer from "./ChatContainer";
import "../ui.css";

// Shows the list of pods, or one pod's chat on its own
export default function Pod() {
  const userId = localStorage.getItem("userId");
  // The open pod lives in the address, so refresh and the back button work
  const [params] = useSearchParams();
  const podId = params.get("pod");
  const { pods, failed, load } = useUserPods(userId);
  const selected = pods?.find((pod) => pod._id === podId);

  if (!userId) return <Navigate to="/" replace />;

  if (selected) {
    return (
      <div className="ui app-fill flex bg-white">
        <ChatContainer key={selected._id} pod={selected} userId={userId} />
      </div>
    );
  }

  return (
    <div className="ui app-page -m-5 bg-[#f5faf7]">
      {podId && !pods && !failed ? (
        <Loading label="Opening the chat" className="h-60" />
      ) : (
        <PodList pods={pods} failed={failed} onRetry={load} />
      )}
    </div>
  );
}
