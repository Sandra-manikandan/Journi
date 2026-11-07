import { cloneElement, isValidElement, useId } from "react";

export default function FormField({ label, hint, className = "", children }) {
    const generatedId = useId();
    const fieldId = `field-${generatedId}`;

    const child = isValidElement(children)
        ? cloneElement(children, {
              id: children.props.id || fieldId,
              "aria-label": children.props["aria-label"] || label || undefined
          })
        : children;

    return (
        <div className={`form-field ${className}`.trim()}>
            {label && <label htmlFor={fieldId}>{label}</label>}
            {child}
            {hint && <small>{hint}</small>}
        </div>
    );
}
