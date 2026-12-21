import AuthShell from "@/features/auth/AuthShell";
import LoginFrom from "@/features/auth/LoginFrom";
import { Link } from "react-router-dom";

const LoginPage = () => {
  return (
    <AuthShell
      eyebrow="Welcome back"
      headlines={["Take a", "seat."]}
      blurb="Log in to book a chair, see your appointments and change your details."
      title="Login."
      footer={
        <p>
          New here?{" "}
          <Link
            to="/register"
            className="border-b border-burgundy text-burgundy hover:text-espresso"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <LoginFrom />
    </AuthShell>
  );
};

export default LoginPage;
