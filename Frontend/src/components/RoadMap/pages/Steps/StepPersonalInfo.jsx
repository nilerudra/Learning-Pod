import React from "react";
import { Field } from "../../../forms/Fields";

const StepPersonalInfo = ({ data, update }) => (
  <>
    <Field label="Your name">
      <input
        className="lp-input"
        autoComplete="name"
        value={data.fullName}
        onChange={(e) => update({ fullName: e.target.value })}
        pattern=".*\S.*"
        title="Please enter your name"
        required
      />
    </Field>
    <Field label="Your age">
      <input
        type="number"
        inputMode="numeric"
        min="4"
        max="120"
        className="lp-input !w-32"
        value={data.age}
        onChange={(e) => update({ age: e.target.value })}
        required
      />
    </Field>
    <Field label="Where you live" hint="So we can suggest things that work in your country." optional>
      <input
        className="lp-input"
        placeholder="City, country"
        value={data.location}
        onChange={(e) => update({ location: e.target.value })}
      />
    </Field>
  </>
);

export default StepPersonalInfo;
