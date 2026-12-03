import API from "./axios";

export type RegisterInput = { username: string; email: string; password: string };

/** Create an account. Does not log in. */
export async function registerUser(input: RegisterInput): Promise<void> {
  await API.post("users/register/", input);
}

/** Ask for a password reset email. The API answers the same whether or not the email exists. */
export async function requestPasswordReset(email: string): Promise<void> {
  await API.post("users/password-reset/", { email });
}

/** Set a new password using the uid and token from the emailed link. */
export async function confirmPasswordReset(
  uid: string,
  token: string,
  newPassword: string,
): Promise<void> {
  await API.post(`users/password-reset-confirm/${uid}/${token}/`, {
    new_password: newPassword,
  });
}
