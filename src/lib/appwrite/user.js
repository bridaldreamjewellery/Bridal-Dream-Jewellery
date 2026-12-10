export async function getCurrentUser(account) {
  if (!account || typeof account.get !== "function") {
    throw new TypeError("A configured Appwrite account client is required.");
  }

  return account.get();
}
