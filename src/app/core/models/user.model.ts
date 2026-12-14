/** المستخدم كما يُخزَّن محليًا؛ لا يحتوي أي كلمة مرور أو رمز جلسة. */
export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}
