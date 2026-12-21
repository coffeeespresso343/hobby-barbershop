import AuthShell from "@/features/auth/AuthShell";
import RegisterFrom from "@/features/auth/RegisterFrom";
import { Link } from "react-router-dom";

const RegisterPage = () => {
  return (
    <AuthShell
      eyebrow="New customer"
      headlines={["Your name", "on the book."]}
      blurb="An account lets you book online, keep track of visits and cancel in a tap."
      title="Create an account."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            to="/login"
            className="border-b border-burgundy text-burgundy hover:text-espresso"
          >
            Log in
          </Link>
        </p>
      }
    >
      <RegisterFrom />
    </AuthShell>
  );
};

export default RegisterPage;
