export const SOLD_OUT_MESSAGE = "Oops! This item is sold out";

export const isStockLimitError = (error) =>
  error?.response?.status === 400 &&
  /(stock|already have)/i.test(
    String(error.response?.data?.message ?? ""),
  );
