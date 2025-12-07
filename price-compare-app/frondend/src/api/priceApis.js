import axios from "axios";

export const fetchPrices = async (query) => {
  const res = await axios.get(`http://localhost:5000/api/prices?query=${query}`);
  return res.data;
};
