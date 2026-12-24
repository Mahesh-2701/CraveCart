import React, { useId, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";

const SLIDE_SPRING = { type: "spring", stiffness: 300, damping: 30 };

function getPageWindow(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("ellipsis-start");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push("ellipsis-end");
  pages.push(totalPages);
  return pages;
}

export default function AnimatedPagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems,
  pageSize,
  className = "",
}) {
  const uid = useId();
  const prefersReducedMotion = useReducedMotion();

  const items = useMemo(() => getPageWindow(currentPage, totalPages), [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  const goTo = (page) => {
    const next = Math.max(1, Math.min(totalPages, page));
    if (next !== currentPage) onPageChange?.(next);
  };

  const startItem = totalItems && pageSize ? (currentPage - 1) * pageSize + 1 : null;
  const endItem = totalItems && pageSize ? Math.min(totalItems, currentPage * pageSize) : null;

  return (
    <div className={`d-flex flex-column align-items-center gap-2 mt-5 ${className}`.trim()}>
      <nav
        role="navigation"
        aria-label="pagination"
        data-slot="pagination"
        className="d-inline-flex align-items-center p-1 rounded-pill"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid rgba(255, 82, 0, 0.16)",
          boxShadow: "0 10px 28px -10px rgba(15, 23, 42, 0.12)",
          isolation: "isolate",
        }}
      >
        <ul className="list-unstyled d-flex align-items-center gap-1 m-0 p-0">
          <li>
            <motion.button
              type="button"
              whileTap={prefersReducedMotion || currentPage <= 1 ? undefined : { scale: 0.96 }}
              disabled={currentPage <= 1}
              aria-label="Go to previous page"
              onClick={() => goTo(currentPage - 1)}
              className="btn btn-sm border-0 rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fw-semibold"
              style={{
                color: currentPage <= 1 ? "#94A3B8" : "#0F172A",
                backgroundColor: "transparent",
                cursor: currentPage <= 1 ? "not-allowed" : "pointer",
              }}
            >
              <i className="bi bi-chevron-left" style={{ fontSize: "12px" }}></i>
              <span className="d-none d-sm-inline">Previous</span>
            </motion.button>
          </li>

          {items.map((item) => {
            if (typeof item === "string") {
              return (
                <li key={item} data-slot="pagination-ellipsis" className="px-2 text-muted user-select-none">
                  <i className="bi bi-three-dots"></i>
                </li>
              );
            }

            const isActive = item === currentPage;
            return (
              <li key={item} className="position-relative">
                <motion.button
                  type="button"
                  data-slot="pagination-link"
                  data-active={isActive ? "" : undefined}
                  aria-current={isActive ? "page" : undefined}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  onClick={() => goTo(item)}
                  className="btn btn-sm border-0 rounded-pill position-relative fw-semibold d-inline-flex align-items-center justify-content-center"
                  style={{
                    minWidth: "36px",
                    height: "36px",
                    color: isActive ? "#FFFFFF" : "#334155",
                    backgroundColor: "transparent",
                    zIndex: 2,
                    transition: "color 0.2s ease",
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`pagination-indicator-${uid}`}
                      data-slot="pagination-indicator"
                      aria-hidden="true"
                      transition={prefersReducedMotion ? { duration: 0.2 } : SLIDE_SPRING}
                      className="position-absolute inset-0 rounded-pill"
                      style={{
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        background: "linear-gradient(135deg, #FF5200 0%, #FF7A00 100%)",
                        boxShadow: "0 6px 16px -4px rgba(255, 82, 0, 0.45)",
                        zIndex: -1,
                      }}
                    />
                  )}
                  {item}
                </motion.button>
              </li>
            );
          })}

          <li>
            <motion.button
              type="button"
              whileTap={prefersReducedMotion || currentPage >= totalPages ? undefined : { scale: 0.96 }}
              disabled={currentPage >= totalPages}
              aria-label="Go to next page"
              onClick={() => goTo(currentPage + 1)}
              className="btn btn-sm border-0 rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fw-semibold"
              style={{
                color: currentPage >= totalPages ? "#94A3B8" : "#0F172A",
                backgroundColor: "transparent",
                cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
              }}
            >
              <span className="d-none d-sm-inline">Next</span>
              <i className="bi bi-chevron-right" style={{ fontSize: "12px" }}></i>
            </motion.button>
          </li>
        </ul>
      </nav>

      {startItem !== null && endItem !== null && (
        <span className="text-muted small">
          Showing {startItem}–{endItem} of {totalItems}
        </span>
      )}
    </div>
  );
}
