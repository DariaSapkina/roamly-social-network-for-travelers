import React from "react";
import "./NotFoundPage.scss";

function NotFoundPage() {
  return (
    <div className="notFoundPage">
      <h2 className="notFoundPage__error fontLogo">404 error</h2>
      <h3 className="notFoundPage__desc fontLogo">page not found</h3>
    </div>
  );
}

export default NotFoundPage;
