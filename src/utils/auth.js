const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

const auth = {
  getToken() {
    return window.localStorage.getItem(TOKEN_KEY);
  },

  setToken(token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  },

  removeToken() {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  },

  isAuthenticated() {
    return Boolean(this.getToken());
  },

  setUser(user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  getUser() {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
};

export default auth;
