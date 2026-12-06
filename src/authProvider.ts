import type { AuthProvider } from "react-admin";

const authProvider: AuthProvider = {
  // called when the user attempts to log in
  login: ({ username }: { username: string }) => {
    localStorage.setItem("username", username);
    // accept all username/password combinations
    return Promise.resolve();
  },
  // called when the user clicks on the logout button
  logout: () => {
    localStorage.removeItem("username");
    return Promise.resolve();
  },
  // called when the API returns an error
  checkError: ({ status }: { status?: number }) => {
    if (status === 401 || status === 403) {
      localStorage.removeItem("username");
      return Promise.reject();
    }
    return Promise.resolve();
  },
  // called when the user navigates to a new location, to check for authentication
  // rejecting with { message: false } redirects to the login page without an
  // error notification (a bare reject() makes the unauthenticated redirect re-render in a loop)
  checkAuth: () => {
    return localStorage.getItem("username")
      ? Promise.resolve()
      : Promise.reject({ message: false });
  },
  // called when the user navigates to a new location, to check for permissions / roles
  getPermissions: () => Promise.resolve(),
  // called to display the current user in the user menu.
  // Settles on a macrotask: an instantly-settled promise here races with the
  // logout redirect and keeps the unauthenticated redirect re-rendering in a loop
  getIdentity: () =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        const username = localStorage.getItem("username");
        if (username) resolve({ id: username, fullName: username });
        else reject(new Error("Not logged in"));
      }, 0);
    }),
};

export default authProvider;
