"use client";

import { ProductDetailResponse, ProductVariant } from "@/services/type";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  useCreateProductReview,
  useDeleteProductReview,
  useProductReviews,
  useUpdateProductReview,
} from "@/hooks/useProduct";

interface DetailShellProps {
  product: ProductDetailResponse["data"]["product"];
}

interface SpecificationItem {
  label: string;
  value: string | null | undefined;
}

export default function DetailShell({ product }: DetailShellProps) {
  const [tabs, setTabs] = useState("overview-panel");
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants[0] || null
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8" id="details">
      <div className="-mx-3 flex gap-2 overflow-x-auto border-b border-[#e5e5e2] px-3 sm:mx-0 sm:gap-4 sm:px-0">
        <button
          onClick={() => setTabs("overview-panel")}
          className={`min-h-12 shrink-0 whitespace-nowrap bg-white px-1 py-3 text-xs font-semibold text-[#777] sm:text-sm ${tabs === "overview-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Overview
        </button>
        <button
          onClick={() => setTabs("specifications-panel")}
          className={`min-h-12 shrink-0 whitespace-nowrap bg-white px-1 py-3 text-xs font-semibold text-[#777] sm:text-sm ${tabs === "specifications-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Specifications
        </button>
        <button
          onClick={() => setTabs("shipping-panel")}
          className={`min-h-12 shrink-0 whitespace-nowrap bg-white px-1 py-3 text-xs font-semibold text-[#777] sm:text-sm ${tabs === "shipping-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Shipping &amp; Returns
        </button>
        <button
          onClick={() => setTabs("reviews-panel")}
          className={`min-h-12 shrink-0 whitespace-nowrap bg-white px-1 py-3 text-xs font-semibold text-[#777] sm:text-sm ${tabs === "reviews-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Reviews
        </button>
      </div>
      <div className="py-5 sm:py-8 lg:py-10">
        {tabs === "overview-panel" && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
            <div className="flex justify-center items-start flex-col">
              <span className="text-xs sm:text-sm">BUILT FOR MORE</span>
              <h2 className="text-2xl md:text-4xl font-semibold">
                Pro power, refined.
              </h2>
            </div>
            <div className="text-sm text-[#777]">
              <p>
                {product.description || 
                  `The ${product.name} is built from aerospace-grade titanium and
                  precision-milled glass for exceptional strength without excess
                  weight. Its adaptive display stays vivid in direct sunlight
                  while remaining comfortable after dark.`}
              </p>
            </div>
          </div>
        )}
        {tabs === "specifications-panel" && (
          <SpecificationsPanel
            product={product}
            selectedVariant={selectedVariant}
            onVariantChange={setSelectedVariant}
          />
        )}
        {tabs === "shipping-panel" && <p>Shipping panel</p>}
        {tabs === "reviews-panel" && (
          <Reviews
            productId={Number(product.id)}
            averageRating={product.average_rating}
            reviewCount={product.review_count}
          />
        )}
      </div>
    </section>
  );
}

interface SpecificationsPanelProps {
  product: ProductDetailResponse["data"]["product"];
  selectedVariant: ProductVariant | null;
  onVariantChange: (variant: ProductVariant) => void;
}

export function SpecificationsPanel({
  product,
  selectedVariant,
  onVariantChange,
}: SpecificationsPanelProps) {
  // Nếu không có variant nào được chọn, chọn variant đầu tiên
  const activeVariant = selectedVariant || product.variants[0];

  if (!activeVariant) {
    return <div className="text-center text-gray-500">No specifications available</div>;
  }

  // Xây dựng danh sách specifications từ variant
  const specifications: SpecificationItem[] = [
    { label: "Brand", value: product.branch },
    { label: "Model", value: product.name },
    { label: "Display", value: activeVariant.screen_size_in ? `${activeVariant.screen_size_in}-inch` : null },
    { label: "Memory", value: activeVariant.ram_gb ? `${activeVariant.ram_gb} GB` : null },
    { label: "Camera", value: activeVariant.camera },
    { label: "Storage", value: activeVariant.storage_gb ? `${activeVariant.storage_gb} GB` : null },
    { label: "Processor", value: activeVariant.processor || activeVariant.cpu },
    { label: "Battery", value: activeVariant.battery },
    { label: "Connectivity", value: activeVariant.connectivity },
    { label: "Dimensions", value: activeVariant.dimensions },
    { label: "In the box", value: activeVariant.in_the_box },
    { label: "Warranty", value: activeVariant.warranty },
    { label: "Operating system", value: activeVariant.operating_system },
  ];

  // Lọc bỏ các specification không có giá trị
  const validSpecifications = specifications.filter((spec) => spec.value);

  // Chia specifications thành 2 cột
  const midpoint = Math.ceil(validSpecifications.length / 2);
  const leftColumn = validSpecifications.slice(0, midpoint);
  const rightColumn = validSpecifications.slice(midpoint);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Variant Selector */}
      {product.variants.length > 1 && (
        <div className="mb-8 pb-6 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Select Configuration:
          </h3>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                onClick={() => onVariantChange(variant)}
                className={`min-h-11 max-w-full break-words rounded-md border px-3 py-2 text-left text-xs transition-colors sm:px-4 sm:text-sm ${
                  activeVariant.id === variant.id
                    ? "border-[#111] bg-[#111] text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                }`}
              >
                {variant.color && <span>{variant.color}</span>}
                {variant.storage_gb && variant.ram_gb && (
                  <span className="ml-1">
                    ({variant.storage_gb}GB / {variant.ram_gb}GB)
                  </span>
                )}
                {variant.storage_gb && !variant.ram_gb && (
                  <span className="ml-1">({variant.storage_gb}GB)</span>
                )}
                {!variant.storage_gb && variant.ram_gb && (
                  <span className="ml-1">({variant.ram_gb}GB RAM)</span>
                )}
                {!variant.color && !variant.storage_gb && !variant.ram_gb && (
                  <span>SKU: {variant.sku}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Specifications Grid */}
      <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:gap-y-6 md:grid-cols-2 lg:gap-x-16">
        {/* Left Column */}
        <div className="space-y-6">
          {leftColumn.map((spec, index) => (
            <SpecificationRow key={index} label={spec.label} value={spec.value!} />
          ))}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {rightColumn.map((spec, index) => (
            <SpecificationRow key={index} label={spec.label} value={spec.value!} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface SpecificationRowProps {
  label: string;
  value: string;
}

function SpecificationRow({ label, value }: SpecificationRowProps) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-gray-100 py-3">
      <span className="w-2/5 shrink-0 break-words text-xs font-medium text-gray-900 sm:w-1/3 sm:text-sm">{label}</span>
      <span className="w-3/5 break-words text-right text-xs text-gray-600 sm:w-2/3 sm:text-sm">{value}</span>
    </div>
  );
}

export function Reviews({
  productId,
  averageRating,
  reviewCount,
}: {
  productId: number;
  averageRating: number;
  reviewCount: number;
}) {
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const reviewsQuery = useProductReviews(productId, page, true);
  const data = reviewsQuery.data?.data;
  const ownReview = data?.my_review ?? null;
  const createReview = useCreateProductReview(productId);
  const updateReview = useUpdateProductReview(productId);
  const deleteReview = useDeleteProductReview(productId);
  const isSaving = createReview.isPending || updateReview.isPending;
  const displayedRating = data?.summary.average_rating ?? averageRating;
  const displayedReviewCount = data?.summary.total ?? reviewCount;

  function openReviewForm() {
    setRating(ownReview?.rating ?? 5);
    setComment(ownReview?.comment ?? "");
    setFormError("");
    setIsFormOpen(true);
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const input = { rating, comment: comment.trim() };
    try {
      if (ownReview) {
        await updateReview.mutateAsync({ reviewId: ownReview.id, input });
      } else {
        await createReview.mutateAsync(input);
      }
      setIsFormOpen(false);
      setPage(1);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not save your review.");
    }
  }

  async function removeReview() {
    if (!ownReview || !window.confirm("Delete your review?")) return;
    setFormError("");
    try {
      await deleteReview.mutateAsync(ownReview.id);
      setIsFormOpen(false);
      setPage(1);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not delete your review.");
    }
  }

  return (
    <section aria-label="Product reviews" className="mx-auto max-w-6xl">
      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.8fr)] lg:gap-12">
        <aside className="min-w-0">
          <div className="bg-[#f5f5f4] p-4 sm:p-6 lg:p-9">
            <p className="text-4xl font-medium tracking-tight text-neutral-950 sm:text-5xl">
              {displayedRating.toFixed(1)}
            </p>
            <div
              aria-label={`Average rating ${displayedRating.toFixed(1)} out of 5`}
              className="mt-3 text-base tracking-wide text-neutral-950"
            >
              {"★".repeat(Math.max(0, Math.min(5, Math.round(displayedRating))))}
              <span className="text-neutral-300">
                {"★".repeat(5 - Math.max(0, Math.min(5, Math.round(displayedRating))))}
              </span>
            </div>
            <p className="mt-2 text-sm text-neutral-600">
              Based on {displayedReviewCount.toLocaleString("vi-VN")} published reviews
            </p>
            {isAuthLoading ? (
              <p className="mt-5 text-sm text-neutral-500">Checking your account...</p>
            ) : isAuthenticated ? (
              <button
                className="mt-5 min-h-11 w-full bg-neutral-950 px-5 text-sm font-medium text-white transition hover:bg-neutral-800 sm:w-auto"
                onClick={openReviewForm}
                type="button"
              >
                {ownReview ? "Edit Your Review" : "Write a Review"}
              </button>
            ) : (
              <Link
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center bg-neutral-950 px-5 text-sm font-medium text-white transition hover:bg-neutral-800 sm:w-auto"
                href="/auth/login"
              >
                Sign in to Review
              </Link>
            )}
          </div>

          {ownReview && (
            <div className="mt-4 border border-neutral-200 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-950">Your review</h3>
                  <p className="mt-1 text-xs capitalize text-neutral-500">
                    {ownReview.status === "pending"
                      ? "Pending moderation"
                      : ownReview.status === "hidden"
                        ? "Hidden by moderation"
                        : "Published"}
                  </p>
                </div>
                <span aria-label={`${ownReview.rating} out of 5 stars`} className="text-sm tracking-wide">
                  {"★".repeat(ownReview.rating)}
                  <span className="text-neutral-300">{"★".repeat(5 - ownReview.rating)}</span>
                </span>
              </div>
              {ownReview.comment && (
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-neutral-600">
                  {ownReview.comment}
                </p>
              )}
              <button
                className="mt-4 text-xs font-semibold underline underline-offset-4 disabled:opacity-50"
                disabled={deleteReview.isPending}
                onClick={() => void removeReview()}
                type="button"
              >
                {deleteReview.isPending ? "Deleting..." : "Delete review"}
              </button>
            </div>
          )}

          {isFormOpen && (
            <form className="mt-4 border border-neutral-200 p-4 sm:p-5" onSubmit={submitReview}>
              <h3 className="text-sm font-semibold text-neutral-950">
                {ownReview ? "Update your review" : "Write a Review"}
              </h3>
              <fieldset className="mt-4">
                <legend className="text-xs font-medium text-neutral-600">Your rating</legend>
                <div className="mt-2 flex gap-1">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1;
                    return (
                      <button
                        aria-label={`${value} star${value === 1 ? "" : "s"}`}
                        aria-pressed={rating === value}
                        className={`text-2xl ${value <= rating ? "text-neutral-950" : "text-neutral-300"}`}
                        key={value}
                        onClick={() => setRating(value)}
                        type="button"
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <label className="mt-4 block text-xs font-medium text-neutral-600" htmlFor={`review-comment-${productId}`}>
                Your review
              </label>
              <textarea
                className="mt-2 min-h-28 w-full resize-y border border-neutral-300 bg-white p-3 text-sm outline-none focus:border-neutral-950"
                id={`review-comment-${productId}`}
                maxLength={5000}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Share your experience with this product"
                value={comment}
              />
              {formError && (
                <p className="mt-3 text-sm text-red-700" role="alert">{formError}</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  className="min-h-10 bg-neutral-950 px-4 text-sm font-medium text-white disabled:opacity-50"
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? "Saving..." : "Submit Review"}
                </button>
                <button
                  className="min-h-10 border border-neutral-300 px-4 text-sm font-medium disabled:opacity-50"
                  disabled={isSaving}
                  onClick={() => setIsFormOpen(false)}
                  type="button"
                >
                  Cancel
                </button>
              </div>
              <p className="mt-3 text-xs leading-5 text-neutral-500">
                New and updated reviews are checked before being shown publicly.
              </p>
            </form>
          )}
        </aside>

        <div className="min-w-0">
          {reviewsQuery.isError ? (
            <div className="bg-neutral-50 p-5 text-sm text-neutral-600" role="alert">
              Could not load reviews: {reviewsQuery.error.message}
              <button
                className="ml-2 font-semibold underline underline-offset-2"
                onClick={() => void reviewsQuery.refetch()}
                type="button"
              >
                Try again
              </button>
            </div>
          ) : reviewsQuery.isLoading ? (
            <p className="py-8 text-center text-sm text-neutral-500">Loading reviews...</p>
          ) : (
            <>
              {data?.reviews.filter((review) => review.id !== ownReview?.id).length ? (
                <div className="divide-y divide-neutral-200">
                  {data.reviews
                    .filter((review) => review.id !== ownReview?.id)
                    .map((review) => (
                      <article className="py-6 first:pt-0" key={review.id}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="text-sm font-semibold text-neutral-950">
                            {review.reviewer_name}
                          </h3>
                          <time className="text-xs text-neutral-500" dateTime={review.created_at}>
                            {new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(
                              new Date(review.created_at.replace(" ", "T")),
                            )}
                          </time>
                        </div>
                        <div
                          aria-label={`${review.rating} out of 5 stars`}
                          className="mt-2 text-sm tracking-wide text-neutral-950"
                        >
                          {"★".repeat(review.rating)}
                          <span className="text-neutral-300">{"★".repeat(5 - review.rating)}</span>
                        </div>
                        {review.comment && (
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-neutral-600">
                            {review.comment}
                          </p>
                        )}
                      </article>
                    ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-neutral-500">
                  No published reviews yet.
                </p>
              )}
              {data && data.pagination.totalPages > 1 && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-4">
                  <button
                    className="min-h-11 border border-neutral-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={page <= 1 || reviewsQuery.isFetching}
                    onClick={() => setPage((current) => current - 1)}
                    type="button"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-neutral-600">
                    Page {data.pagination.page} of {data.pagination.totalPages}
                  </span>
                  <button
                    className="min-h-11 border border-neutral-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={page >= data.pagination.totalPages || reviewsQuery.isFetching}
                    onClick={() => setPage((current) => current + 1)}
                    type="button"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}