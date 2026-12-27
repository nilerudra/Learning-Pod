import React, { useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { apiGeneral } from "../../utils/urls";
import { getStoredUser } from "../../utils/session";
import { Choices, Field, FormError, FormPage, Panel } from "../forms/Fields";

const PRIVACY = [
  ["public", "Public: anyone can find and join it"],
  ["private", "Private: only people with the code"],
];

function CreatePod() {
  // A roadmap phase can suggest a name
  const [name, setName] = useState(useLocation().state?.name ?? "");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState("public");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const navigate = useNavigate();

  const create = async (event) => {
    event.preventDefault();
    const userId = localStorage.getItem("userId");
    setSaving(true);
    setFailed(false);
    try {
      const { data } = await axios.post(apiGeneral.createPod, {
        pod_name: name.trim(),
        pod_description: description.trim(),
        is_public: privacy === "public",
        created_by: userId,
        members: [{ user_id: userId, role: getStoredUser()?.role || "student" }],
        resources: [],
      });
      toast.success("Your pod is ready. Tap its name to get the invite code.");
      navigate(`/pod?pod=${data._id}`);
    } catch (error) {
      console.error("Error creating pod:", error);
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <FormPage
      title="Create a pod"
      intro="A pod is a small group that learns together. You’ll get a code to invite people."
    >
      <Panel as="form" onSubmit={create} className="space-y-6">
        <Field label="Pod name">
          <input
            className="lp-input"
            placeholder="For example, Sunday bakers"
            value={name}
            onChange={(e) => setName(e.target.value)}
            pattern=".*\S.*"
            title="Please enter a name"
            required
          />
        </Field>
        <Field label="What is it about?" optional>
          <textarea
            rows={3}
            className="lp-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <Choices
          legend="Who can join?"
          name="privacy"
          options={PRIVACY}
          value={privacy}
          onChange={setPrivacy}
          required
        />
        {failed && <FormError>We couldn’t create your pod. Please try again.</FormError>}
        <button type="submit" disabled={saving} className="lp-btn lp-btn-main">
          {saving ? "Creating…" : "Create pod"}
        </button>
      </Panel>
    </FormPage>
  );
}

export default CreatePod;
