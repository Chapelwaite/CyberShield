import clsx from 'clsx';

export default function Textarea({ label, error, id, className, rows = 4, ...props }) {
  const inputId = id || props.name;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className={clsx('input-base resize-y', error && 'border-red-500/60 focus:ring-red-500/20')}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
