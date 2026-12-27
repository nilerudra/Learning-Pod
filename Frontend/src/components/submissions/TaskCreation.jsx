import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { domain } from "../../utils/domain";
import { useUserPods } from "../../utils/pods";
import { LoadError, Loading } from "../dashboard/States";
import { Field, FormError, FormPage, Panel } from "../forms/Fields";

function TaskCreation() {
  const userId = localStorage.getItem("userId");
  const [params] = useSearchParams();
  const { pods, failed: podsFailed, load: loadPods } = useUserPods(userId);
  // Only the person who created a pod can set tasks for it
  const ownPods = pods?.filter((pod) => pod.created_by === userId);

  const [podId, setPodId] = useState(params.get("pod") ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tasks, setTasks] = useState(null);
  const [tasksFailed, setTasksFailed] = useState(false);

  const loadTasks = useCallback(async () => {
    setTasksFailed(false);
    try {
      const { data } = await axios.get(`${domain}/tasks/user/${userId}`);
      setTasks(data);
      return data;
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setTasksFailed(true);
      return null;
    }
  }, [userId]);

  useEffect(() => {
    if (userId) loadTasks();
  }, [userId, loadTasks]);

  const create = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFailed(false);
    const before = tasks?.length;
    let saved = true;
    try {
      await axios.post(`${domain}/tasks/create`, {
        taskName: title.trim(),
        taskDescription: description.trim(),
        createdBy: userId,
        podId,
      });
    } catch (error) {
      console.error("Error creating task:", error);
      saved = false;
    }
    // The server can save a task and still answer with an error, so check the list
    const latest = await loadTasks();
    if (!saved && latest && before !== undefined) saved = latest.length > before;

    if (saved) {
      toast.success("Task added");
      setTitle("");
      setDescription("");
    } else {
      setFailed(true);
    }
    setSaving(false);
  };

  return (
    <FormPage title="Set a task" intro="Give your pod something to work on.">
      {podsFailed ? (
        <LoadError what="your pods" onRetry={loadPods} />
      ) : !pods ? (
        <Loading label="Loading your pods" className="h-60" />
      ) : ownPods.length === 0 ? (
        <Panel>
          <p className="text-lg font-semibold">You can set tasks in pods you created.</p>
          <p className="mt-1 text-[var(--muted)]">You haven’t created one yet.</p>
          <Link to="/create-pod" className="lp-btn lp-btn-main mt-5">
            Create a pod
          </Link>
        </Panel>
      ) : (
        <Panel as="form" onSubmit={create} className="space-y-6">
          <Field label="Pod">
            <select
              className="lp-input"
              value={podId}
              onChange={(e) => setPodId(e.target.value)}
              required
            >
              <option value="">Choose a pod</option>
              {ownPods.map((pod) => (
                <option key={pod._id} value={pod._id}>
                  {pod.pod_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Task title">
            <input
              className="lp-input"
              placeholder="For example, Bake your first loaf"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              pattern=".*\S.*"
              title="Please enter a title"
              required
            />
          </Field>
          <Field label="What should people do?">
            <textarea
              rows={4}
              className="lp-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Field>
          {failed && <FormError>We couldn’t add the task. Please try again.</FormError>}
          <button type="submit" disabled={saving} className="lp-btn lp-btn-main">
            {saving ? "Adding…" : "Add task"}
          </button>
        </Panel>
      )}

      <h2 className="mb-3 mt-10 text-2xl font-bold">Tasks you’ve set</h2>
      {tasksFailed ? (
        <LoadError what="your tasks" onRetry={loadTasks} />
      ) : !tasks ? (
        <Loading label="Loading your tasks" className="h-24" />
      ) : tasks.length === 0 ? (
        <p className="text-[var(--muted)]">None yet.</p>
      ) : (
        <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-white">
          {[...tasks].reverse().map((task) => (
            <li key={task._id} className="px-5 py-4 [overflow-wrap:anywhere]">
              <p className="font-semibold">{task.taskName}</p>
              <p className="mt-0.5 whitespace-pre-wrap text-[var(--muted)]">{task.taskDescription}</p>
            </li>
          ))}
        </ul>
      )}
    </FormPage>
  );
}

export default TaskCreation;
