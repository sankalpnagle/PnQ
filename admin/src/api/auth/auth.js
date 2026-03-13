import axiosInstance from "../../../axiosConfig";
import CryptoJS from "crypto-js";

//  key
const keyHex = import.meta.env.VITE_PASS_ENCRYPT_KEY;

const encryptPassword = (password, key) => {
  const iv = CryptoJS.lib.WordArray.random(16);
  const encrypted = CryptoJS.AES.encrypt(
    password,
    CryptoJS.enc.Hex.parse(key),
    { iv }
  );
  const ivBase64 = CryptoJS.enc.Base64.stringify(iv);
  const encryptedBase64 = encrypted.toString();
  return ivBase64 + ":" + encryptedBase64;
};
export const getAuthentication = async (name, password) => {
  const res = await axiosInstance.post(`/auth/authenticate`, {
    loginName: name,
    password: encryptPassword(password, keyHex),
  });
  return res;
};
