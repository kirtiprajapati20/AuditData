// Loader.jsx
import CircularProgress from "@mui/material/CircularProgress";

export default function Loader({ fullScreen = true }) {
  return (
    <div className={`${fullScreen ? "min-h-screen" : "py-4"} flex items-center justify-center`}>
      <CircularProgress />
    </div>
  );
}
