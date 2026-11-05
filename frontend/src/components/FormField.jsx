export default function FormField({ label, hint, className = "", children }) {
    return (
        <div className={`form-field ${className}`.trim()}>
            {label && <label>{label}</label>}
            {children}
            {hint && <small>{hint}</small>}
        </div>
    );
}
