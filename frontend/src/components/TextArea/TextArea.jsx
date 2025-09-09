import "./TextArea.scss";

function TextArea({ onChange, name, value }) {
  return (
    <div className="textArea">
      <textarea
        placeholder="Описание профиля"
        className="textArea__text"
        maxLength="360"
        type="text"
        name={name}
        onChange={onChange}
        value={value}
      />
      <span className="textArea__count">
        <span className="textArea__current">{value.length}</span>
        <span className="textArea__total">/360</span>
      </span>
    </div>
  );
}

export default TextArea;
