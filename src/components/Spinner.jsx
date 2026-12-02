export default function Spinner({ text = 'Loading...' }) {
  return (
    <div className="text-center py-5 fade-in">
      <div className="spinner-border text-primary" role="status" />
      <p className="mt-2 text-muted">{text}</p>
    </div>
  );
}
