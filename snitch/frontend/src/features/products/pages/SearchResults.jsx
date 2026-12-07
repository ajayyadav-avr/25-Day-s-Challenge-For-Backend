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
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />
      <main
        className="min-h-screen selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "var(--snitch-bg)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24 pt-10 pb-32">
          {!normalizedQuery ? null : isLoading ? (
            <p className="py-20 text-center text-sm" style={{ color: "var(--snitch-text-muted)" }}>
              Searching products...
            </p>
          ) : error ? (
            <p className="py-20 text-center text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : visibleProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
              {visibleProducts.map((product) => (
                <Link
                  to={`/product/${product._id}`}
                  key={product._id}
                  className="group flex flex-col"
                >
                  <div
                    className="aspect-[4/5] overflow-hidden mb-6"
                    style={{ backgroundColor: "var(--snitch-surface-soft)" }}
                  >
                    <img
                      src={
                        product.images?.[0]?.url ||
                        "/snitch_editorial_warm.png"
                      }
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h2
                      className="text-xl leading-snug transition-colors duration-300 group-hover:text-[#C9A96E]"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        color: "var(--snitch-text)",
                      }}
                    >
                      {product.title}
                    </h2>
                    <p
                      className="text-[12px] line-clamp-2 leading-relaxed"
                      style={{ color: "var(--snitch-text-muted)" }}
                    >
                      {product.description}
                    </p>
                    <span
                      className="mt-2 text-[10px] uppercase tracking-[0.2em] font-medium"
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
              className="py-20 text-center text-2xl"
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
    </>
  );
};

export default SearchResults;
