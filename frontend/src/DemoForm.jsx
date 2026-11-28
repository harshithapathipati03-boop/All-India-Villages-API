import { useState } from "react";

export default function DemoForm() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState([]);

  const search = async (value) => {
    setQuery(value);

    if (value.length < 2) return;

    const res = await fetch(
      `http://localhost:3000/api/search?q=${value}`,
      {
        headers: {
          "X-API-Key": "test_api_key_123"
        }
      }
    );

    const result = await res.json();
    setData(result.data);
  };

  return (
    <div>
      <h2>Village Search</h2>

      <input
        value={query}
        onChange={(e) => search(e.target.value)}
        placeholder="Enter village..."
      />

      <ul>
        {data.map((item, i) => (
          <li key={i}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}