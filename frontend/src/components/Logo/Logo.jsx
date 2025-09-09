import "./Logo.scss";

function Logo({ textAlign }) {
  return <h1 className={`logo logo-${textAlign}`}>Roamly</h1>;
}

export default Logo;
