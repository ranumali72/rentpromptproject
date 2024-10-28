import React from "react";

interface FieldConfig {
  type: "select" | "range" | "text" | "checkbox";
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
}

interface DynamicFieldProps {
  setting: string;
  value: any;
  config: FieldConfig;
  onChange: (name: string, value: any) => void;
}

const DynamicFormField: React.FC<DynamicFieldProps> = ({
  setting,
  value,
  config,
  onChange,
}) => {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const newValue =
      e.target.type === "range" ? Number(e.target.value) : e.target.value;
    onChange(setting, newValue);
  };

  switch (config.type) {
    case "select":
      return (
        <select
          name={setting}
          value={value || ""}
          onChange={handleChange}
          className="w-full p-3 bg-indigo-900 text-white rounded-lg focus:ring-2 focus:ring-yellow-400"
        >
          {config.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );

    case "range":
      return (
        <div className="flex items-center gap-4">
          <input
            type="range"
            name={setting}
            min={config.min || 0}
            max={config.max || 100}
            value={value || 0}
            step={0.5}
            onChange={handleChange}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 focus:outline-none scroll-smooth"
            style={{
              backgroundSize: `${(((value || 0) - (config.min || 0)) / ((config.max || 100) - (config.min || 0))) * 100}% 100%`,
              backgroundRepeat: "no-repeat",
            }}
          />
          <div className="w-10 text-center">
            <span className="text-xl font-medium text-white">{value || 0}</span>
          </div>
        </div>
      );

    case "checkbox":
      return (
        <input
          type="checkbox"
          name={setting}
          checked={Boolean(value)}
          onChange={(e) => onChange(setting, e.target.checked)}
          className="w-5 h-5 bg-indigo-900 rounded-lg focus:ring-2 focus:ring-yellow-400"
        />
      );

    case "text":
    default:
      return (
        <input
          type="number"
          name={setting}
          value={value}
          onChange={handleChange}
          className="w-full p-2 rounded bg-indigo-700 text-white placeholder-gray-300 scroll-smooth"
          placeholder={`Enter ${setting.replace(/_/g, " ")}`}
        />
      );
  }
};

export default DynamicFormField;
