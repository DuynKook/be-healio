import { AutoComplete, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useState, useRef } from "react";

const SearchComponent = ({ onSearch, onSelect, placeholder }) => {
  const [options, setOptions] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const searchTimeout = useRef(null);

  const handleSearch = (value) => {
    setSearchValue(value); // Cập nhật giá trị nhập

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (!value.trim()) {
      setOptions([]);
      onSearch("");
      return;
    }

    searchTimeout.current = setTimeout(async () => {
      const results = await onSearch(value);
      setOptions(results);
    }, 300);
  };

  const handleEnterSearch = () => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }
    onSearch(searchValue.trim());
  };

  return (
    <AutoComplete
      options={options}
      onSearch={handleSearch}
      onSelect={onSelect}
      style={{ width: "100%" }}
    >
      <Input
        size="large"
        value={searchValue}
        onChange={(e) => handleSearch(e.target.value)}
        onPressEnter={handleEnterSearch}
        placeholder={placeholder}
        prefix={<SearchOutlined style={{ color: "#999" }} />}
        style={{
          borderRadius: "50px",
          paddingLeft: "12px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        }}
      />
    </AutoComplete>
  );
};

export default SearchComponent;
