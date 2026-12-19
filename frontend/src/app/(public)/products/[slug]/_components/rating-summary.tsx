import type { ProductDetail } from "@/types";
import { Stars } from "./product-reviews";

/** Điểm trung bình + phân bố số sao, đều tính từ đánh giá thật của khách đã nhận hàng */
export function RatingSummary({ rating }: { rating: ProductDetail["rating"] }) {
  return (
    <section
      aria-labelledby="rating-summary-title"
      className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-5"
    >
      <h2 id="rating-summary-title" className="typo-title-md text-on-surface">
        Khách hàng đánh giá
      </h2>
      {rating.count === 0 ? (
        <p className="text-sm text-on-surface-variant">Chưa có đánh giá nào cho sản phẩm này.</p>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <span className="typo-display text-on-surface tabular-nums">{rating.average}</span>
            <div className="flex flex-col gap-1">
              <Stars value={rating.average} />
              <span className="text-xs text-on-surface-variant tabular-nums">{rating.count} đánh giá</span>
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {rating.distribution.map((count, i) => {
              const star = 5 - i;
              const percent = rating.count ? Math.round((count / rating.count) * 100) : 0;
              return (
                <li key={star} className="flex items-center gap-2 text-xs text-on-surface-variant">
                  <span className="w-9 tabular-nums">{star} sao</span>
                  <span
                    className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container"
                    role="img"
                    aria-label={`${count} đánh giá ${star} sao`}
                  >
                    <span className="block h-full rounded-full bg-sale" style={{ width: `${percent}%` }} />
                  </span>
                  <span className="w-4 text-right tabular-nums">{count}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
