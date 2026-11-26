import { safeText as e } from "./core.mjs";
export const f = (key, label, type = "text", options = {}) => ({
  key,
  label,
  type,
  ...options,
});
export const marks = { min: 0, max: 10, step: "0.01" },
  required = { required: true };
export function fields(schema, obj) {
  return schema
    .map(({ key, label, type, options, min, max, step, required }) => {
      let v = obj[key] ?? "",
        attrs =
          'name="' +
          key +
          '" ' +
          (required ? "required " : "") +
          [
            ["min", min],
            ["max", max],
            ["step", step],
          ]
            .filter((x) => x[1] != null)
            .map(([a, b]) => a + '="' + b + '"')
            .join(" ");
      return (
        "<label>" +
        e(label) +
        (type === "select"
          ? "<select " +
            attrs +
            ">" +
            options
              .map((o) => {
                let [a, b] = Array.isArray(o) ? o : [o, o];
                return (
                  '<option value="' +
                  e(a) +
                  '" ' +
                  (String(v) === String(a) ? "selected" : "") +
                  ">" +
                  e(b) +
                  "</option>"
                );
              })
              .join("") +
            "</select>"
          : type === "textarea"
            ? '<textarea maxlength="12000" ' +
              attrs +
              ">" +
              e(v) +
              "</textarea>"
            : '<input maxlength="1000" type="' +
              type +
              '" ' +
              attrs +
              ' value="' +
              e(v) +
              '">') +
        "</label>"
      );
    })
    .join("");
}
export function values(form, schema) {
  let d = new FormData(form);
  return Object.fromEntries(
    schema.map((x) => [
      x.key,
      x.type === "number"
        ? d.get(x.key) === ""
          ? null
          : Number(d.get(x.key))
        : String(d.get(x.key) ?? "").trim(),
    ]),
  );
}
export const choices = (key, label, options) =>
  f(key, label, "select", { options });
