import ForgotPassForm from "../../../components/ForgotPassForm";

const ForgotPasswordPage = () => {
  return (
    <div className="container relative flex pt-20 md:mt-5 flex-col items-center justify-center lg:px-0">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col items-center space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Forgot Password
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your email address to receive a password reset link.
          </p>
        </div>

        <ForgotPassForm />
      </div>
    </div>
  );
};

export default ForgotPasswordPage;