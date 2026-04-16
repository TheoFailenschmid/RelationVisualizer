import React from "react";

export const JsonEditor: React.FC<{
  value: string;
  onChange: (value: string) => void;
  errors: string[];
  warnings: string[];
}> = ({ value, onChange, errors, warnings }) => (
  <div className="section">
    <h3>JSON Input</h3>
    <textarea
      className="json-editor"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      spellCheck={false}
    />
    {errors.length > 0 && (
      <ul className="error-list">
        {errors.map((error, idx) => (
          <li key={idx}>{error}</li>
        ))}
      </ul>
    )}
    {warnings.length > 0 && (
      <ul className="warning-list">
        {warnings.map((warning, idx) => (
          <li key={idx}>{warning}</li>
        ))}
      </ul>
    )}
    <div className="export-buttons">
      <button
        id="import-json-button"
        onClick={() => {
          const fileInput = document.createElement("input");
          fileInput.type = "file";
          fileInput.accept = "application/json";

          fileInput.onchange = (event) => {
            const file = (event.target as HTMLInputElement).files?.[0];
            if (!file) return;

            console.info("Importing JSON from file:", file.name);

            const reader = new FileReader();
            reader.onload = (e) => {
              const text = e.target?.result;
              if (typeof text === "string") {
                onChange(text);
              } else {
                console.error("Failed to read file as text:", file.name);
              }
            };
            reader.onerror = (e) => {
              console.error("Error reading file:", e);
            };
          };
          fileInput.click();
        }}
      >
        Import JSON
      </button>
      <button
        id="export-json-button"
        onClick={() => {
          const blob = new Blob([value], {
            type: "application/json",
          });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");

          link.href = url;
          link.download = "graph.json";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }}
      >
        Export JSON
      </button>
    </div>
  </div>
);
