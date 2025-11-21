import CryptoJS from "crypto-js";

export const getEncryptionKey = (userId1, userId2) => {
  const sorted = [userId1.toString(), userId2.toString()].sort().join("");
  return CryptoJS.SHA256(sorted).toString().slice(0, 32);
};

export const encryptMessage = (text, key) => {
  return CryptoJS.AES.encrypt(text, key).toString();
};

export const decryptMessage = (ciphertext, key) => {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return "[Decryption Failed]";
  }
};
