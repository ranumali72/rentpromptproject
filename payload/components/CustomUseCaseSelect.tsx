import React, { useEffect, useState } from 'react';
import { useField } from 'payload/components/forms';

const CustomUseCaseSelect: React.FC<any> = ({ path, label }) => {
  const { value, setValue } = useField<string>({ path });
  const [options, setOptions] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    const fetchUseCases = async () => {
      try {
        const res = await fetch('/api/useCases');
        const data = await res.json();

        const opts = data.docs.map((doc: any) => ({
          label: doc.label,
          value: doc.value,
        }));

        setOptions(opts);
      } catch (err) {
        console.error('Failed to fetch useCases:', err);
      }
    };

    fetchUseCases();
  }, []);

  return (
    <div>
      <label style={{ display: 'block', marginBottom: 8 }}>{label || 'Use Case'}</label>
      <select
        value={value || ''}
        onChange={(e) => setValue(e.target.value)}
        style={{
          padding: '0.5rem',
          borderRadius: '4px',
          width: '100%',
        }}
      >
        <option value="">-- Select Use Case --</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default CustomUseCaseSelect;
