import axios from "axios";

const api = axios.create({
  baseURL: "https://fakestoreapi.com",
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (!error.response) {
      if (!navigator.onLine) {
        return Promise.reject(
          new Error("You are offline. Check your internet connection.")
        );
      }

      return Promise.reject(
        new Error("Network error. Please try again.")
      );
    }

    return Promise.reject(
      new Error(`HTTP Error: ${error.response.status}`)
    );
  }
);

export default api;