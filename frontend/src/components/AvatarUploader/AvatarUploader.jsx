import { useState, useCallback, useReducer, useEffect } from "react";
import Cropper from "react-easy-crop";
import Button from "components/Button/Button";
import "./AvatarUploader.scss";

function image64ToImage(base64) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      resolve(img);
    };
    img.onerror = () => {
      reject(img);
    };
  });
}

function cropImage(image, x, y, newWidth, newHeight) {
  const canvas = document.createElement("canvas");
  canvas.width = newWidth;
  canvas.height = newHeight;
  const ctx = canvas.getContext("2d");

  ctx.drawImage(image, x, y, newWidth, newHeight, 0, 0, newWidth, newHeight);
  return canvas.toDataURL("image/jpeg");
}

async function cropImage64(base64, x, y, newWidth, newHeight) {
  const img = await image64ToImage(base64);
  return cropImage(img, x, y, newWidth, newHeight);
}

function ImageCroper({ image, setCropedImage }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [coord, setCoord] = useState(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCoord(croppedAreaPixels);
  }, []);

  const cutImage = () => {
    cropImage64(image, coord.x, coord.y, coord.width, coord.height).then(
      (croppedImage) => {
        setCropedImage(croppedImage);
      }
    );
  };

  return (
    <div className="imageCroper">
      <div className="imageCroper__container">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          cropShape="round"
          showGrid={false}
          aspect={1}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
        />
      </div>
      <div className="imageCroper__controls">
        <input
          className="imageCroper__zoomRange"
          type="range"
          value={zoom}
          min={1}
          max={3}
          step={0.01}
          aria-labelledby="Zoom"
          onChange={(e) => {
            setZoom(e.target.value);
          }}
        />
        <Button onClick={() => cutImage()} text="Обрезать" option="blue" />
      </div>
    </div>
  );
}

function AvatarUploader({ image, size, onAvatarChange }) {
  const [file, setFile] = useState("");
  const [result, setResult] = useState(null);
  const [crop, toogleCrop] = useReducer((currCrop) => !currCrop, false);
  const [imageState, setImage] = useState(image);

  useEffect(() => {
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setResult(reader.result);
      toogleCrop();
    };
    reader.readAsDataURL(file);
  }, [file]);

  return (
    <div className="avatarUploader">
      <label
        className="avatarUploader__avatar"
        style={{
          width: size,
          height: size,
          backgroundSize: size,
          backgroundImage: `url(${imageState})`,
        }}
      >
        <input
          type="file"
          className="avatarUploader__input"
          accept="image/*"
          onChange={(e) => {
            e.preventDefault();
            setFile(e.target.files[0]);
          }}
        />
      </label>
      {crop ? (
        <ImageCroper
          image={result}
          setCropedImage={(newImage) => {
            setImage(newImage);
            toogleCrop();
            onAvatarChange(newImage);
          }}
        />
      ) : (
        ""
      )}
    </div>
  );
}

export default AvatarUploader;
