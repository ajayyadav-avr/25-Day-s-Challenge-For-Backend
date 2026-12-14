import axios from "axios";

const addressApiInstance = axios.create({
  baseURL: "/api/address",
  withCredentials: true,
});

export const getAddressesApi = async () => {
  const response = await addressApiInstance.get("/");
  return response.data;
};

export const addAddressApi = async (payload) => {
  const response = await addressApiInstance.post("/", payload);
  return response.data;
};

export const deleteAddressApi = async (id) => {
  const response = await addressApiInstance.delete(`/${id}`);
  return response.data;
};
