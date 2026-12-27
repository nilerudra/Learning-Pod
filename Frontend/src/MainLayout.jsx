import React from "react";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./components/dashboard/Dashboard";
import Sidebar from "./components/Sidebar/Sidebar";
import Navbar from "./components/Navbar";
import RoadmapComponent from "./components/Static-Roadmap/StaticRoadmap";
import RoadmapList from "./components/Static-Roadmap/RoadmapList";
import Home from "./components/RoadMap/pages/Home";
import MultiStepForm from "./components/RoadMap/pages/MultiStepForm";
import Roadmap from "./components/RoadMap/pages/Roadmap";
import NotFound from "./components/RoadMap/pages/NotFound";
import Chatbot from "./components/AI-Chatbot/Chatbot";
import WhiteBoard from "./components/whiteboard/WhiteBoard";
import Pod from "./components/pods/Pod";
import Explore from "./components/explore/Explore";
import CreatePod from "./components/pods/CreatePod";
import ResourcePage from "./components/resource/ResourcePage";
import FolderResources from "./components/resource/FolderResources";
import TaskCreation from "./components/submissions/TaskCreation";
import TaskSubmission from "./components/submissions/TaskSubmission";
import LearnNow from "./components/RoadMap/learn_now/LearnNow";
import TakeQuiz from "./components/RoadMap/Quiz/TakeQuiz";
import Profile from "./components/Profile/Profile";

// Everything behind the login. A new page also needs a line in routes.js.
function MainLayout() {
  return (
    <div className="app-container">
      <Navbar />
      <div className="main-layout">
        <Sidebar />

        <main className="content">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/career-path" element={<Home />} />
            <Route path="/roadmap-list" element={<RoadmapList />} />
            <Route path="/form" element={<MultiStepForm />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/roadmap/:id" element={<Roadmap />} />
            <Route path="/static-roadmap" element={<RoadmapComponent />} />
            <Route path="/whiteboard" element={<WhiteBoard />} />
            <Route path="/pod" element={<Pod />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/create-pod" element={<CreatePod />} />
            <Route path="resource" element={<ResourcePage />} />
            <Route path="/folder/:folderName" element={<FolderResources />} />
            <Route path="/task-creation" element={<TaskCreation />} />
            <Route path="/submission" element={<TaskSubmission />} />
            <Route path="/learn/:phaseId" element={<LearnNow />} />
            <Route path="/quiz/:phaseId" element={<TakeQuiz />} />

            {/* 404 */}
            <Route path="/*" element={<NotFound />} />
          </Routes>
        </main>
        <Chatbot />
      </div>
    </div>
  );
}

export default MainLayout;
