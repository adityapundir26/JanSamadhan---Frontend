// Props: type (danger | success | ...), message
export default function Alert({ type = 'danger', message }) {
  if (!message) return null; // conditional rendering
  return (
    <div className={`alert alert-${type} slide-down`} role="alert">
      {message}
    </div>
  );
}
