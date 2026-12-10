export async function getAccountPreferences(account) {
  if (!account || typeof account.getPrefs !== "function") {
    throw new TypeError("A configured Appwrite account client is required.");
  }

  return account.getPrefs();
}
