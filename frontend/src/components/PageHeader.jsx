import { Link } from "react-router-dom";

export default function PageHeader({
    eyebrow,
    title,
    subtitle,
    actions,
    backTo,
    backLabel = "Back",
    children
}) {
    return (
        <header className="page-header">
            <div className="page-header-text">
                {backTo && (
                    <Link to={backTo} className="breadcrumb">
                        ← {backLabel}
                    </Link>
                )}

                {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                <h1 className="page-title">{title}</h1>
                {subtitle && <p className="page-subtitle">{subtitle}</p>}
                {children}
            </div>

            {actions && <div className="header-actions">{actions}</div>}
        </header>
    );
}
