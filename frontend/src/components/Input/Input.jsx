import "./Input.scss";

function Input({ placeHolder, name, type, value, onChange }) {
  return (
    <input
      type={type}
      className="input"
      placeholder={placeHolder}
      value={value}
      onChange={onChange}
      name={name}
      required
    />
  );
}

export default Input;
