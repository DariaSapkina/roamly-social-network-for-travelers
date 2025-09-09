import "./Button.scss";

function Button({ text, option, onClick }) {
  return (
    <button className={`button button-${option}`} onClick={onClick}>
      {text}
    </button>
  );
}

export default Button;
