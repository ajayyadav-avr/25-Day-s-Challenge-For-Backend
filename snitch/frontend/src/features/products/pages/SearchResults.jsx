import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { searchProducts } from "../services/product.api";

const SEARCH_DEBOUNCE_MS = 1500;

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query") ?? "";
  const normalizedQuery = query.trim();
  const [searchResult, setSearchResult] = useState({
    query: "",
    products: [],
    error: "",
  });

  useEffect(() => {
    let isActive = true;

    if (!normalizedQuery) {
      return () => {
        isActive = false;
      };
    }

    const timeoutId = setTimeout(() => {
      searchProducts(normalizedQuery)
        .then((data) => {
          if (isActive) {
            setSearchResult({
              query: normalizedQuery,
              products: data.products,
              error: "",
            });
          }
        })
        .catch((requestError) => {
          if (isActive) {
            setSearchResult({
              query: normalizedQuery,
              products: [],
              error:
                requestError.response?.data?.message ||
                "Unable to search products. Please try again.",
            });
          }
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [normalizedQuery]);

  const isLoading =
    Boolean(normalizedQuery) && searchResult.query !== normalizedQuery;
  const error =
    searchResult.query === normalizedQuery ? searchResult.error : "";
  const visibleProducts =
    searchResult.query === normalizedQuery ? searchResult.products : [];

  return (
    <main
      className="min-h-[calc(100vh-4rem)] selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "var(--snitch-bg)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="w-full px-4 pt-6 pb-16 sm:px-6 lg:px-10 xl:px-14">
        {!normalizedQuery ? null : isLoading ? (
          <p className="py-16 text-center text-xs sm:text-sm" style={{ color: "var(--snitch-text-muted)" }}>
            Searching products...
          </p>
        ) : error ? (
          <p className="py-16 text-center text-xs sm:text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : visibleProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {visibleProducts.map((product) => (
              <Link
                to={`/product/${product._id}`}
                key={product._id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#d0c5b5] bg-[#fbf9f6] transition-shadow hover:shadow-md dark:bg-[#151513]"
              >
                <div
                  className="aspect-[4/5] overflow-hidden"
                  style={{ backgroundColor: "var(--snitch-surface-soft)" }}
                >
                  <img
                    src={
                      product.images?.[0]?.url ||
                      "/snitch_editorial_warm.jpg"
                    }
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-2.5 sm:p-3.5">
                  <h2
                    className="line-clamp-2 text-xs font-medium leading-snug transition-colors duration-300 group-hover:text-[#C9A96E] sm:text-[13px]"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      color: "var(--snitch-text)",
                    }}
                  >
                    {product.title}
                  </h2>
                  <p
                    className="text-xs line-clamp-2 leading-relaxed"
                    style={{ color: "var(--snitch-text-muted)" }}
                  >
                    {product.description}
                  </p>
                  <span
                    className="mt-auto pt-1.5 text-xs font-semibold tracking-[0.06em] sm:text-[13px]"
                    style={{ color: "var(--snitch-text)" }}
                  >
                    {product.price?.currency}{" "}
                    {product.price?.amount?.toLocaleString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p
            className="py-16 text-center text-lg font-medium sm:text-xl"
            style={{
              color: "var(--snitch-text)",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            No product found.
          </p>
        )}
      </div>
    </main>
  );
};

export default SearchResults;
