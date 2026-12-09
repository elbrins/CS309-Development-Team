import React from "react";

const cardStyle = {
    maxWidth: "540px",
    margin: "28px auto",
    padding: "28px 24px",
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    boxShadow: "0 4px 18px rgba(30, 41, 59, 0.06)",
    textAlign: "center",
    color: "#1e293b",
};

const errorCardStyle = {
    border: "1px solid #fecdd3",
    backgroundColor: "#fff1f2",
};

const titleStyle = {
    margin: "0 0 8px",
    fontSize: "18px",
    fontWeight: "700",
    color: "#0f172a",
};

const descStyle = {
    margin: "0",
    fontSize: "14px",
    color: "#64748b",
};

const spinnerStyle = {
    display: "inline-block",
    width: "26px",
    height: "26px",
    marginBottom: "10px",
    border: "3px solid #e2e8f0",
    borderTopColor: "#4f46e5",
    borderRadius: "50%",
};

const retryBtnStyle = {
    marginTop: "14px",
    padding: "8px 18px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#4f46e5",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
};

export function LoadingBox({ text = "Loading...", description }) {
    return (
        <div style={cardStyle}>
            <span style={spinnerStyle} />
            <p style={descStyle}>{description || text}</p>
        </div>
    );
}

export function EmptyBox({
                             title = "No items found",
                             description = "There are no items to display right now.",
                         }) {
    return (
        <div style={cardStyle}>
            <h3 style={titleStyle}>{title}</h3>
            <p style={descStyle}>{description}</p>
        </div>
    );
}

export function ErrorBox({
                             title = "Unable to load data",
                             description,
                             message = "Something went wrong while loading data.",
                             onRetry,
                             onDismiss,
                         }) {
    return (
        <div style={{ ...cardStyle, ...errorCardStyle }}>
            <h3 style={titleStyle}>{title}</h3>
            <p style={descStyle}>{description || message}</p>
            {(onRetry || onDismiss) && (
                <div style={{ display: "flex", justifyContent: "center", gap: "8px" }}>
                    {onRetry && (
                        <button type="button" style={retryBtnStyle} onClick={onRetry}>
                            Retry
                        </button>
                    )}
                    {onDismiss && (
                        <button
                            type="button"
                            style={{ ...retryBtnStyle, backgroundColor: "#64748b" }}
                            onClick={onDismiss}
                        >
                            Back to form
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}