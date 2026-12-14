export const config = {
  // VITE_ when care_vaarta is built on its own; REACT_ when CARE's dev server serves this source (it exposes only REACT_*).
  vaartaUrl:
    import.meta.env.VITE_VAARTA_URL ||
    import.meta.env.REACT_VAARTA_URL ||
    "http://localhost:8000/",
};
